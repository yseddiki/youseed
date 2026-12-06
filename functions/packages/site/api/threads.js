const { ObjectId } = require('mongodb')
const { COMMISSION_BP, COMMISSION_STEPS_BP, VISIT_CENTS, COMMISSION_DUE_DAYS, MAX_REPLACEMENTS_PER_REQUEST } = require('./catalog')
const { ClientError, respond, str, throttle, siteUrl, maskContacts } = require('./shared')
const mail = require('./mail')

/**
 * Conversations between a pro and a client — the only channel between them.
 *
 * Neither side ever sees the other's phone number or e-mail address until the
 * client accepts a quote here. That acceptance is what YouSeed's commission
 * is charged on, so the rule protects the business model:
 * - the lead e-mail and the pro area carry the project, never the contact;
 * - phone numbers, e-mail addresses and links typed in a message are masked;
 * - accepting a quote reveals both contacts and makes the commission due.
 *
 * It cannot be made watertight (people meet during a site visit); what is left
 * is contractual — see the pro terms — and visible in /admin (`maskedCount`).
 */

const DAY = 24 * 3600 * 1000
const MIN_QUOTE_CENTS = 50_00
const MAX_QUOTE_CENTS = 1_000_000_00

// ── Shapes ──────────────────────────────────────────────────────────────────

function messageShape(m) {
  return { id: String(m._id), from: m.from, kind: m.kind, text: m.text || '', amountCents: m.amountCents, masked: Boolean(m.masked), at: m.at }
}

function quoteShape(q) {
  return q ? { amountCents: q.amountCents, description: q.description, status: q.status, at: q.at } : null
}

/** As the pro sees it: open (talk and quote), won, lost (another pro was chosen) or closed (refunded lead). */
function proState(match, request) {
  if (match.deal) return 'won'
  if (match.status !== 'sent' || request.status === 'dead') return 'closed'
  if (request.dealMatchId) return 'lost'
  return 'open'
}

/** As the client sees it. */
function clientState(match, request) {
  if (match.deal) return 'accepted'
  if (match.status !== 'sent' || request.dealMatchId || request.status === 'dead') return 'closed'
  return 'open'
}

/**
 * Contact details change hands once the commission of the accepted quote is settled (paid, or waived by the
 * admin) — Youssef, 5 December 2026. Deals from before that rule (`gated` absent) were revealed at acceptance.
 */
function revealed(match) {
  const deal = match.deal
  // A visit on site the client agreed to and the pro paid for: both have each other's details from then on.
  if (match.visit && match.visit.status === 'accepted') return true
  return Boolean(deal && (!deal.gated || deal.commissionStatus !== 'due'))
}

function commissionShape(match) {
  const deal = match.deal
  return deal ? { cents: deal.commissionCents, status: deal.commissionStatus, dueAt: deal.commissionDueAt } : null
}

