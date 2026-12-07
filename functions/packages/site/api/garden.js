const { ObjectId } = require('mongodb')
const { ClientError, respond } = require('./shared')
const { COUNTRIES, DEFAULT_COUNTRY, SECTORS, REGIONS } = require('./catalog')
const { partnerShape } = require('./partners')

/**
 * The garden, one by one: the plants (client requests) and the growers
 * (« nourrisseurs », active pros), with their record. Same words as the
 * dashboard (admin.growth, src/pages/admin/growth.tsx): a request is a plant
 * until a pro's quote reaches it, then a flower. Nothing is stored for this:
 * stages and histories are read from requests, matches, messages, e-mails,
 * calls and the ledger. Admin only (ADMIN_ROUTES): the conversations and the
 * contact details of both sides are in it.
 */

const DAY = 24 * 3600 * 1000
const LIST_LIMIT = 300
const LEDGER = {
  topup: 'Recharge',
  contact: 'Contact payé',
  refund: 'Contact recrédité',
  welcome: 'Contacts de bienvenue',
  adjustment: 'Ajustement manuel',
  commission: 'Commission due',
  commission_paid: 'Commission payée',
  commission_waived: 'Commission annulée',
  commission_lapsed: 'Accord tombé (commission non payée)',
  smart_quote: 'Devis rédigé (5 €)',
  visit: 'Visite sur place',
}

const idOf = (value) => {
  if (typeof value !== 'string' || !ObjectId.isValid(value)) throw new ClientError(400, 'invalid_id')
  return new ObjectId(value)
}
const escape = (q) => q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const latest = (...dates) => dates.filter(Boolean).reduce((a, b) => (new Date(b) > new Date(a) ? b : a), null)
const sinceOf = (days) => {
  const n = Number.parseInt(days, 10)
  return [30, 90, 365].includes(n) ? new Date(Date.now() - n * DAY) : null
}
const placeFilter = (input) => {
  const where = {}
  if (input.region && REGIONS[input.region]) where.region = input.region
  else if (input.country && COUNTRIES[input.country]) Object.assign(where, input.country === DEFAULT_COUNTRY ? { $or: [{ country: input.country }, { country: { $exists: false } }] } : { country: input.country })
  return where
}

/** Where a request stands, in the garden's words. */
function stageOf(request, matches) {
  if (request.status === 'dead') return 'dead'
  if (request.dealMatchId || request.status === 'won') return 'won'
  if (matches.some((m) => m.quote && m.quote.at)) return 'flower'
  return 'plant'
}

const emailRow = (e) => ({ id: String(e._id), subject: e.subject || '', category: e.category || '', status: e.status || '', by: e.by || '', at: e.sentAt || e.createdAt, openedAt: e.openedAt || null })

