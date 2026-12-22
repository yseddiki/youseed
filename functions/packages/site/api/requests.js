const { ObjectId } = require('mongodb')
const { SECTORS, REGIONS, COUNTRIES, countryOf, REQUESTER_TYPES, TIMINGS, FREE_REQUEST_SERVICES } = require('./catalog')
const { ClientError, respond, str, clip, email, oneOf, listOf, mustConfirm, locale, clientIp, throttle, companyDomain, randomToken, maskContacts, hash, siteUrl } = require('./shared')
const mail = require('./mail')
const { matchRequest, rematchOpen, announce } = require('./matching')

// Parentheses allowed: « +32 (0)470 12 34 56 » is how many Belgians write their number.
const PHONE_RE = /^[+\d][\d\s./()-]{5,24}$/

function titleOf(description) {
  const firstLine = description.split('\n')[0]
  return firstLine.length > 80 ? `${firstLine.slice(0, 77).trimEnd()}…` : firstLine
}

/** Answers to the sector's optional questions: only known keys and known options are kept. */
function detailsOf(sector, input) {
  const answers = input && typeof input === 'object' ? input : {}
  const details = {}
  for (const [key, options] of Object.entries(SECTORS[sector].questions || {})) {
    if (options.includes(answers[key])) details[key] = answers[key]
  }
  return details
}

