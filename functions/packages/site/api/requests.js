const { ObjectId } = require('mongodb')
const { SECTORS, REGIONS, REQUESTER_TYPES, TIMINGS } = require('./catalog')
const { ClientError, respond, str, clip, email, oneOf, listOf, mustConfirm, locale, clientIp, throttle } = require('./shared')
const { matchRequest, rematchOpen } = require('./matching')

const POSTAL_RE = /^\d{4}$/
const PHONE_RE = /^[+\d][\d\s./-]{5,24}$/

function titleOf(description) {
  const firstLine = description.split('\n')[0]
  return firstLine.length > 80 ? `${firstLine.slice(0, 77).trimEnd()}…` : firstLine
}

function looksLikeSpam(text) {
  return (text.match(/https?:\/\//gi) || []).length > 2
}

/** POST /requests — the public request form. Matching runs immediately. */
async function submit(db, input, headers) {
  if (typeof input.website === 'string' && input.website.trim()) return respond(200, { ok: true }) // honeypot
  await throttle(db, `request:${clientIp(headers)}`, 5)

  const sector = oneOf(input.sector, Object.keys(SECTORS))
  const services = listOf(input.services, SECTORS[sector].services)
  const description = str(input.description, 3000, { required: true })
  if (description.length < 15) throw new ClientError(400, 'description_short')
  const region = oneOf(input.region, Object.keys(REGIONS))
  const postalCode = str(input.postalCode, 4)
  if (postalCode && !POSTAL_RE.test(postalCode)) throw new ClientError(400, 'invalid_postal')
  const timing = oneOf(input.timing, TIMINGS)
  const requesterType = oneOf(input.requesterType, REQUESTER_TYPES)
  const phone = str(input.phone, 25, { required: true })
  if (!PHONE_RE.test(phone)) throw new ClientError(400, 'invalid_phone')
  mustConfirm(input.consent)

  const now = new Date()
  const request = {
    source: 'site',
    sector,
    services,
    title: titleOf(description),
    description,
    region,
    postalCode,
    timing,
    budget: str(input.budget, 60),
    requesterType,
    name: str(input.name, 120, { required: true }),
    organisation: str(input.organisation, 160),
    email: email(input.email),
    phone,
    locale: locale(input.locale),
    consentAt: now,
    spam: looksLikeSpam(description),
    status: 'waiting',
    matchedCount: 0,
    createdAt: now,
    updatedAt: now,
  }

  // Same person, same sector, within a day: keep the first request.
  const duplicate = await db.collection('requests').findOne({
    email: request.email,
    sector,
    createdAt: { $gte: new Date(now.getTime() - 24 * 3600 * 1000) },
  })
  if (duplicate) return respond(200, { ok: true, matched: duplicate.matchedCount || 0 })

  const { insertedId } = await db.collection('requests').insertOne(request)
  request._id = insertedId
  const won = request.spam ? [] : await matchRequest(db, request)
  return respond(200, { ok: true, matched: won.length })
}

/**
 * POST /admin/requests/ingest — the tender-watch agent adds public procurement
 * notices. No personal contact: the pro gets the official link. Deduplicated by URL.
 */
async function ingestTender(db, input) {
  const sector = oneOf(input.sector, Object.keys(SECTORS))
  const region = oneOf(input.region, Object.keys(REGIONS))
  const sourceUrl = str(input.url, 600, { required: true })
  if (!/^https:\/\//.test(sourceUrl)) throw new ClientError(400, 'invalid_url')
  const existing = await db.collection('requests').findOne({ sourceUrl })
  if (existing) return respond(200, { ok: true, id: String(existing._id), duplicate: true })

  const now = new Date()
  const request = {
    source: 'tender',
    sector,
    services: listOf(input.services, SECTORS[sector].services),
    title: clip(input.title, 160) || 'Marché public',
    description: clip(input.description, 4000),
    region,
    postalCode: '',
    timing: 'month',
    budget: clip(input.budget, 60),
    requesterType: 'public',
    name: clip(input.buyer, 160),
    organisation: clip(input.buyer, 160),
    email: '',
    phone: '',
    deadline: clip(input.deadline, 40),
    sourceUrl,
    locale: locale(input.locale),
    spam: false,
    status: 'waiting',
    matchedCount: 0,
    createdAt: now,
    updatedAt: now,
  }
  const { insertedId } = await db.collection('requests').insertOne(request)
  request._id = insertedId
  const won = await matchRequest(db, request)
  return respond(200, { ok: true, id: String(insertedId), matched: won.length })
}

function shape(r, matches = []) {
  return {
    id: String(r._id),
    source: r.source,
    sector: r.sector,
    services: r.services,
    title: r.title,
    description: r.description,
    region: r.region,
    postalCode: r.postalCode,
    timing: r.timing,
    budget: r.budget,
    requesterType: r.requesterType,
    name: r.name,
    organisation: r.organisation,
    email: r.email,
    phone: r.phone,
    deadline: r.deadline || '',
    sourceUrl: r.sourceUrl || '',
    status: r.spam ? 'spam' : r.status,
    matchedCount: r.matchedCount || 0,
    matches: matches.map((m) => ({ partnerId: String(m.partnerId), company: m.company || '', priceCents: m.priceCents, status: m.status })),
    createdAt: r.createdAt,
  }
}

/** GET /admin/requests?status=&sector= */
async function list(db, input) {
  const filter = {}
  if (input.status === 'spam') filter.spam = true
  else if (input.status) filter.status = input.status
  if (input.sector) filter.sector = input.sector
  const requests = await db.collection('requests').find(filter).sort({ createdAt: -1 }).limit(300).toArray()
  const matches = await db
    .collection('matches')
    .aggregate([
      { $match: { requestId: { $in: requests.map((r) => r._id) } } },
      { $lookup: { from: 'partners', localField: 'partnerId', foreignField: '_id', as: 'p' } },
      { $set: { company: { $first: '$p.company' } } },
      { $project: { p: 0 } },
    ])
    .toArray()
  return respond(200, {
    ok: true,
    requests: requests.map((r) => shape(r, matches.filter((m) => String(m.requestId) === String(r._id)))),
  })
}

/** POST /admin/requests/rematch — offers open requests to newly available pros. */
async function rematch(db) {
  return respond(200, { ok: true, ...(await rematchOpen(db)) })
}

/** POST /admin/requests/spam { id, spam } */
async function markSpam(db, input) {
  if (typeof input.id !== 'string' || !ObjectId.isValid(input.id)) throw new ClientError(400, 'invalid_id')
  await db.collection('requests').updateOne({ _id: new ObjectId(input.id) }, { $set: { spam: input.spam === true, updatedAt: new Date() } })
  return respond(200, { ok: true })
}

module.exports = { submit, ingestTender, list, rematch, markSpam }