/** GET /admin/garden/plants?stage=&country=&region=&sector=&days=&q= */
async function plants(db, input = {}) {
  const filter = { spam: { $ne: true }, source: { $ne: 'tender' }, status: { $ne: 'unpaid' }, ...placeFilter(input) }
  if (input.sector && SECTORS[input.sector]) filter.sector = input.sector
  const since = sinceOf(input.days === undefined ? '90' : input.days)
  if (since) filter.createdAt = { $gte: since }
  const q = String(input.q || '').trim().slice(0, 80)
  if (q) filter.$and = [{ $or: ['name', 'organisation', 'email', 'title', 'description', 'postalCode'].map((field) => ({ [field]: { $regex: escape(q), $options: 'i' } })) }]
  const requests = await db.collection('requests').find(filter).sort({ createdAt: -1 }).limit(LIST_LIMIT).toArray()
  const ids = requests.map((r) => r._id)
  const [matches, talk] = await Promise.all([
    db.collection('matches').find({ requestId: { $in: ids } }, { projection: { requestId: 1, status: 1, quote: 1, deal: 1, createdAt: 1 } }).toArray(),
    db.collection('messages').aggregate([{ $match: { requestId: { $in: ids } } }, { $group: { _id: '$requestId', n: { $sum: 1 }, last: { $max: '$at' } } }]).toArray(),
  ])
  const byRequest = new Map()
  for (const m of matches) {
    const k = String(m.requestId)
    if (!byRequest.has(k)) byRequest.set(k, [])
    byRequest.get(k).push(m)
  }
  const talkOf = new Map(talk.map((t) => [String(t._id), t]))
  const rows = requests.map((r) => {
    const mine = byRequest.get(String(r._id)) || []
    const deal = mine.find((m) => m.deal)
    const t = talkOf.get(String(r._id))
    return {
      id: String(r._id),
      title: r.title,
      sector: r.sector,
      region: r.region,
      country: r.country || DEFAULT_COUNTRY,
      postalCode: r.postalCode || '',
      who: r.organisation || r.name || '',
      requesterType: r.requesterType || '',
      email: r.email || '',
      status: r.status,
      stage: stageOf(r, mine),
      express: Boolean(r.expressCents),
      pros: mine.filter((m) => m.status !== 'refunded').length,
      quotes: mine.filter((m) => m.quote && m.quote.at).length,
      dealCents: deal ? deal.deal.amountCents : null,
      messages: t ? t.n : 0,
      createdAt: r.createdAt,
      lastAt: latest(r.createdAt, t && t.last, ...mine.map((m) => latest(m.createdAt, m.quote && m.quote.at, m.deal && m.deal.acceptedAt))),
    }
  })
  const counts = { all: rows.length, plant: 0, flower: 0, won: 0, dead: 0 }
  for (const row of rows) counts[row.stage] += 1
  const stage = ['plant', 'flower', 'won', 'dead'].includes(input.stage) ? input.stage : ''
  return respond(200, { ok: true, counts, limited: requests.length === LIST_LIMIT, plants: stage ? rows.filter((r) => r.stage === stage) : rows })
}

