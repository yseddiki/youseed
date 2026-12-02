const { ObjectId } = require('mongodb')
const { ClientError, respond, str, hash, randomToken, bearer, safeEqual } = require('./shared')
const { COUNTRIES, DEFAULT_COUNTRY } = require('./catalog')

const AGENT_PREFIX = 'ysk_'
/** Ledger entries that are money received: wallet top-ups and commissions paid. */
const CASH_IN = ['topup', 'commission_paid']

/** The dashboard signs in with ADMIN_KEY (environment variable, never in the repo). */
function requireAdmin(headers) {
  const key = bearer(headers)
  const expected = process.env.ADMIN_KEY
  if (!expected || expected.length < 24 || !key || !safeEqual(key, expected)) throw new ClientError(401, 'unauthorized')
  return { by: 'admin' }
}

/** Agents (scheduled Claude tasks, GitHub Action) use revocable keys stored hashed. */
async function requireAgent(db, headers) {
  const key = bearer(headers)
  if (key.startsWith(AGENT_PREFIX)) {
    const found = await db.collection('agent_keys').findOneAndUpdate({ hash: hash(key), revokedAt: null }, { $set: { lastUsedAt: new Date() } })
    if (!found) throw new ClientError(401, 'unauthorized')
    return { by: `agent:${found.label}` }
  }
  return requireAdmin(headers)
}

/** One country's records; those written before countries existed belong to the default one. */
function inCountry(code) {
  return code === DEFAULT_COUNTRY ? { $or: [{ country: code }, { country: { $exists: false } }] } : { country: code }
}

/** The dashboard's figures, for one country or (no code) for all of them. */
async function figures(db, country) {
  const since = new Date(Date.now() - 30 * 24 * 3600 * 1000)
  const scope = country ? inCountry(country) : {}
  // Contacts, money and deals carry no country of their own: they follow their pro.
  const pros = country ? (await db.collection('partners').find(scope).toArray()).map((p) => p._id) : null
  const ofPro = pros ? { partnerId: { $in: pros } } : {}
  const [requests30d, waiting, matches30d, partnersActive, partnersPending, topups30d, topupsAll, prospects] = await Promise.all([
    db.collection('requests').countDocuments({ ...scope, createdAt: { $gte: since }, spam: { $ne: true } }),
    db.collection('requests').countDocuments({ ...scope, status: { $in: ['waiting', 'partial'] }, spam: { $ne: true }, createdAt: { $gte: since } }),
    db.collection('matches').countDocuments({ ...ofPro, createdAt: { $gte: since }, status: { $ne: 'refunded' } }),
    db.collection('partners').countDocuments({ ...scope, status: 'active' }),
    db.collection('partners').countDocuments({ ...scope, status: { $in: ['pending', 'invited'] } }),
    db.collection('ledger').aggregate([{ $match: { ...ofPro, kind: { $in: CASH_IN }, at: { $gte: since } } }, { $group: { _id: null, paid: { $sum: '$paidCents' } } }]).toArray(),
    db.collection('ledger').aggregate([{ $match: { ...ofPro, kind: { $in: CASH_IN } } }, { $group: { _id: null, paid: { $sum: '$paidCents' } } }]).toArray(),
    db.collection('prospects').aggregate([{ $match: scope }, { $group: { _id: '$status', n: { $sum: 1 } } }]).toArray(),
  ])
  const disputed = await db.collection('matches').countDocuments({ ...ofPro, status: 'disputed' })
  // Deals: quotes accepted on the platform, and what they owe.
  const [deals] = await db
    .collection('matches')
    .aggregate([
      { $match: { ...ofPro, deal: { $exists: true } } },
      {
        $group: {
          _id: null,
          deals30d: { $sum: { $cond: [{ $gte: ['$deal.acceptedAt', since] }, 1, 0] } },
          value30d: { $sum: { $cond: [{ $gte: ['$deal.acceptedAt', since] }, '$deal.amountCents', 0] } },
          due: { $sum: { $cond: [{ $eq: ['$deal.commissionStatus', 'due'] }, '$deal.commissionCents', 0] } },
        },
      },
    ])
    .toArray()
  return {
    requests30d,
    waiting,
    matches30d,
    partnersActive,
    partnersPending,
    revenue30dCents: (topups30d[0] && topups30d[0].paid) || 0,
    revenueAllCents: (topupsAll[0] && topupsAll[0].paid) || 0,
    disputed,
    deals30d: (deals && deals.deals30d) || 0,
    dealsValue30dCents: (deals && deals.value30d) || 0,
    commissionDueCents: (deals && deals.due) || 0,
    prospects: Object.fromEntries(prospects.map((p) => [p._id, p.n])),
  }
}