function looksLikeSpam(text) {
  return (text.match(/https?:\/\//gi) || []).length > 2
}

/**
 * The client's 1 € (« planter sa demande »), off until Youssef sets it in the admin (Réglages: `clientFeeCents`,
 * 100 = 1 €, VAT included). Never for a seasonal service (FREE_REQUEST_SERVICES, the Christmas tree). `clientFeeShare` (0–100, default 100) is the share of addresses asked to pay, to compare
 * both ways: the same address always lands on the same side. Public bodies never pay (no card); spam is never asked.
 */
async function feeOf(db, request) {
  const settings = (await db.collection('settings').findOne({ _id: 'crm' })) || {}
  const cents = Number.isInteger(settings.clientFeeCents) ? settings.clientFeeCents : 0
  if (!(cents > 0) || request.requesterType === 'public' || request.spam) return { feeCents: 0, feeVariant: null }
  // A seasonal service (the Christmas tree) is always free to post.
  if (request.services.length && request.services.every((s) => FREE_REQUEST_SERVICES.includes(s))) return { feeCents: 0, feeVariant: null }
  const share = Number.isInteger(settings.clientFeeShare) ? Math.min(100, Math.max(0, settings.clientFeeShare)) : 100
  const bucket = Number.parseInt(hash(`fee:${request.email}`).slice(0, 8), 16) % 100
  return bucket < share ? { feeCents: cents, feeVariant: 'paid' } : { feeCents: 0, feeVariant: 'free' }
}

/** The « plante express », VAT included. */
const EXPRESS_CENTS = 1000

/** POST /requests — the public request form. The request goes into the pros' list (or waits for its 1 € first). */
async function submit(db, input, headers) {
  if (typeof input.website === 'string' && input.website.trim()) return respond(200, { ok: true }) // honeypot
  // Belgian mobile networks put many phones behind one address (CGNAT): room for a busy evening of ads, a retry
  // after a typo included. Bots are stopped by the honeypot and the duplicate check, not by this.
  await throttle(db, `request:${clientIp(headers)}`, 20)

  const sector = oneOf(input.sector, Object.keys(SECTORS))
  const services = listOf(input.services, SECTORS[sector].services)
  // Pros read the description before any deal: a phone number or an address typed in it is hidden, like in messages.
  const description = maskContacts(str(input.description, 3000, { required: true })).text
  if (description.length < 15) throw new ClientError(400, 'description_short')
  const region = oneOf(input.region, Object.keys(REGIONS))
  const country = countryOf(region)
  const postalCode = str(input.postalCode, 10)
  if (postalCode && !COUNTRIES[country].postal.test(postalCode)) throw new ClientError(400, 'invalid_postal')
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
    details: detailsOf(sector, input.details),
    // The key to the client's private page (/ma-demande?t=…), sent by e-mail only.
    clientToken: randomToken(),
    dealMatchId: null,
    title: titleOf(description),
    description,
    region,
    country,
    postalCode,
    timing,
    budget: maskContacts(str(input.budget, 60)).text,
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

  const fee = await feeOf(db, request)
  if (fee.feeVariant) Object.assign(request, fee)
  if (fee.feeCents) {
    // « Plante express » (EXPRESS_CENTS instead of the fee): top of the pros' list, 2 hours there instead of 24,
    // and the prospecting agents look for pros near the client first (insights `express`).
    request.expressCents = EXPRESS_CENTS
    // Nothing reaches the pros before the payment (POST /requests/checkout, then the Stripe webhook).
    request.status = 'unpaid'
    request.payToken = randomToken()
  }

  // Same person, same sector, within a day: keep the first request. A syndic,
  // a company or a commune may have several jobs at once (one per building):
  // for them only the very same text is a duplicate.
  const duplicate = await db.collection('requests').findOne({
    email: request.email,
    sector,
    createdAt: { $gte: new Date(now.getTime() - 24 * 3600 * 1000) },
    // An unpaid request was left at the payment step: a new one is made rather than handing out the old one's link.
    status: { $ne: 'unpaid' },
    ...(requesterType === 'particulier' ? {} : { description }),
  })
  // The form opens the client's page right away (their « account »): the same person (same phone too) gets its key.
  if (duplicate) return respond(200, { ok: true, matched: duplicate.matchedCount || 0, ...(duplicate.phone === phone && duplicate.clientToken ? { t: duplicate.clientToken } : {}) })

  const { insertedId } = await db.collection('requests').insertOne(request)
  request._id = insertedId

  // An organisation we invited (client prospection) has posted a request: it is
  // won, and the follow-up e-mail of its sequence is cancelled.
  const domain = companyDomain(request.email)
  if (domain && !request.spam) {
    await db.collection('prospects').updateOne(
      { domain, audience: 'client', status: { $in: ['queued', 'contacted', 'done', 'replied'] } },
      { $set: { status: 'converted', convertedAt: now, nextSendAt: null, requestId: insertedId } },
    )
  }

  // To pay first: the form shows the payment step, with the token that only opens a Checkout for this request.
  if (request.status === 'unpaid') return respond(200, { ok: true, matched: 0, pay: { token: request.payToken, cents: request.feeCents, expressCents: request.expressCents, formal: requesterType !== 'particulier' } })

  // Into the pros' list first; free places are given automatically when its time there is over (matching.announce).
  const won = request.spam ? [] : await announce(db, request)
  // The key to their page: the form sends the client straight there, and the browser keeps it (ClientPage).
  return respond(200, { ok: true, matched: won.length, t: request.clientToken })
}

/**
 * POST /client/login { email } — « Retrouver mes demandes »: the link to the person's latest request page, where
 * all their requests are listed, is sent to that address. Always answers ok, so addresses can't be probed.
 */
async function clientLogin(db, input, headers) {
  await throttle(db, `client-login:${clientIp(headers)}`, 8)
  const address = email(input.email)
  await throttle(db, `client-login:${hash(address)}`, 3)
  const request = await db
    .collection('requests')
    .find({ email: address, clientToken: { $exists: true }, spam: { $ne: true }, status: { $ne: 'unpaid' }, source: { $ne: 'tender' } })
    .sort({ createdAt: -1 })
    .limit(1)
    .next()
  if (request) await mail.clientLogin(request)
  return respond(200, { ok: true })
}

/**
 * POST /requests/checkout { token, waiver } — the 1 € by Stripe Checkout. `waiver`: the client asks for the search
 * to start at once and acknowledges losing the 14-day withdrawal right once it has started (Code de droit
 * économique, art. VI.53, 1°). No refund afterwards: the request stays planted (Youssef's choice, 5 December 2026).
 */
async function checkout(db, input, headers) {
  await throttle(db, `request-pay:${clientIp(headers)}`, 10)
  const token = str(input.token, 100, { required: true })
  if (input.waiver !== true) throw new ClientError(400, 'waiver_required')
  const express = input.express === true
  const request = await db.collection('requests').findOne({ payToken: token, status: 'unpaid' })
  if (!request) throw new ClientError(400, 'link_expired')
  if (!process.env.STRIPE_SECRET_KEY) throw new ClientError(503, 'payments_unavailable')
  await db.collection('requests').updateOne({ _id: request._id }, { $set: { waiverAt: new Date(), waiverText: 'immediate_start_v1', updatedAt: new Date() } })
  const Stripe = require('stripe')
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
  const names = { fr: 'YouSeed — recherche de professionnels', nl: 'YouSeed — zoektocht naar vakmensen', en: 'YouSeed — search for professionals' }
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    locale: request.locale,
    customer_email: request.email,
    line_items: [{ quantity: 1, price_data: { currency: 'eur', unit_amount: express && request.expressCents ? request.expressCents : request.feeCents, tax_behavior: 'inclusive', product_data: { name: names[request.locale] || names.fr } } }],
    automatic_tax: { enabled: process.env.STRIPE_AUTOMATIC_TAX === 'true' },
    metadata: { app: 'youseed', kind: 'client_fee', requestId: String(request._id) },
    payment_intent_data: { metadata: { app: 'youseed', kind: 'client_fee', requestId: String(request._id) } },
    // Back on their private page, where the seed is planted (ClientPage, `planted`).
    success_url: siteUrl(`/ma-demande?t=${encodeURIComponent(request.clientToken)}&planted=1`),
    cancel_url: siteUrl('/demande?unpaid=1'),
  })
  return respond(200, { ok: true, url: session.url })
}