/** GET /admin/garden/plant?id= — the request, its pros, and everything sent and said about it. */
async function plant(db, input = {}) {
  const r = await db.collection('requests').findOne({ _id: idOf(input.id) })
  if (!r) throw new ClientError(404, 'not_found')
  const matches = await db
    .collection('matches')
    .aggregate([
      { $match: { requestId: r._id } },
      { $sort: { createdAt: 1 } },
      { $lookup: { from: 'partners', localField: 'partnerId', foreignField: '_id', as: 'p' } },
      { $set: { company: { $first: '$p.company' }, partnerEmail: { $first: '$p.email' } } },
      { $project: { p: 0 } },
    ])
    .toArray()
  const [messages, emails, calls, photos] = await Promise.all([
    db.collection('messages').find({ matchId: { $in: matches.map((m) => m._id) } }).sort({ at: 1 }).limit(1000).toArray(),
    r.email ? db.collection('emails').find({ to: r.email, createdAt: { $gte: new Date(new Date(r.createdAt).getTime() - DAY) } }).sort({ createdAt: -1 }).limit(60).toArray() : [],
    db.collection('calls').find({ requestId: r._id }).sort({ at: 1 }).toArray(),
    db.collection('photos').countDocuments({ requestId: r._id }),
  ])
  const companyOf = new Map(matches.map((m) => [String(m._id), m.company || 'pro']))

  const timeline = []
  const add = (at, type, title, detail = '', extra = {}) => at && timeline.push({ at, type, title, detail, ...extra })
  add(r.createdAt, 'request', 'Demande déposée', r.expressCents ? 'Plante express' : '')
  for (const m of matches) {
    const company = m.company || 'pro'
    add(m.createdAt, 'lead', `${company} reçoit la demande`, m.how === 'chosen' ? 'pris dans la liste' : 'attribuée automatiquement')
    if (m.status === 'refunded') add(m.decidedAt || m.disputedAt, 'system', `${company} : contact recrédité`)
    if (m.deal) add(m.deal.acceptedAt, 'won', `Devis de ${company} accepté`, '', { amountCents: m.deal.amountCents })
    if (m.lapsedDeal) add(m.lapsedDeal.lapsedAt, 'system', `Accord avec ${company} tombé`, 'commission non payée à temps')
    if (m.review) add(m.review.at, 'won', `Avis du client : ${m.review.rating}/5`, m.review.text || '')
  }
  for (const msg of messages) {
    const company = companyOf.get(String(msg.matchId))
    const who = msg.from === 'pro' ? company : msg.from === 'client' ? `Client → ${company}` : `YouSeed (${company})`
    add(msg.at, msg.from === 'client' ? 'inbound' : msg.from === 'pro' ? 'email' : 'note', msg.kind === 'quote' ? `${who} — devis` : who, msg.from === 'system' ? msg.kind : msg.text || '', { amountCents: msg.amountCents, masked: Boolean(msg.masked) })
  }
  for (const c of calls) add(c.at, 'call', 'Appel vocal à un pro', c.status || '')
  for (const e of emails) add(e.sentAt || e.createdAt, 'mail', e.subject || 'E-mail', '', { status: e.status, category: e.category })
  timeline.sort((a, b) => new Date(b.at) - new Date(a.at))

  return respond(200, {
    ok: true,
    plant: {
      id: String(r._id),
      stage: stageOf(r, matches),
      status: r.status,
      title: r.title,
      description: r.description,
      services: r.services || [],
      details: r.details || {},
      sector: r.sector,
      region: r.region,
      country: r.country || DEFAULT_COUNTRY,
      postalCode: r.postalCode || '',
      timing: r.timing || '',
      budget: r.budget || '',
      requesterType: r.requesterType || '',
      name: r.name || '',
      organisation: r.organisation || '',
      email: r.email || '',
      phone: r.phone || '',
      express: Boolean(r.expressCents),
      feeCents: r.feeCents || 0,
      photos,
      calledCount: r.calledCount || calls.length,
      createdAt: r.createdAt,
    },
    pros: matches.map((m) => ({
      matchId: String(m._id),
      partnerId: String(m.partnerId),
      company: m.company || '',
      email: m.partnerEmail || '',
      status: m.status,
      how: m.how || '',
      paidWith: m.paidWith || '',
      priceCents: m.priceCents || 0,
      commissionBp: m.commissionBp || null,
      quote: m.quote && m.quote.at ? { amountCents: m.quote.amountCents, description: m.quote.description || '', status: m.quote.status, at: m.quote.at } : null,
      deal: m.deal ? { amountCents: m.deal.amountCents, commissionCents: m.deal.commissionCents, commissionStatus: m.deal.commissionStatus, acceptedAt: m.deal.acceptedAt } : null,
      review: m.review ? { rating: m.review.rating, text: m.review.text || '', paidCents: m.review.paidCents || null } : null,
      messages: messages.filter((x) => String(x.matchId) === String(m._id)).length,
      createdAt: m.createdAt,
    })),
    emails: emails.map(emailRow),
    timeline,
  })
}

