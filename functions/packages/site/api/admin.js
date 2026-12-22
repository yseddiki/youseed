const { ObjectId } = require('mongodb')
const { ClientError, respond, str, hash, randomToken, bearer, safeEqual } = require('./shared')
const { COUNTRIES, DEFAULT_COUNTRY, SECTORS } = require('./catalog')
const { openRequests } = require('./callsheet')

const AGENT_PREFIX = 'ysk_'
/** Ledger entries that are money received: wallet top-ups and commissions paid. */
// client_fee: the clients' 1 € (refunds count as client_fee_refund, negative).
const CASH_IN = ['topup', 'commission_paid', 'client_fee', 'client_fee_refund', 'client_analysis', 'client_analysis_refund']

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
  // A public tender found by the watch is passed on to pros, but it is not a client who asked: counted apart.
  const asked = { spam: { $ne: true }, source: { $ne: 'tender' } }
  const [requests30d, waiting, tenders30d, matches30d, partnersActive, partnersPending, topups30d, topupsAll, prospects] = await Promise.all([
    db.collection('requests').countDocuments({ ...scope, createdAt: { $gte: since }, ...asked }),
    db.collection('requests').countDocuments({ ...scope, status: { $in: ['waiting', 'partial'] }, ...asked, createdAt: { $gte: since } }),
    db.collection('requests').countDocuments({ ...scope, source: 'tender', spam: { $ne: true }, createdAt: { $gte: since } }),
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
    tenders30d,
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

/**
 * What grows in each place — a country, or a region of one country.
 *
 * The client is the plant: a seed when we wrote and nobody answered, a shoot
 * when they answered (a lead), a plant once their request is in, a flower when
 * a pro's quote has reached them. The pros are the people who feed the plants:
 * written to, talking with us, then active. Nothing is stored for this: every
 * stage is counted from the prospects, the requests, their quotes and the pros.
 */
async function growth(db, { key, proKey, scope = {}, sector, since }) {
  const of = sector ? { sector } : {}
  const [prospects, requests, quoted, pros] = await Promise.all([
    db
      .collection('prospects')
      .aggregate([
        { $match: { ...scope, ...of } },
        {
          $group: {
            _id: { place: key, client: { $eq: ['$audience', 'client'] } },
            n: { $sum: 1 },
            // contacted = first e-mail left; done = both left; neither got an answer.
            sown: { $sum: { $cond: [{ $in: ['$status', ['contacted', 'done']] }, 1, 0] } },
            talking: { $sum: { $cond: [{ $eq: ['$status', 'replied'] }, 1, 0] } },
          },
        },
      ])
      .toArray(),
    db.collection('requests').aggregate([{ $match: { ...scope, ...of, createdAt: { $gte: since }, spam: { $ne: true }, source: { $ne: 'tender' } } }, { $project: { place: key } }]).toArray(),
    // A quote sits on the match between a request and a pro; a request of the last 30 days was matched since then.
    db.collection('matches').aggregate([{ $match: { createdAt: { $gte: since }, 'quote.at': { $exists: true } } }, { $group: { _id: '$requestId' } }]).toArray(),
    db
      .collection('partners')
      .aggregate([{ $match: { ...scope, status: 'active', ...(sector ? { sectors: sector } : {}) } }, ...(proKey === '$regions' ? [{ $unwind: '$regions' }] : []), { $group: { _id: proKey, n: { $sum: 1 } } }])
      .toArray(),
  ])
  const places = new Map()
  const at = (place) => {
    if (!places.has(place)) places.set(place, nothingYet())
    return places.get(place)
  }
  for (const p of prospects) {
    const row = at(p._id.place)
    row.prospects += p.n
    if (p._id.client) {
      row.clientSeeds += p.sown
      row.clientLeads += p.talking
    } else {
      row.prosContacted += p.sown
      row.prosTalking += p.talking
    }
  }
  const withQuote = new Set(quoted.map((q) => String(q._id)))
  for (const r of requests) {
    const row = at(r.place)
    row.requests30d += 1
    if (withQuote.has(String(r._id))) row.requestsQuoted += 1
    else row.requestsOpen += 1
  }
  for (const p of pros) at(p._id).partnersActive += p.n
  return places
}

/**
 * GET /admin/overview?country=&sector= — the figures (all countries, or one)
 * and one line per country that has any activity. `sector` narrows the lines
 * of the map (not the money figures) to one market. `open` = the requests waiting for a pro now, every market.
 */
async function overview(db, input = {}) {
  const country = COUNTRIES[input.country] ? input.country : ''
  const sector = SECTORS[input.sector] ? input.sector : ''
  const since = new Date(Date.now() - 30 * 24 * 3600 * 1000)
  const land = { $ifNull: ['$country', DEFAULT_COUNTRY] }
  const byCountry = await growth(db, { key: land, proKey: land, sector, since })
  const countries = Object.keys(COUNTRIES)
    // A country is listed once something has started there: queued prospects alone are not on the map yet.
    .filter((code) => code === country || Object.entries(byCountry.get(code) || {}).some(([k, n]) => k !== 'prospects' && n > 0))
    .map((code) => ({ code, ...(byCountry.get(code) || (nothingYet())) }))
  // Inside the chosen country: the same counts per region, for the map's close-up.
  let regions = []
  if (country) {
    const byRegion = await growth(db, { key: '$region', proKey: '$regions', scope: inCountry(country), sector, since })
    regions = [...byRegion].map(([slug, row]) => ({ slug, ...row }))
  }
  // What waits for a pro now, one line each: clients and public tenders are told apart, never added up.
  const open = (await openRequests(db))
    .filter((r) => !country || (r.country || DEFAULT_COUNTRY) === country)
    .map((r) => ({ id: String(r._id), tender: r.source === 'tender', sector: r.sector, region: r.region, title: r.title || '', buyer: r.source === 'tender' ? r.organisation || '' : '', deadline: r.deadline || '', sourceUrl: r.sourceUrl || '', createdAt: r.createdAt }))
  return respond(200, { ok: true, country, sector, stats: await figures(db, country), open, countries, regions })
}

/** A country with nothing yet: every stage at zero. */
function nothingYet() {
  return { clientSeeds: 0, clientLeads: 0, requestsOpen: 0, requestsQuoted: 0, prosContacted: 0, prosTalking: 0, partnersActive: 0, requests30d: 0, prospects: 0 }
}

/**
 * GET /health — public, says nothing private: the function runs, the database
 * answers, and e-mails are leaving (`failing` when most of the last six hours'
 * sends failed). The GitHub workflow « Monitor » reads it every hour and fails
 * loudly when something is wrong, which sends Youssef an e-mail.
 */
async function health(db) {
  const since = new Date(Date.now() - 6 * 3600 * 1000)
  const emails = db.collection('emails')
  const [failed, total] = await Promise.all([emails.countDocuments({ createdAt: { $gte: since }, status: 'failed' }), emails.countDocuments({ createdAt: { $gte: since } })])
  return respond(200, { ok: true, db: 'ok', mail: total >= 4 && failed * 2 > total ? 'failing' : 'ok' })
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

module.exports = { health, requireAdmin, requireAgent, overview, listKeys, createKey, revokeKey, decideDispute, listDisputes }