/** « Marie L. » — enough to say hello, not enough to look someone up. */
function firstName(name) {
  // People type anything in a name field: a number or an address never gets through.
  const parts = maskContacts(String(name || '')).text.split(/\s+/).filter((part) => part && !/[\d@•]/.test(part))
  if (!parts.length) return ''
  return parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.` : parts[0]
}

async function messagesOf(db, matchIds) {
  if (!matchIds.length) return new Map()
  const rows = await db.collection('messages').find({ matchId: { $in: matchIds } }).sort({ at: 1 }).limit(2000).toArray()
  const byMatch = new Map()
  for (const m of rows) {
    const key = String(m.matchId)
    if (!byMatch.has(key)) byMatch.set(key, [])
    byMatch.get(key).push(messageShape(m))
  }
  return byMatch
}

/** Sum and oldest date of a pro's unpaid commissions, kept on the partner so matching can read it in one query. */
async function refreshCommission(db, partnerId) {
  const [due] = await db
    .collection('matches')
    .aggregate([{ $match: { partnerId, 'deal.commissionStatus': 'due' } }, { $group: { _id: null, cents: { $sum: '$deal.commissionCents' }, since: { $min: '$deal.acceptedAt' } } }])
    .toArray()
  await db.collection('partners').updateOne({ _id: partnerId }, { $set: { commissionDueCents: due ? due.cents : 0, commissionDueSince: due ? due.since : null } })
}

/** True when a commission has been unpaid for longer than the allowed delay: no new requests until it is settled. */
function commissionBlocked(partner) {
  return Boolean(partner.commissionDueSince && new Date(partner.commissionDueSince).getTime() <= Date.now() - COMMISSION_DUE_DAYS * DAY)
}

/** Mongo filter for « this pro is not blocked by an overdue commission » (used by matching). */
function notBlockedFilter() {
  return { $or: [{ commissionDueSince: null }, { commissionDueSince: { $gt: new Date(Date.now() - COMMISSION_DUE_DAYS * DAY) } }] }
}

// ── Writing ─────────────────────────────────────────────────────────────────

function matchId(value) {
  if (typeof value !== 'string' || !ObjectId.isValid(value)) throw new ClientError(400, 'invalid_id')
  return new ObjectId(value)
}

async function addMessage(db, match, from, kind, text, extra = {}) {
  const message = { matchId: match._id, requestId: match.requestId, partnerId: match.partnerId, from, kind, text, ...extra, at: new Date() }
  message._id = (await db.collection('messages').insertOne(message)).insertedId
  if (extra.masked) await db.collection('matches').updateOne({ _id: match._id }, { $inc: { maskedCount: 1 } })
  return message
}

/** A failed notification never loses the message: it is on the page either way. */
function notify(promise, what) {
  return promise.catch((err) => console.error(`${what} e-mail failed`, err && err.message))
}

/** Text typed by one side: contacts are hidden until the deal exists. */
function clean(input, max, revealed) {
  const text = str(input, max, { required: true })
  return revealed ? { text, masked: false } : maskContacts(text)
}

// ── Pro side (signed-in pro; `partner` comes from partners.requirePro) ───────

async function loadForPro(db, partner, input) {
  const match = await db.collection('matches').findOne({ _id: matchId(input.matchId), partnerId: partner._id })
  if (!match) throw new ClientError(404, 'not_found')
  const request = await db.collection('requests').findOne({ _id: match.requestId })
  if (!request || request.source === 'tender') throw new ClientError(400, 'thread_closed')
  return { match, request, state: proState(match, request) }
}

/** POST /pros/messages { matchId, text } */
async function proMessage(db, partner, input) {
  const { match, request, state } = await loadForPro(db, partner, input)
  if (state !== 'open' && state !== 'won') throw new ClientError(400, 'thread_closed')
  await throttle(db, `thread:${match._id}:pro`, 20)
  const { text, masked } = clean(input.text, 2000, revealed(match))
  const message = await addMessage(db, match, 'pro', 'text', text, { masked })
  if (!match.firstReplyAt) await db.collection('matches').updateOne({ _id: match._id }, { $set: { firstReplyAt: message.at } })
  await notify(mail.threadToClient(request, partner, { text }), 'thread')
  return respond(200, { ok: true, message: messageShape(message) })
}

/** POST /pros/quote { matchId, amount (euros excl. VAT), description } — replaces a pending or declined quote. */
async function proQuote(db, partner, input) {
  const { match, request, state } = await loadForPro(db, partner, input)
  if (state !== 'open') throw new ClientError(400, 'thread_closed')
  // A quote commits the company: its number and a phone the client can call must be there by now.
  if (!partner.vat || !partner.phone) throw new ClientError(400, 'profile_incomplete')
  await throttle(db, `quote:${match._id}`, 6)
  const amountCents = Math.round(Number(input.amount) * 100)
  if (!Number.isFinite(amountCents) || amountCents < MIN_QUOTE_CENTS || amountCents > MAX_QUOTE_CENTS) throw new ClientError(400, 'invalid_amount')
  // The pro says what the price covers — or pays for the smart quote, which writes it for them (proSmartQuote).
  if (typeof input.description !== 'string' || input.description.trim().length < 10) throw new ClientError(400, 'description_required')
  const { text, masked } = clean(input.description, 2000, false)
  await placeQuote(db, match, request, partner, amountCents, text, masked)
  return respond(200, { ok: true })
}

async function placeQuote(db, match, request, partner, amountCents, text, masked) {
  const now = new Date()
  await db.collection('matches').updateOne({ _id: match._id }, { $set: { quote: { amountCents, description: text, status: 'pending', at: now }, firstReplyAt: match.firstReplyAt || now } })
  await addMessage(db, match, 'pro', 'quote', text, { amountCents, masked })
  await notify(mail.threadToClient(request, partner, { text, amountCents }), 'quote')
}

/** Price of the smart quote, excl. VAT, taken from the pro's balance. */
const SMART_QUOTE_CENTS = 500

/**
 * POST /pros/quote/smart { matchId, amount, hints? } — the paid quote: the pro gives a price (and a few words if
 * they like); what it covers is written from the client's request by the scheduled task « analyse du prix »
 * (or at once with an API key) and sent to the client as their quote. SMART_QUOTE_CENTS leave the balance now.
 */
async function proSmartQuote(db, partner, input) {
  const { match, state } = await loadForPro(db, partner, input)
  if (state !== 'open') throw new ClientError(400, 'thread_closed')
  if (!partner.vat || !partner.phone) throw new ClientError(400, 'profile_incomplete')
  if (match.smartQuote && match.smartQuote.status === 'paid') throw new ClientError(400, 'smart_pending')
  await throttle(db, `quote:${match._id}`, 6)
  const amountCents = Math.round(Number(input.amount) * 100)
  if (!Number.isFinite(amountCents) || amountCents < MIN_QUOTE_CENTS || amountCents > MAX_QUOTE_CENTS) throw new ClientError(400, 'invalid_amount')
  const hints = typeof input.hints === 'string' && input.hints.trim() ? clean(input.hints, 500, false).text : ''
  const paid = await db.collection('partners').updateOne({ _id: partner._id, balanceCents: { $gte: SMART_QUOTE_CENTS } }, { $inc: { balanceCents: -SMART_QUOTE_CENTS } })
  if (!paid.modifiedCount) throw new ClientError(400, 'insufficient_balance')
  const now = new Date()
  await db.collection('ledger').insertOne({ partnerId: partner._id, kind: 'smart_quote', deltaCents: -SMART_QUOTE_CENTS, matchId: match._id, at: now })
  await db.collection('matches').updateOne({ _id: match._id }, { $set: { smartQuote: { status: 'paid', amountCents, hints, paidAt: now } } })
  return respond(200, { ok: true })
}

/** The written smart quote arrives (analysis.submit): it becomes the pro's quote, if the conversation is still open. */
/**
 * POST /pros/visit { matchId } — the pro cannot price the job from the description and the photos: he asks to
 * come and see. Nothing is paid yet; the client decides (clientVisit).
 */
async function proVisit(db, partner, input) {
  const { match, request, state } = await loadForPro(db, partner, input)
  if (state !== 'open') throw new ClientError(400, 'thread_closed')
  if (request.source === 'tender') throw new ClientError(400, 'thread_closed')
  if (!partner.vat || !partner.phone) throw new ClientError(400, 'profile_incomplete')
  if (match.visit) throw new ClientError(400, 'visit_asked')
  if ((partner.balanceCents || 0) < VISIT_CENTS) throw new ClientError(400, 'insufficient_balance')
  const asked = await db.collection('matches').updateOne({ _id: match._id, visit: { $exists: false } }, { $set: { visit: { status: 'asked', at: new Date() } } })
  if (!asked.modifiedCount) throw new ClientError(400, 'visit_asked')
  await addMessage(db, match, 'system', 'visit_asked', '')
  await notify(mail.visitToClient(request, partner), 'visit')
  return respond(200, { ok: true })
}

/**
 * POST /client/visit { t, matchId, accept } — the client agrees (or not) that this pro comes over. On a yes the
 * pro's balance pays the visit and both sides see each other's contact details (`revealed`): it is the only
 * way to get them before a quote is accepted.
 */
async function clientVisit(db, input) {
  const { request, match, partner, state } = await loadForClient(db, input)
  if (state !== 'open') throw new ClientError(400, 'thread_closed')
  if (!match.visit || match.visit.status !== 'asked') throw new ClientError(400, 'no_visit')
  const now = new Date()
  const matches = db.collection('matches')
  if (input.accept !== true) {
    await matches.updateOne({ _id: match._id, 'visit.status': 'asked' }, { $set: { 'visit.status': 'declined', 'visit.decidedAt': now } })
    await addMessage(db, match, 'system', 'visit_declined', '')
    return respond(200, { ok: true })
  }
  const paid = await db.collection('partners').updateOne({ _id: partner._id, balanceCents: { $gte: VISIT_CENTS } }, { $inc: { balanceCents: -VISIT_CENTS } })
  if (!paid.modifiedCount) throw new ClientError(400, 'visit_unpaid')
  const set = await matches.updateOne({ _id: match._id, 'visit.status': 'asked' }, { $set: { 'visit.status': 'accepted', 'visit.paidCents': VISIT_CENTS, 'visit.decidedAt': now } })
  if (!set.modifiedCount) {
    // Two clicks at once: the second one gives the money back.
    await db.collection('partners').updateOne({ _id: partner._id }, { $inc: { balanceCents: VISIT_CENTS } })
    throw new ClientError(400, 'no_visit')
  }
  await db.collection('ledger').insertOne({ partnerId: partner._id, kind: 'visit', deltaCents: -VISIT_CENTS, matchId: match._id, at: now })
  await addMessage(db, match, 'system', 'visit_accepted', '')
  await notify(mail.visitAcceptedToPro(partner, request), 'visit')
  return respond(200, { ok: true })
}

async function deliverSmartQuote(db, matchId, text) {
  const match = await db.collection('matches').findOneAndUpdate({ _id: matchId, 'smartQuote.status': 'paid' }, { $set: { 'smartQuote.status': 'done', 'smartQuote.doneAt': new Date() } })
  if (!match) return false
  const [request, partner] = await Promise.all([db.collection('requests').findOne({ _id: match.requestId }), db.collection('partners').findOne({ _id: match.partnerId })])
  if (!request || !partner || proState(match, request) !== 'open') return true
  const cleaned = clean(text, 2000, false)
  await placeQuote(db, match, request, partner, match.smartQuote.amountCents, cleaned.text, cleaned.masked)
  return true
}

/** What GET /pros/me adds to each lead. */
async function proThreads(db, matches) {
  const byMatch = await messagesOf(db, matches.filter((m) => m.r && m.r.source !== 'tender').map((m) => m._id))
  return (match) => {
    const request = match.r
    if (request.source === 'tender') return { thread: null, contact: null, commission: null }
    const state = proState(match, request)
    return {
      thread: { state, messages: byMatch.get(String(match._id)) || [], quote: quoteShape(match.quote), visit: match.visit ? match.visit.status : null, commissionBp: COMMISSION_STEPS_BP.includes(match.commissionBp) ? match.commissionBp : COMMISSION_BP, smartPending: Boolean(match.smartQuote && match.smartQuote.status === 'paid') },
      contact: revealed(match) ? { name: request.name, organisation: request.organisation || '', email: request.email, phone: request.phone } : null,
      commission: commissionShape(match),
    }
  }
}

// ── Client side (the private link sent by e-mail) ───────────────────────────

async function requestOf(db, input) {
  const token = typeof input.t === 'string' ? input.t.trim() : ''
  if (token.length < 20 || token.length > 100) throw new ClientError(400, 'invalid_link')
  const request = await db.collection('requests').findOne({ clientToken: token })
  if (!request) throw new ClientError(400, 'invalid_link')
  return request
}

async function loadForClient(db, input) {
  const request = await requestOf(db, input)
  const match = await db.collection('matches').findOne({ _id: matchId(input.matchId), requestId: request._id })
  if (!match) throw new ClientError(404, 'not_found')
  const partner = await db.collection('partners').findOne({ _id: match.partnerId })
  if (!partner) throw new ClientError(404, 'not_found')
  return { request, match, partner, state: clientState(match, request) }
}

/**
 * The marks clients gave each pro: how many, and their average out of 5. Only
 * a client who accepted a quote here can give one (clientReview), so every
 * mark comes from a real job. Counted from the matches, never stored apart.
 */
async function ratingsOf(db, partnerIds) {
  if (!partnerIds.length) return new Map()
  const rows = await db
    .collection('matches')
    .aggregate([{ $match: { partnerId: { $in: partnerIds }, 'review.rating': { $gte: 1 } } }, { $group: { _id: '$partnerId', count: { $sum: 1 }, sum: { $sum: '$review.rating' } } }])
    .toArray()
  return new Map(rows.map((row) => [String(row._id), { count: row.count, average: Math.round((row.sum / row.count) * 10) / 10 }]))
}

/** GET /client/request?t= — the client's page: the request and one conversation per pro. */
async function clientView(db, input) {
  const request = await requestOf(db, input)
  const matches = await db
    .collection('matches')
    .aggregate([{ $match: { requestId: request._id } }, { $sort: { createdAt: 1 } }, { $lookup: { from: 'partners', localField: 'partnerId', foreignField: '_id', as: 'p' } }, { $set: { p: { $first: '$p' } } }])
    .toArray()
  const byMatch = await messagesOf(db, matches.map((m) => m._id))
  const ratings = await ratingsOf(db, matches.map((m) => m.partnerId))
  // « Mes plantes »: the other requests of the same person — same e-mail and same phone, so that knowing an
  // address is not enough to open someone else's requests.
  const siblings = request.email && request.phone
    ? await db.collection('requests').find({ email: request.email, phone: request.phone, spam: { $ne: true }, status: { $ne: 'unpaid' }, source: { $ne: 'tender' } }).sort({ createdAt: -1 }).limit(20).toArray()
    : [request]
  const plants = siblings.map((r) => ({
    t: r.clientToken,
    current: String(r._id) === String(request._id),
    title: r.title,
    sector: r.sector,
    region: r.region,
    createdAt: r.createdAt,
    pros: r.matchedCount || 0,
    state: r.status === 'dead' ? 'dead' : r.dealMatchId ? 'chosen' : (r.matchedCount || 0) > 0 ? 'talking' : 'searching',
  }))
  return respond(200, {
    ok: true,
    plants,
    request: {
      title: request.title,
      description: request.description,
      photos: require('./photos').idsOf(request),
      sector: request.sector,
      region: request.region,
      postalCode: request.postalCode,
      createdAt: request.createdAt,
      decided: Boolean(request.dealMatchId),
      // A company, a property manager or a municipality is addressed formally (« vous », « u »).
      formal: Boolean(request.requesterType && request.requesterType !== 'particulier'),
      // How many more times the client may swap a declined pro for another one.
      replacementsLeft: Math.max(0, MAX_REPLACEMENTS_PER_REQUEST - (request.replacements || 0)),
      // Pros this request can have at a time: three, ten for a « plante express ».
      pool: require('./matching').poolOf(request),
      // The paid AI price analysis: offered, being written, or its text (analysis.js).
      analysis: require('./analysis').shape(request),
      // Five pros had it and every quote was declined: the request is over.
      dead: request.status === 'dead',
      // The search, as the seed picture shows it: pros told (a count), whether the 1 € is in and the list still open.
      search: {
        notified: request.notifiedCount || 0,
        // Pros the voice assistant really reached about it (calls.js), a number only.
        called: request.calledCount || 0,
        express: request.express === true,
        paying: request.status === 'unpaid' || request.status === 'paid',
        paid: Boolean(request.feePaidAt),
        openUntil: request.openUntil || null,
      },
    },
    pros: matches
      .filter((m) => m.p)
      .map((m) => {
        const state = clientState(m, request)
        return {
          matchId: String(m._id),
          company: m.p.company,
          city: m.p.city || '',
          // The company number exists: VIES knows it, or Youssef checked it himself.
          verified: Boolean(m.p.vatCheck && ['valid', 'manual'].includes(m.p.vatCheck.state)),
          // What earlier clients thought of this pro (null while nobody has rated them).
          rating: ratings.get(String(m.partnerId)) || null,
          // The client's own mark, once the quote is accepted: given once.
          review: m.review ? { rating: m.review.rating, text: m.review.text || '' } : null,
          thread: { state, messages: byMatch.get(String(m._id)) || [], quote: quoteShape(m.quote), visit: m.visit ? m.visit.status : null },
          contact: revealed(m) ? { company: m.p.company, contactName: m.p.contactName, phone: m.p.phone, email: m.p.email, website: m.p.website || '', vat: m.p.vat } : null,
        }
      }),
  })
}

/** POST /client/messages { t, matchId, text } */
async function clientMessage(db, input) {
  const { request, match, partner, state } = await loadForClient(db, input)
  if (state === 'closed') throw new ClientError(400, 'thread_closed')
  await throttle(db, `thread:${match._id}:client`, 20)
  const { text, masked } = clean(input.text, 2000, revealed(match))
  const message = await addMessage(db, match, 'client', 'text', text, { masked })
  await notify(mail.threadToPro(partner, request, { text }), 'thread')
  return respond(200, { ok: true, message: messageShape(message) })
}

/**
 * POST /client/quote { t, matchId, accept } — the client's decision on a quote.
 * Accepting is final for the request: it makes the commission due and closes the other pros' conversations.
 * Both contacts are revealed once the pro has paid that commission (`releaseContacts`).
 * Declining the last possible quote (five pros had the request) ends the request: `dead`.
 */
async function clientQuote(db, input) {
  const { request, match, partner, state } = await loadForClient(db, input)
  if (state !== 'open') throw new ClientError(400, request.dealMatchId ? 'already_decided' : 'thread_closed')
  if (!match.quote || match.quote.status !== 'pending') throw new ClientError(400, 'no_quote')
  const matches = db.collection('matches')
  const now = new Date()

  if (input.accept !== true) {
    const declined = await matches.findOneAndUpdate({ _id: match._id, 'quote.status': 'pending' }, { $set: { 'quote.status': 'declined' } })
    if (!declined) throw new ClientError(400, 'no_quote')
    await addMessage(db, match, 'system', 'declined', '')
    await notify(mail.quoteDecisionToPro(partner, request, match, { accepted: false }), 'quote decision')
    // Five pros at most (three, then two replacements): once they are used and every quote is declined, it is over.
    // An express request ends once its ten pros had it; the others after three pros and two replacements.
    const spent = request.express ? (await matches.countDocuments({ requestId: request._id })) >= require('./matching').EXPRESS_POOL : (request.replacements || 0) >= MAX_REPLACEMENTS_PER_REQUEST
    if (spent) {
      const alive = await matches.countDocuments({ requestId: request._id, status: 'sent', 'quote.status': { $ne: 'declined' } })
      if (alive === 0) await db.collection('requests').updateOne({ _id: request._id, dealMatchId: null }, { $set: { status: 'dead', deadAt: now, updatedAt: now } })
    }
    return respond(200, { ok: true })
  }

  // One deal per request: whoever sets `dealMatchId` first wins, whatever is clicked at the same time.
  // `won` also takes the request out of matching: no other pro is charged for it afterwards.
  const claimed = await db.collection('requests').findOneAndUpdate({ _id: request._id, dealMatchId: null }, { $set: { dealMatchId: match._id, dealAt: now, status: 'won', updatedAt: now } })
  if (!claimed) throw new ClientError(400, 'already_decided')
  const amountCents = match.quote.amountCents
  // The rate the pro had when he received the request (never below the base one).
  const dealBp = COMMISSION_STEPS_BP.includes(match.commissionBp) ? match.commissionBp : COMMISSION_BP
  const visitPaid = match.visit && match.visit.status === 'accepted' ? match.visit.paidCents || 0 : 0
  // Below 0,50 € a card payment is not possible: it counts as nothing.
  const left = Math.round((amountCents * dealBp) / 10000) - visitPaid
  const owed = left >= 50 ? left : 0
  const deal = {
    amountCents,
    commissionBp: dealBp,
    // What the pro paid for a visit on this request comes off the commission.
    commissionCents: owed,
    ...(visitPaid ? { visitDeductedCents: visitPaid } : {}),
    // Nothing left to pay once the visit is deducted (a small job): the commission is settled as it is.
    commissionStatus: owed > 0 ? 'due' : 'waived',
    // The contact details wait for the commission (see `revealed`).
    gated: true,
    // Three days to pay: after that the agreement lapses and the client chooses again (`expireDeals`).
    commissionDueAt: new Date(now.getTime() + DEAL_PAY_DAYS * DAY),
    acceptedAt: now,
  }
  // The quote must still be the one the client saw (the pro may have replaced it a second ago).
  const won = await matches.findOneAndUpdate({ _id: match._id, 'quote.status': 'pending', 'quote.amountCents': amountCents }, { $set: { 'quote.status': 'accepted', deal } }, { returnDocument: 'after' })
  if (!won) {
    await db.collection('requests').updateOne({ _id: request._id, dealMatchId: match._id }, { $set: { dealMatchId: null, dealAt: null, status: claimed.status } })
    throw new ClientError(400, 'no_quote')
  }
  await db.collection('ledger').insertOne({ partnerId: partner._id, kind: 'commission', deltaCents: 0, dueCents: deal.commissionCents, matchId: match._id, at: now })
  await refreshCommission(db, partner._id)
  await addMessage(db, match, 'system', 'accepted', '')
  const others = await matches.find({ requestId: request._id, _id: { $ne: match._id }, status: 'sent' }).toArray()
  for (const other of others) await addMessage(db, other, 'system', 'closed', '')

  // No contact details yet: the pro is asked for the commission, the client is told what happens next.
  await notify(mail.quoteDecisionToPro(partner, request, won, { accepted: true }), 'deal')
  await notify(mail.dealToClient(request, partner, won, { contacts: false }), 'deal')
  return respond(200, { ok: true })
}

/**
 * POST /client/review { t, matchId, rating (1–5), text? } — the client rates
 * the pro whose quote they accepted. Once per job, by the person who gave it:
 * that is what makes the average shown to the next clients worth reading.
 * The comment goes to the pro and to the admin; only the mark is public.
 */
async function clientReview(db, input) {
  const { match, state } = await loadForClient(db, input)
  if (state !== 'accepted') throw new ClientError(400, 'no_deal')
  const rating = Number(input.rating)
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new ClientError(400, 'invalid_rating')
  const text = typeof input.text === 'string' && input.text.trim() ? maskContacts(str(input.text, 600)).text : ''
  // The client's own yes to see the comment on the site, without their name nor the pro's (featuredReviews).
  const publishOk = Boolean(text) && input.publish === true
  // What the client paid in the end, excl. VAT (optional): never shown to the pro, it tells YouSeed when a job ended far above the accepted quote.
  const paid = Number(input.paidAmount)
  const paidCents = Number.isFinite(paid) && paid > 0 && paid <= 10_000_000 ? Math.round(paid * 100) : null
  const saved = await db.collection('matches').findOneAndUpdate({ _id: match._id, review: { $exists: false } }, { $set: { review: { rating, text, ...(publishOk ? { publishOk } : {}), ...(paidCents ? { paidCents } : {}), at: new Date() } } })
  if (!saved) throw new ClientError(400, 'already_reviewed')
  const quoted = match.deal && match.deal.amountCents
  if (paidCents && quoted && paidCents > quoted * 1.2) {
    await notify(mail.ownerNotice({ subject: 'Prix final au-dessus du devis accepté', title: 'Un client a payé plus que le devis accepté', blocks: [`Devis accepté : ${(quoted / 100).toFixed(2)} € HTVA`, `Payé selon le client : ${(paidCents / 100).toFixed(2)} € HTVA`, `Match : ${match._id}`] }), 'paid above quote')
  }
  return respond(200, { ok: true })
}

/**
 * POST /client/replace { t, matchId } — « this quote is not for me, show my
 * request to another pro instead ». Only after the client declined that pro's
 * quote, and only on their own click: they agreed to three pros, a fourth one
 * comes because they ask for it. The conversation with the declined pro closes,
 * so there are never more than three open at once, and the freed place goes to
 * the next pro in turn — now if one is available, later otherwise.
 */
async function clientReplace(db, input) {
  const { request, match, state } = await loadForClient(db, input)
  if (state !== 'open') throw new ClientError(400, request.dealMatchId ? 'already_decided' : 'thread_closed')
  if (!match.quote || match.quote.status !== 'declined') throw new ClientError(400, 'no_quote')
  // Count first, atomically: two clicks never use two replacements.
  const counted = await db.collection('requests').findOneAndUpdate(
    { _id: request._id, dealMatchId: null, $or: [{ replacements: { $exists: false } }, { replacements: { $lt: MAX_REPLACEMENTS_PER_REQUEST } }] },
    { $inc: { replacements: 1 }, $set: { updatedAt: new Date() } },
    { returnDocument: 'after' },
  )
  if (!counted) throw new ClientError(400, 'no_replacement_left')
  const released = await db.collection('matches').findOneAndUpdate({ _id: match._id, status: 'sent', 'quote.status': 'declined' }, { $set: { status: 'released', releasedAt: new Date() } })
  if (!released) {
    // The pro sent a new quote in the meantime: nothing is closed, the replacement is given back.
    await db.collection('requests').updateOne({ _id: request._id }, { $inc: { replacements: -1 } })
    throw new ClientError(400, 'no_quote')
  }
  await addMessage(db, match, 'system', 'released', '')
  // Required here, not at the top: matching.js itself needs this module.
  const won = await require('./matching').matchRequest(db, counted)
  return respond(200, { ok: true, replaced: won.length > 0 })
}

// ── Commission ──────────────────────────────────────────────────────────────

/** POST /pros/commission/checkout { matchId } — Stripe Checkout for the commission of one deal. */
async function commissionCheckout(db, partner, input) {
  const { match, request } = await loadForPro(db, partner, input)
  if (!match.deal || match.deal.commissionStatus !== 'due') throw new ClientError(400, 'nothing_due')
  if (!process.env.STRIPE_SECRET_KEY) throw new ClientError(503, 'payments_unavailable')
  const Stripe = require('stripe')
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
  const names = { fr: 'Commission YouSeed', nl: 'YouSeed-commissie', en: 'YouSeed commission' }
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    locale: partner.locale,
    customer_email: partner.email,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: 'eur',
          unit_amount: match.deal.commissionCents,
          tax_behavior: 'exclusive',
          product_data: { name: `${names[partner.locale] || names.fr} — ${String(request.title).slice(0, 80)}` },
        },
      },
    ],
    automatic_tax: { enabled: process.env.STRIPE_AUTOMATIC_TAX === 'true' },
    tax_id_collection: { enabled: true },
    invoice_creation: { enabled: true, invoice_data: { custom_fields: [{ name: 'TVA client', value: partner.vat }] } },
    // Read by the Stripe webhook (functions/packages/shop/webhook), which marks the commission paid.
    metadata: { app: 'youseed', kind: 'commission', partnerId: String(partner._id), matchId: String(match._id) },
    success_url: siteUrl('/espace-pro?paid=1'),
    cancel_url: siteUrl('/espace-pro'),
  })
  return respond(200, { ok: true, url: session.url })
}

// ── Admin ───────────────────────────────────────────────────────────────────

/** GET /admin/deals — every conversation that has a quote, a deal, or an attempt to pass a contact. */
async function adminDeals(db) {
  const rows = await db
    .collection('matches')
    .aggregate([
      { $match: { $or: [{ quote: { $exists: true } }, { deal: { $exists: true } }, { maskedCount: { $gt: 0 } }] } },
      { $sort: { createdAt: -1 } },
      { $limit: 300 },
      { $lookup: { from: 'partners', localField: 'partnerId', foreignField: '_id', as: 'p' } },
      { $lookup: { from: 'requests', localField: 'requestId', foreignField: '_id', as: 'r' } },
      { $set: { p: { $first: '$p' }, r: { $first: '$r' } } },
    ])
    .toArray()
  return respond(200, {
    ok: true,
    deals: rows.map((m) => ({
      matchId: String(m._id),
      company: (m.p && m.p.company) || '',
      partnerEmail: (m.p && m.p.email) || '',
      title: (m.r && m.r.title) || '',
      clientEmail: (m.r && m.r.email) || '',
      sector: m.r && m.r.sector,
      region: m.r && m.r.region,
      quote: quoteShape(m.quote),
      deal: m.deal ? { amountCents: m.deal.amountCents, commissionCents: m.deal.commissionCents, commissionStatus: m.deal.commissionStatus, commissionDueAt: m.deal.commissionDueAt, acceptedAt: m.deal.acceptedAt } : null,
      maskedCount: m.maskedCount || 0,
      review: m.review ? { rating: m.review.rating, text: m.review.text || '', publishOk: Boolean(m.review.publishOk), featured: Boolean(m.review.featured) } : null,
      at: m.createdAt,
    })),
  })
}

/**
 * Reviews on the site. Only those the admin picked (adminFeatureReview), and only
 * if the client agreed to see the comment published. Neither the client's name
 * nor the pro's is ever shown: the job, the region, the month, the mark, the
 * words. The block says it is a selection, never an average or a count of all
 * the reviews (Directive 2005/29, annex I, point 23c; Belgian CDE VI.100, 23°/c).
 * Every mark still counts in the average each client sees for a pro (ratingsOf).
 */
const FEATURED_MIN_RATING = 4

async function featuredReviews(db) {
  const rows = await db
    .collection('matches')
    .aggregate([
      { $match: { 'review.featured': true, 'review.publishOk': true, 'review.rating': { $gte: FEATURED_MIN_RATING } } },
      { $sort: { 'review.at': -1 } },
      { $limit: 6 },
      { $lookup: { from: 'requests', localField: 'requestId', foreignField: '_id', as: 'r' } },
      { $set: { r: { $first: '$r' } } },
    ])
    .toArray()
  return respond(200, {
    ok: true,
    reviews: rows.map((m) => ({ id: String(m._id), rating: m.review.rating, text: m.review.text || '', sector: (m.r && m.r.sector) || '', region: (m.r && m.r.region) || '', at: m.review.at })),
  })
}

/** POST /admin/reviews/feature { matchId, featured } — admin only: show a review on the site, or take it off. */
async function adminFeatureReview(db, input) {
  const id = matchId(input.matchId)
  const featured = input.featured === true
  const filter = featured ? { _id: id, 'review.publishOk': true, 'review.rating': { $gte: FEATURED_MIN_RATING } } : { _id: id, review: { $exists: true } }
  const res = await db.collection('matches').updateOne(filter, { $set: { 'review.featured': featured } })
  if (!res.matchedCount) throw new ClientError(400, 'not_publishable')
  return respond(200, { ok: true })
}

/** GET /admin/thread?matchId= — admin only: read a conversation (moderation, disputes). */
async function adminThread(db, input) {
  const id = matchId(input.matchId)
  const byMatch = await messagesOf(db, [id])
  return respond(200, { ok: true, messages: byMatch.get(String(id)) || [] })
}

/**
 * POST /admin/deals/update { matchId, action: 'waive' | 'paid' } — admin only.
 * `waive`: the job did not go ahead, nothing is owed. `paid`: settled outside Stripe (bank transfer).
 */
async function adminDealUpdate(db, input) {
  const id = matchId(input.matchId)
  const status = { waive: 'waived', paid: 'paid' }[input.action]
  if (!status) throw new ClientError(400, 'invalid_choice')
  const now = new Date()
  const match = await db.collection('matches').findOneAndUpdate({ _id: id, 'deal.commissionStatus': 'due' }, { $set: { 'deal.commissionStatus': status, 'deal.commissionSettledAt': now } })
  if (!match) throw new ClientError(400, 'nothing_due')
  await db.collection('ledger').insertOne({ partnerId: match.partnerId, kind: status === 'paid' ? 'commission_paid' : 'commission_waived', deltaCents: 0, paidCents: status === 'paid' ? match.deal.commissionCents : 0, manual: true, matchId: id, at: now })
  await refreshCommission(db, match.partnerId)
  await releaseContacts(db)
  return respond(200, { ok: true })
}

/** Days a pro has to pay the commission of an accepted quote before the agreement lapses. */
const DEAL_PAY_DAYS = 3

/**
 * An accepted quote whose commission is still unpaid after DEAL_PAY_DAYS: the agreement lapses. That pro's
 * conversation closes, nothing is owed, and the client can accept another pro's quote again (the others were
 * only set aside). Hourly, with the rematch.
 */
async function expireDeals(db) {
  const matches = db.collection('matches')
  const now = new Date()
  const late = await matches.find({ 'deal.gated': true, 'deal.commissionStatus': 'due', 'deal.commissionDueAt': { $lte: now } }).limit(50).toArray()
  let expired = 0
  for (const match of late) {
    const claimed = await matches.findOneAndUpdate(
      { _id: match._id, 'deal.commissionStatus': 'due' },
      { $set: { lapsedDeal: { ...match.deal, lapsedAt: now }, status: 'released', releasedAt: now, 'quote.status': 'declined' }, $unset: { deal: '' } },
    )
    if (!claimed) continue
    await db.collection('requests').updateOne({ _id: match.requestId, dealMatchId: match._id }, { $set: { dealMatchId: null, dealAt: null, status: 'matched', updatedAt: now } })
    await db.collection('ledger').insertOne({ partnerId: match.partnerId, kind: 'commission_lapsed', deltaCents: 0, dueCents: -match.deal.commissionCents, matchId: match._id, at: now })
    await refreshCommission(db, match.partnerId)
    await addMessage(db, match, 'system', 'lapsed', '')
    const others = await matches.find({ requestId: match.requestId, _id: { $ne: match._id }, status: 'sent' }).toArray()
    for (const other of others) await addMessage(db, other, 'system', 'reopened', '')
    const [request, partner] = await Promise.all([db.collection('requests').findOne({ _id: match.requestId }), db.collection('partners').findOne({ _id: match.partnerId })])
    if (request && partner) {
      await notify(mail.dealLapsedToClient(request, partner, others.length), 'deal lapsed')
      await notify(mail.dealLapsedToPro(partner, request), 'deal lapsed')
    }
    expired++
  }
  return expired
}

/**
 * Commission settled (Stripe webhook, or the admin): both sides receive the other's contact details by e-mail,
 * once. Called with the hourly run, which the webhook triggers right after a payment.
 */
async function releaseContacts(db) {
  const matches = db.collection('matches')
  const due = await matches.find({ 'deal.gated': true, 'deal.commissionStatus': { $in: ['paid', 'waived'] }, 'deal.contactsSentAt': { $exists: false } }).limit(50).toArray()
  let released = 0
  for (const match of due) {
    const claimed = await matches.findOneAndUpdate({ _id: match._id, 'deal.contactsSentAt': { $exists: false } }, { $set: { 'deal.contactsSentAt': new Date() } }, { returnDocument: 'after' })
    if (!claimed) continue
    const [request, partner] = await Promise.all([db.collection('requests').findOne({ _id: match.requestId }), db.collection('partners').findOne({ _id: match.partnerId })])
    if (!request || !partner) continue
    await addMessage(db, claimed, 'system', 'contacts', '')
    await notify(mail.contactsToPro(partner, request, claimed), 'contacts')
    await notify(mail.dealToClient(request, partner, claimed, { contacts: true }), 'contacts')
    released++
  }
  return released
}

module.exports = {
  proSmartQuote,
  deliverSmartQuote,
  proVisit,
  clientVisit,
  SMART_QUOTE_CENTS,
  releaseContacts,
  expireDeals,
  DEAL_PAY_DAYS,
  revealed,
  maskContacts,
  firstName,
  proMessage,
  proQuote,
  proThreads,
  clientView,
  clientMessage,
  clientQuote,
  clientReplace,
  clientReview,
  ratingsOf,
  commissionCheckout,
  commissionBlocked,
  notBlockedFilter,
  refreshCommission,
  adminDeals,
  adminThread,
  featuredReviews,
  adminFeatureReview,
  adminDealUpdate,
}