/** Per pro: contacts received, quotes, deals, marks and the last move, from the matches. */
async function workOf(db, partnerIds) {
  const rows = await db
    .collection('matches')
    .aggregate([
      { $match: { partnerId: { $in: partnerIds } } },
      {
        $group: {
          _id: '$partnerId',
          leads: { $sum: { $cond: [{ $ne: ['$status', 'refunded'] }, 1, 0] } },
          quotes: { $sum: { $cond: [{ $ifNull: ['$quote.at', false] }, 1, 0] } },
          // Held, still open, and no quote yet: a plant this pro has not fed.
          unanswered: { $sum: { $cond: [{ $and: [{ $eq: ['$status', 'sent'] }, { $not: [{ $ifNull: ['$quote.at', false] }] }, { $not: [{ $ifNull: ['$deal', false] }] }] }, 1, 0] } },
          deals: { $sum: { $cond: [{ $ifNull: ['$deal', false] }, 1, 0] } },
          dealsCents: { $sum: { $ifNull: ['$deal.amountCents', 0] } },
          ratings: { $push: '$review.rating' },
          lastLead: { $max: '$createdAt' },
          lastQuote: { $max: '$quote.at' },
        },
      },
    ])
    .toArray()
  return new Map(
    rows.map((w) => {
      const marks = w.ratings.filter((n) => typeof n === 'number')
      return [String(w._id), { leads: w.leads, quotes: w.quotes, unanswered: w.unanswered, deals: w.deals, dealsCents: w.dealsCents, rating: marks.length ? Math.round((marks.reduce((a, b) => a + b, 0) / marks.length) * 10) / 10 : null, ratings: marks.length, lastAt: latest(w.lastLead, w.lastQuote) }]
    }),
  )
}

/** GET /admin/garden/growers?status=&country=&region=&sector=&q= — `status` active by default (the nourrisseurs), `all` for every pro. */
async function growers(db, input = {}) {
  const filter = {}
  if (input.status !== 'all') filter.status = ['active', 'pending', 'invited', 'banned'].includes(input.status) ? input.status : 'active'
  if (input.region && REGIONS[input.region]) filter.regions = input.region
  else Object.assign(filter, placeFilter(input))
  if (input.sector && SECTORS[input.sector]) filter.sectors = input.sector
  const q = String(input.q || '').trim().slice(0, 80)
  if (q) filter.$and = [{ $or: ['company', 'email', 'city', 'contactName', 'vat'].map((field) => ({ [field]: { $regex: escape(q), $options: 'i' } })) }]
  const partners = await db.collection('partners').find(filter).sort({ createdAt: -1 }).limit(LIST_LIMIT).toArray()
  const work = await workOf(db, partners.map((p) => p._id))
  const none = { leads: 0, quotes: 0, unanswered: 0, deals: 0, dealsCents: 0, rating: null, ratings: 0, lastAt: null }
  return respond(200, {
    ok: true,
    limited: partners.length === LIST_LIMIT,
    growers: partners.map((p) => {
      const w = work.get(String(p._id)) || none
      return {
        id: String(p._id),
        company: p.company,
        email: p.email,
        city: p.city || '',
        country: p.country || DEFAULT_COUNTRY,
        sectors: p.sectors || [],
        regions: p.regions || [],
        status: p.status,
        paused: Boolean(p.paused),
        commissionBp: partnerShape(p).commissionBp,
        balanceCents: p.balanceCents || 0,
        createdAt: p.createdAt,
        ...w,
        lastAt: latest(w.lastAt, p.activatedAt, p.createdAt),
      }
    }),
  })
}

