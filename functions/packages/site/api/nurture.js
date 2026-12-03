const { SECTORS, REMATCH_WINDOW_DAYS, PROSPECTING, leadPrice, countryOf } = require('./catalog')
const { respond, isWeekend } = require('./shared')
const { createLinkToken, recheckVat, WELCOME_LINK_TTL_MS } = require('./partners')
const mail = require('./mail')

/**
 * Service reminders to registered pros — never to prospects (those follow the
 * rules of prospects.js). Requesters are never chased; the one e-mail they can
 * get from here is the honest « no pro yet » notice promised when they asked.
 *
 * 1. Signed up — or said yes by e-mail and got a prepared account — but did not
 *    click the link after 2 days: one reminder with a fresh link, once.
 * 2. Wallet empty while requests of their sectors and provinces are waiting:
 *    the real number of waiting requests, at most every 14 days.
 * 3. A commission on an accepted quote is overdue: one reminder per deal.
 *
 * The same daily run asks VIES again about the company numbers it could not
 * confirm when the pro signed up (see `recheckVat` in partners.js).
 */
const ACTIVATION_AFTER_DAYS = 2
/** A client whose request has reached no pro is told so after this many days. */
const NO_PRO_AFTER_DAYS = 2
const ACTIVATION_UNTIL_DAYS = 14
const DEMAND_EVERY_DAYS = 14
const MAX_PER_RUN = 30
const DAY = 24 * 3600 * 1000

function cheapestPrice(partner) {
  return Math.min(...(partner.sectors || []).map((s) => (SECTORS[s] ? leadPrice(s, partner.country) : Infinity)), Infinity)
}

/** Open requests this pro could receive right now if the wallet allowed it. */
async function waitingFor(db, partner) {
  const since = new Date(Date.now() - REMATCH_WINDOW_DAYS * DAY)
  const open = await db
    .collection('requests')
    .find({ status: { $in: ['waiting', 'partial'] }, spam: { $ne: true }, createdAt: { $gte: since }, sector: { $in: partner.sectors }, region: { $in: partner.regions }, email: { $ne: partner.email } })
    .project({ _id: 1 })
    .limit(50)
    .toArray()
  if (!open.length) return 0
  const already = await db.collection('matches').countDocuments({ partnerId: partner._id, requestId: { $in: open.map((r) => r._id) } })
  return open.length - already
}

/** POST /admin/nurture/send-due — called every weekday morning by the GitHub Action. */
async function sendDue(db) {
  if (isWeekend()) return respond(200, { ok: true, activation: 0, demand: 0, commission: 0, skipped: 'weekend' })
  const partners = db.collection('partners')
  const now = new Date()
  let activation = 0
  let demand = 0
  let errors = 0

  const pending = await partners
    .find({ status: { $in: ['pending', 'invited'] }, activationReminderAt: null, createdAt: { $lte: new Date(now - ACTIVATION_AFTER_DAYS * DAY), $gte: new Date(now - ACTIVATION_UNTIL_DAYS * DAY) } })
    .limit(MAX_PER_RUN)
    .toArray()
  for (const partner of pending) {
    // Claim first: two runs at the same time never remind the same pro twice.
    const claimed = await partners.findOneAndUpdate({ _id: partner._id, status: { $in: ['pending', 'invited'] }, activationReminderAt: null }, { $set: { activationReminderAt: now } })
    if (!claimed) continue
    try {
      await mail.partnerActivationReminder(partner, await createLinkToken(db, partner, WELCOME_LINK_TTL_MS))
      activation += 1
    } catch (err) {
      console.error('activation reminder failed', partner.email, err && err.message)
      errors += 1
    }
  }

  const before = new Date(now - DEMAND_EVERY_DAYS * DAY)
  const empty = await partners
    .find({ status: 'active', paused: { $ne: true }, freeLeads: { $lte: 0 }, $or: [{ demandReminderAt: null }, { demandReminderAt: { $lte: before } }] })
    .sort({ demandReminderAt: 1 })
    .limit(200)
    .toArray()
  for (const partner of empty) {
    if (demand >= MAX_PER_RUN) break
    if ((partner.balanceCents || 0) >= cheapestPrice(partner)) continue
    const waiting = await waitingFor(db, partner)
    if (waiting <= 0) continue
    const claimed = await partners.findOneAndUpdate(
      { _id: partner._id, $or: [{ demandReminderAt: null }, { demandReminderAt: { $lte: before } }] },
      { $set: { demandReminderAt: now } },
    )
    if (!claimed) continue
    try {
      await mail.partnerWaitingDemand(partner, waiting)
      demand += 1
    } catch (err) {
      console.error('demand reminder failed', partner.email, err && err.message)
      errors += 1
    }
  }

  // 3. A commission passed its due date: one reminder per deal. Requests are already paused (matching.js).
  let commission = 0
  const matches = db.collection('matches')
  const overdue = await matches.find({ 'deal.commissionStatus': 'due', 'deal.commissionDueAt': { $lte: now }, 'deal.reminderAt': null }).limit(MAX_PER_RUN).toArray()
  for (const match of overdue) {
    const claimed = await matches.findOneAndUpdate({ _id: match._id, 'deal.commissionStatus': 'due', 'deal.reminderAt': null }, { $set: { 'deal.reminderAt': now } })
    if (!claimed) continue
    const partner = await partners.findOne({ _id: match.partnerId })
    if (!partner) continue
    try {
      await mail.commissionReminder(partner, match.deal.commissionCents)
      commission += 1
    } catch (err) {
      console.error('commission reminder failed', partner.email, err && err.message)
      errors += 1
    }
  }

  // A request without any pro after two days: the client is told plainly, once (promised in the first e-mail).
  let noPro = 0
  const requests = db.collection('requests')
  const stale = await requests
    .find({ status: 'waiting', spam: { $ne: true }, source: { $ne: 'tender' }, email: { $nin: ['', null] }, noProNoticeAt: null, createdAt: { $lte: new Date(now - NO_PRO_AFTER_DAYS * DAY), $gte: new Date(now - REMATCH_WINDOW_DAYS * DAY) } })
    .limit(MAX_PER_RUN)
    .toArray()
  for (const request of stale) {
    const claimed = await requests.findOneAndUpdate({ _id: request._id, status: 'waiting', noProNoticeAt: null }, { $set: { noProNoticeAt: now } })
    if (!claimed) continue
    try {
      await mail.requesterNoPro(request, { until: new Date(new Date(request.createdAt).getTime() + REMATCH_WINDOW_DAYS * DAY), reaching: Boolean(PROSPECTING[request.country || countryOf(request.region)]) })
      noPro += 1
    } catch (err) {
      console.error('no-pro notice failed', err && err.message)
      errors += 1
    }
  }

  // Company numbers VIES could not answer for on the day of the sign-up: ask again (a few per run).
  const vat = await recheckVat(db)
  return respond(200, { ok: true, activation, demand, commission, noPro, vat, errors })
}

module.exports = { sendDue }