/** Hourly (with the rematch): paid requests enter the pros' list (the webhook only marks them `paid`). */
async function settleFees(db) {
  let announced = 0
  const paid = await db.collection('requests').find({ status: 'paid' }).limit(50).toArray()
  for (const request of paid) {
    // Express when the amount paid is the express price (the webhook records what Stripe took).
    const express = Boolean(request.expressCents && request.feePaidCents >= request.expressCents)
    const claimed = await db.collection('requests').findOneAndUpdate({ _id: request._id, status: 'paid' }, { $set: { status: 'waiting', express, updatedAt: new Date() } }, { returnDocument: 'after' })
    if (!claimed) continue
    await announce(db, claimed)
    announced++
  }
  return { announced }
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
    dealMatchId: null,
    sector,
    services: listOf(input.services, SECTORS[sector].services),
    title: clip(input.title, 160) || 'Marché public',
    description: clip(input.description, 4000),
    region,
    country: countryOf(region),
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
const PAGE_SIZE = 50
const STATUSES = ['waiting', 'partial', 'matched', 'won']

/**
 * GET /admin/requests — one page of requests, newest first, for the admin (phone included: it reads them by
 * pages of 50). Filters: status (or spam, or open = still to be taken, the same list as the call sheet), source (client | tender), country, sector, q (name, organisation,
 * e-mail, title, description, postcode). `counts` = how many per status under the other filters, `total` =
 * how many match them all, `tenders` = how many of these are public tenders, not clients.
 */
async function list(db, input) {
  const base = {}
  if (input.source === 'tender') base.source = 'tender'
  else if (input.source === 'client') base.source = { $ne: 'tender' }
  if (input.country && COUNTRIES[input.country]) base.country = input.country
  if (input.sector && SECTORS[input.sector]) base.sector = input.sector
  const q = String(input.q || '').trim().slice(0, 80)
  if (q) {
    const re = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' }
    base.$or = ['name', 'organisation', 'email', 'title', 'description', 'postalCode'].map((field) => ({ [field]: re }))
  }
  const openIds = (await require('./callsheet').openRequests(db)).map((r) => r._id)
  const byStatus = (status) => (status === 'open' ? { ...base, _id: { $in: openIds } } : status === 'spam' ? { ...base, spam: true } : status ? { ...base, status, spam: { $ne: true } } : base)
  const filter = byStatus([...STATUSES, 'open', 'spam'].includes(input.status) ? input.status : '')
  const page = Math.max(0, Math.min(1000, Number.parseInt(input.page, 10) || 0))
  const collection = db.collection('requests')
  const [requests, total, tenders, ...perStatus] = await Promise.all([
    collection.find(filter).sort({ createdAt: -1 }).skip(page * PAGE_SIZE).limit(PAGE_SIZE).toArray(),
    collection.countDocuments(filter),
    collection.countDocuments({ $and: [filter, { source: 'tender' }] }),
    collection.countDocuments(base),
    ...[...STATUSES, 'open', 'spam'].map((status) => collection.countDocuments(byStatus(status))),
  ])
  const counts = Object.fromEntries([['all', perStatus[0]], ...[...STATUSES, 'open', 'spam'].map((status, i) => [status, perStatus[i + 1]])])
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
    total,
    tenders,
    counts,
    page,
    pageSize: PAGE_SIZE,
    requests: requests.map((r) => shape(r, matches.filter((m) => String(m.requestId) === String(r._id)))),
  })
}

/** POST /admin/requests/rematch — offers open requests to newly available pros. */
async function rematch(db) {
  const fees = await settleFees(db)
  // Commissions paid since the last run: both sides get the other's contact details.
  const contacts = await require('./threads').releaseContacts(db)
  // Accepted quotes whose commission was not paid in time lapse: the client can choose again.
  const lapsed = await require('./threads').expireDeals(db)
  // AI price analyses paid since the last run are written (analysis.js).
  const analyses = await require('./analysis').run(db)
  return respond(200, { ok: true, fees, contacts, lapsed, analyses, ...(await rematchOpen(db)) })
}

/** POST /admin/requests/spam { id, spam } */
async function markSpam(db, input) {
  if (typeof input.id !== 'string' || !ObjectId.isValid(input.id)) throw new ClientError(400, 'invalid_id')
  await db.collection('requests').updateOne({ _id: new ObjectId(input.id) }, { $set: { spam: input.spam === true, updatedAt: new Date() } })
  return respond(200, { ok: true })
}

module.exports = { submit, clientLogin, checkout, settleFees, ingestTender, list, rematch, markSpam, feeOf }