/** GET /admin/garden/grower?id= — the pro, how we met, the plants they fed, their money and every e-mail sent to them. */
async function grower(db, input = {}) {
  const p = await db.collection('partners').findOne({ _id: idOf(input.id) })
  if (!p) throw new ClientError(404, 'not_found')
  const [matches, ledger, emails, calls, prospect, work] = await Promise.all([
    db
      .collection('matches')
      .aggregate([
        { $match: { partnerId: p._id } },
        { $sort: { createdAt: -1 } },
        { $limit: 100 },
        { $lookup: { from: 'requests', localField: 'requestId', foreignField: '_id', as: 'r' } },
        { $set: { r: { $first: '$r' } } },
      ])
      .toArray(),
    db.collection('ledger').find({ partnerId: p._id }).sort({ at: -1 }).limit(60).toArray(),
    db.collection('emails').find({ to: p.email }).sort({ createdAt: -1 }).limit(60).toArray(),
    db.collection('calls').find({ partnerId: p._id }).sort({ at: -1 }).limit(30).toArray(),
    db.collection('prospects').findOne({ $or: [{ partnerId: p._id }, ...(p.domain ? [{ domain: p.domain, audience: { $ne: 'client' } }] : []), { email: p.email }] }),
    workOf(db, [p._id]),
  ])
  const talk = await db
    .collection('messages')
    .aggregate([{ $match: { matchId: { $in: matches.map((m) => m._id) } } }, { $group: { _id: '$matchId', n: { $sum: 1 }, last: { $max: '$at' } } }])
    .toArray()
  const talkOf = new Map(talk.map((t) => [String(t._id), t]))

  const timeline = []
  const add = (at, type, title, detail = '', extra = {}) => at && timeline.push({ at, type, title, detail, ...extra })
  if (prospect) {
    add(prospect.createdAt, 'system', 'Ajouté à la prospection', prospect.source || '')
    add(prospect.lastSentAt, 'mail', `E-mail de prospection n° ${prospect.step || 1}`)
    add(prospect.repliedAt, 'inbound', 'A répondu à la prospection')
  }
  add(p.createdAt, 'won', 'Inscription comme pro')
  add(p.activatedAt, 'won', 'Compte activé : nourrisseur')
  for (const m of matches) {
    const title = (m.r && m.r.title) || 'demande'
    add(m.createdAt, 'lead', `Reçoit : ${title}`, m.how === 'chosen' ? 'pris dans la liste' : 'attribuée automatiquement')
    if (m.quote && m.quote.at) add(m.quote.at, 'email', `Devis envoyé : ${title}`, m.quote.description || '', { amountCents: m.quote.amountCents })
    if (m.deal) add(m.deal.acceptedAt, 'won', `Devis accepté : ${title}`, '', { amountCents: m.deal.amountCents })
    if (m.review) add(m.review.at, 'won', `Avis du client : ${m.review.rating}/5`, m.review.text || '')
  }
  for (const l of ledger) add(l.at, 'money', LEDGER[l.kind] || l.kind, '', { amountCents: l.paidCents || l.deltaCents || l.dueCents || 0 })
  for (const c of calls) add(c.at, 'call', 'Appel vocal (demande transmise)', c.status || '')
  for (const e of emails) add(e.sentAt || e.createdAt, 'mail', e.subject || 'E-mail', '', { status: e.status, category: e.category })
  timeline.sort((a, b) => new Date(b.at) - new Date(a.at))

  const shape = partnerShape(p)
  return respond(200, {
    ok: true,
    grower: { ...shape, activatedAt: p.activatedAt || null, commissionDueCents: p.commissionDueCents || 0, ...(work.get(String(p._id)) || {}) },
    prospect: prospect ? { status: prospect.status, step: prospect.step || 0, createdAt: prospect.createdAt, lastSentAt: prospect.lastSentAt || null, repliedAt: prospect.repliedAt || null, convertedAt: prospect.convertedAt || null, source: prospect.source || '' } : null,
    plants: matches.map((m) => ({
      matchId: String(m._id),
      requestId: String(m.requestId),
      title: (m.r && m.r.title) || '',
      sector: (m.r && m.r.sector) || '',
      region: (m.r && m.r.region) || '',
      stage: m.r ? stageOf(m.r, [m]) : 'plant',
      status: m.status,
      quote: m.quote && m.quote.at ? { amountCents: m.quote.amountCents, status: m.quote.status, at: m.quote.at } : null,
      deal: m.deal ? { amountCents: m.deal.amountCents, commissionCents: m.deal.commissionCents, commissionStatus: m.deal.commissionStatus } : null,
      review: m.review ? { rating: m.review.rating } : null,
      messages: (talkOf.get(String(m._id)) || {}).n || 0,
      createdAt: m.createdAt,
      lastAt: latest(m.createdAt, m.quote && m.quote.at, (talkOf.get(String(m._id)) || {}).last),
    })),
    emails: emails.map(emailRow),
    timeline,
  })
}

module.exports = { plants, plant, growers, grower }