/** GET /admin/overview?country= — the figures (all countries, or one) and one line per country that has any activity. */
async function overview(db, input = {}) {
  const country = COUNTRIES[input.country] ? input.country : ''
  const since = new Date(Date.now() - 30 * 24 * 3600 * 1000)
  // Three grouped counts instead of one set of queries per country: there are 27 of them.
  const byCountry = (collection, match) =>
    db.collection(collection).aggregate([{ $match: match }, { $group: { _id: { $ifNull: ['$country', DEFAULT_COUNTRY] }, n: { $sum: 1 } } }]).toArray()
  // Prospects also say how many e-mails left (`step`: 0, 1 or 2 per company) and who answered.
  const sown = (key, match) =>
    db
      .collection('prospects')
      .aggregate([{ $match: match }, { $group: { _id: key, n: { $sum: 1 }, mails: { $sum: { $ifNull: ['$step', 0] } }, talking: { $sum: { $cond: [{ $eq: ['$status', 'replied'] }, 1, 0] } } } }])
      .toArray()
  const [requests, pros, prospects] = await Promise.all([
    byCountry('requests', { createdAt: { $gte: since }, spam: { $ne: true } }),
    byCountry('partners', { status: 'active' }),
    sown({ $ifNull: ['$country', DEFAULT_COUNTRY] }, {}),
  ])
  const row = (rows, code) => rows.find((r) => r._id === code) || { n: 0, mails: 0, talking: 0 }
  const count = (rows, code) => row(rows, code).n
  const countries = Object.keys(COUNTRIES)
    .map((code) => ({ code, requests30d: count(requests, code), partnersActive: count(pros, code), prospects: count(prospects, code), mails: row(prospects, code).mails, talking: row(prospects, code).talking }))
    .filter((r) => r.code === country || r.requests30d || r.partnersActive || r.prospects)
  // Inside the chosen country: the same two counts per region, for the map's close-up.
  let regions = []
  if (country) {
    const scope = inCountry(country)
    const [asked, served, seeded] = await Promise.all([
      db.collection('requests').aggregate([{ $match: { ...scope, createdAt: { $gte: since }, spam: { $ne: true } } }, { $group: { _id: '$region', n: { $sum: 1 } } }]).toArray(),
      db.collection('partners').aggregate([{ $match: { ...scope, status: 'active' } }, { $unwind: '$regions' }, { $group: { _id: '$regions', n: { $sum: 1 } } }]).toArray(),
      sown('$region', scope),
    ])
    const slugs = new Set([...asked, ...served, ...seeded].map((r) => r._id))
    regions = [...slugs].map((slug) => ({ slug, requests30d: count(asked, slug), partnersActive: count(served, slug), mails: row(seeded, slug).mails, talking: row(seeded, slug).talking }))
  }
  return respond(200, { ok: true, country, stats: await figures(db, country), countries, regions })
}

async function listKeys(db) {
  const keys = await db.collection('agent_keys').find({ revokedAt: null }).sort({ createdAt: -1 }).toArray()
  return respond(200, { ok: true, keys: keys.map((k) => ({ id: String(k._id), label: k.label, prefix: k.prefix, createdAt: k.createdAt, lastUsedAt: k.lastUsedAt || null })) })
}

/** The clear key is returned once; only its hash is stored. */
async function createKey(db, input) {
  const label = str(input.label, 60) || 'agent'
  const key = randomToken(AGENT_PREFIX)
  await db.collection('agent_keys').insertOne({ label, hash: hash(key), prefix: key.slice(0, AGENT_PREFIX.length + 6), createdAt: new Date(), lastUsedAt: null, revokedAt: null })
  return respond(200, { ok: true, key })
}

async function revokeKey(db, input) {
  if (typeof input.id !== 'string' || !ObjectId.isValid(input.id)) throw new ClientError(400, 'invalid_id')
  await db.collection('agent_keys').updateOne({ _id: new ObjectId(input.id) }, { $set: { revokedAt: new Date() } })
  return respond(200, { ok: true })
}

/** POST /admin/disputes/decide { matchId, refund } — the only manual step, and optional. */
async function decideDispute(db, input) {
  if (typeof input.matchId !== 'string' || !ObjectId.isValid(input.matchId)) throw new ClientError(400, 'invalid_id')
  const { refundContact } = require('./matching')
  const match = await db.collection('matches').findOneAndUpdate(
    { _id: new ObjectId(input.matchId), status: 'disputed' },
    { $set: { status: input.refund === true ? 'refunded' : 'sent', decidedAt: new Date() } },
  )
  if (!match) throw new ClientError(400, 'not_disputable')
  if (input.refund === true) await refundContact(db, match.partnerId, match, match.disputeReason || 'manual')
  return respond(200, { ok: true })
}

async function listDisputes(db) {
  const rows = await db
    .collection('matches')
    .aggregate([
      { $match: { status: 'disputed' } },
      { $lookup: { from: 'partners', localField: 'partnerId', foreignField: '_id', as: 'p' } },
      { $lookup: { from: 'requests', localField: 'requestId', foreignField: '_id', as: 'r' } },
      { $set: { p: { $first: '$p' }, r: { $first: '$r' } } },
    ])
    .toArray()
  return respond(200, {
    ok: true,
    disputes: rows.map((m) => ({ matchId: String(m._id), company: m.p && m.p.company, request: m.r && m.r.title, reason: m.disputeReason, at: m.disputedAt })),
  })
}

module.exports = { requireAdmin, requireAgent, overview, listKeys, createKey, revokeKey, decideDispute, listDisputes }
