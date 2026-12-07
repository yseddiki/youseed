const { SECTORS, REGIONS, MAX_PROS_PER_REQUEST, REMATCH_WINDOW_DAYS, DEFAULT_COUNTRY, leadPrice, countryOf, commissionOf, COMMISSION_SUCCESS_BP, SUCCESS_IDLE_MAX } = require('./catalog')
const mail = require('./mail')
const calls = require('./calls')
const { notBlockedFilter } = require('./threads')
const { maskContacts } = require('./shared')

/**
 * Shares a request with up to MAX_PROS_PER_REQUEST active pros of its sector and
 * region, fairly rotated (the pro who waited longest goes first). Each contact is
 * paid atomically: a free welcome contact first, otherwise the wallet balance.
 * Safe to call again later — it only tops up the missing places.
 *
 * A place is free again when the client declined a pro's quote and asked for
 * another pro instead (`released`, see threads.clientReplace): the client never
 * talks to more than MAX_PROS_PER_REQUEST pros at a time, and a pro never comes back.
 */
/** Pros a request can have at a time: three, or EXPRESS_POOL for a « plante express » (what its client paid for). */
const EXPRESS_POOL = 10
function poolOf(request) {
  return request.express ? EXPRESS_POOL : MAX_PROS_PER_REQUEST
}

async function matchRequest(db, request, { partnerId = null } = {}) {
  const matches = db.collection('matches')
  const partners = db.collection('partners')
  const already = await matches.find({ requestId: request._id }).toArray()
  const active = already.filter((m) => m.status !== 'released')
  const need = poolOf(request) - active.length
  // The client already chose a pro for this request: nobody else should pay for it.
  if (need <= 0 || request.dealMatchId) return []

  // The sector's price, or the country's own when it has one.
  const price = leadPrice(request.sector, request.country || countryOf(request.region))
  // Work done at a distance (a website): the client's region does not matter, their country comes first.
  const remote = Boolean(SECTORS[request.sector] && SECTORS[request.sector].remote)
  const country = request.country || countryOf(request.region)
  const able = {
    status: 'active',
    paused: { $ne: true },
    // A foreign company number VIES does not know: no requests until it is corrected or checked by hand.
    'vatCheck.state': { $ne: 'invalid' },
    sectors: request.sector,
    _id: { $nin: already.map((m) => m.partnerId) },
    email: { $ne: request.email || '' },
  }
  // Can pay for the contact, and has no commission overdue.
  const solvent = [{ $or: [{ commissionBp: COMMISSION_SUCCESS_BP }, { freeLeads: { $gt: 0 } }, { balanceCents: { $gte: price } }] }, notBlockedFilter()]
  const inCountry = { $or: [{ country }, ...(country === DEFAULT_COUNTRY ? [{ country: { $exists: false } }] : [])] }
  const pick = (where) =>
    partners
      .find({ ...able, ...where })
      // A pro who chose a higher commission comes first (`commissionRank`), then whoever waited longest.
      .sort({ commissionRank: -1, lastLeadAt: 1, createdAt: 1 })
      .limit(need * 3)
      .toArray()
  let candidates
  if (partnerId) {
    // A pro took it from the list: only them, if the request is theirs to take (sector, zone, wallet).
    // An express request can be taken by any pro of the trade in the client's country, not only of the region.
    const where = remote ? { $and: [...solvent] } : request.express ? { $and: [...solvent, inCountry] } : { regions: request.region, $and: solvent }
    candidates = await partners.find({ ...able, ...where, _id: partnerId }).limit(1).toArray()
    if (already.some((m) => String(m.partnerId) === String(partnerId))) candidates = []
  } else {
    // Automatic assignment: only the pros who accept it (`autoAssign`, on unless switched off), within the weekly cap they set.
    const auto = { autoAssign: { $ne: false } }
    candidates = await pick(remote ? { ...auto, $and: [...solvent, inCountry] } : { ...auto, regions: request.region, $and: solvent })
    // Nobody in the client's country for remote work: the request goes to pros elsewhere in Europe.
    if (remote && candidates.length === 0 && active.length === 0) candidates = await pick({ ...auto, $and: solvent })
    candidates = await underCap(db, candidates)
  }

  // « Au succès » pros pay nothing here, so they must answer: too many requests left without a quote and they wait.
  candidates = await answering(db, candidates)

  const won = []
  for (const candidate of candidates) {
    if (won.length >= need) break
    const now = new Date()
    // « Au succès » (15 %): no contact fee, neither a free contact nor the balance is touched.
    let paidWith = 'success'
    let partner = await partners.findOneAndUpdate({ _id: candidate._id, commissionBp: COMMISSION_SUCCESS_BP }, { $inc: { leadsReceived: 1 }, $set: { lastLeadAt: now } }, { returnDocument: 'after' })
    if (!partner) paidWith = 'free'
    if (!partner) partner = await partners.findOneAndUpdate(
      { _id: candidate._id, freeLeads: { $gt: 0 } },
      { $inc: { freeLeads: -1, leadsReceived: 1 }, $set: { lastLeadAt: now } },
      { returnDocument: 'after' },
    )
    if (!partner) {
      paidWith = 'wallet'
      partner = await partners.findOneAndUpdate(
        { _id: candidate._id, balanceCents: { $gte: price } },
        { $inc: { balanceCents: -price, leadsReceived: 1 }, $set: { lastLeadAt: now } },
        { returnDocument: 'after' },
      )
    }
    if (!partner) continue

    const match = {
      requestId: request._id,
      partnerId: partner._id,
      priceCents: paidWith === 'wallet' ? price : 0,
      paidWith,
      poolSize: poolOf(request),
      status: 'sent',
      /** `chosen` = the pro took it from the list; `auto` = given after the list's delay. */
      how: partnerId ? 'chosen' : 'auto',
      /** The pro's commission rate on the day he received it: it is the one of the deal, whatever he changes later. */
      commissionBp: commissionOf(partner),
      createdAt: now,
    }
    try {
      const { insertedId } = await matches.insertOne(match)
      match._id = insertedId
    } catch (err) {
      // Concurrent run already matched this pair: give the contact back.
      await refundContact(db, partner._id, match, 'duplicate')
      if (err && err.code === 11000) continue
      throw err
    }
    await db.collection('ledger').insertOne({
      partnerId: partner._id,
      kind: 'lead',
      deltaCents: -match.priceCents,
      freeLead: paidWith === 'free',
      matchId: match._id,
      at: now,
    })
    won.push(partner)

    try {
      await mail.partnerLead(partner, request, match)
    } catch (err) {
      console.error('lead e-mail failed', err)
    }
    // Given automatically: a short phone call too, for the pros who asked for it (calls.js, off until configured).
    if (!partnerId) await calls.leadCall(db, partner, request).catch((err) => console.error('lead call failed', err))
    if (paidWith !== 'success' && partner.freeLeads <= 0 && partner.balanceCents < cheapestPrice(partner) && !partner.lowBalanceNotifiedAt) {
      await partners.updateOne({ _id: partner._id }, { $set: { lowBalanceNotifiedAt: now } })
      mail.partnerLowBalance(partner).catch((err) => console.error('low balance e-mail failed', err))
    }
  }

  const total = active.length + won.length
  await db.collection('requests').updateOne(
    { _id: request._id },
    {
      $set: {
        matchedCount: total,
        status: total >= poolOf(request) ? 'matched' : total > 0 ? 'partial' : 'waiting',
        updatedAt: new Date(),
      },
    },
  )

  // The client hears when a pro arrives; the « request received » e-mail (with their private link) only once.
  if (request.email && request.source !== 'tender' && (won.length > 0 || (already.length === 0 && !request.welcomedAt))) {
    try {
      await mail.requesterUpdate(request, won, { first: already.length === 0 })
    } catch (err) {
      console.error('requester e-mail failed', err)
    }
  }
  return won
}

/**
 * How long a new request stays in the pros' list before its free places are given automatically: 24 hours for
 * a project, 2 hours for an urgent request or an everyday repair (`quick` in the catalogue), where the client
 * cannot wait. Public tenders are given at once: the pro gets the official link.
 */
function listHours(request) {
  if (request.source === 'tender') return 0
  // REQUEST_LIST_HOURS overrides both delays (0 = no list: every request is given at once, as before December 2026).
  const forced = process.env.REQUEST_LIST_HOURS
  if (forced !== undefined && forced !== '' && Number.isFinite(Number(forced)) && Number(forced) >= 0) return Number(forced)
  if (request.express) return 2
  return request.timing === 'urgent' || (SECTORS[request.sector] && SECTORS[request.sector].quick) ? 2 : 24
}

/** Pros under the weekly cap of automatic assignments they set (`autoCap`; none = no cap). */
/** Drops the « au succès » pros who hold `SUCCESS_IDLE_MAX` requests for more than two days without a quote. */
async function answering(db, candidates) {
  const success = candidates.filter((p) => commissionOf(p) === COMMISSION_SUCCESS_BP)
  if (!success.length) return candidates
  const since = new Date(Date.now() - 2 * 24 * 3600 * 1000)
  const idle = await db.collection('matches').find({ partnerId: { $in: success.map((p) => p._id) }, status: 'sent', quote: null, createdAt: { $lt: since } }).toArray()
  const count = {}
  for (const m of idle) count[String(m.partnerId)] = (count[String(m.partnerId)] || 0) + 1
  return candidates.filter((p) => (count[String(p._id)] || 0) < SUCCESS_IDLE_MAX)
}

async function underCap(db, candidates) {
  const capped = candidates.filter((p) => Number.isInteger(p.autoCap) && p.autoCap >= 0)
  if (!capped.length) return candidates
  const since = new Date(Date.now() - 7 * 24 * 3600 * 1000)
  const counts = await db
    .collection('matches')
    .aggregate([{ $match: { partnerId: { $in: capped.map((p) => p._id) }, how: 'auto', createdAt: { $gte: since } } }, { $group: { _id: '$partnerId', n: { $sum: 1 } } }])
    .toArray()
  const used = Object.fromEntries(counts.map((c) => [String(c._id), c.n]))
  return candidates.filter((p) => !(Number.isInteger(p.autoCap) && p.autoCap >= 0) || (used[String(p._id)] || 0) < p.autoCap)
}

/**
 * A new request: it goes into the list of the pros of its sector and zone, who are told by e-mail and can take it
 * (POST /pros/take). Those who can pay for it, ten at most, the longest-waiting first. Public tenders skip the list.
 */
async function announce(db, request) {
  const hours = listHours(request)
  const openUntil = new Date(Date.now() + hours * 3600 * 1000)
  await db.collection('requests').updateOne({ _id: request._id }, { $set: { openUntil } })
  request.openUntil = openUntil
  if (hours === 0) return matchRequest(db, request)
  if (request.email) {
    try {
      await mail.requesterUpdate(request, [], { first: true })
      await db.collection('requests').updateOne({ _id: request._id }, { $set: { welcomedAt: new Date() } })
      request.welcomedAt = new Date()
    } catch (err) {
      console.error('requester e-mail failed', err)
    }
  }
  const price = leadPrice(request.sector, request.country || countryOf(request.region))
  const remote = Boolean(SECTORS[request.sector] && SECTORS[request.sector].remote)
  const country = request.country || countryOf(request.region)
  const pros = await db
    .collection('partners')
    .find({
      status: 'active',
      paused: { $ne: true },
      'vatCheck.state': { $ne: 'invalid' },
      sectors: request.sector,
      email: { $ne: request.email || '' },
      // Express: every pro of the trade in the country is told, the region's first in the list below.
      ...(remote || request.express ? { $or: [{ country }, ...(country === DEFAULT_COUNTRY ? [{ country: { $exists: false } }] : [])] } : { regions: request.region }),
      $and: [{ $or: [{ commissionBp: COMMISSION_SUCCESS_BP }, { freeLeads: { $gt: 0 } }, { balanceCents: { $gte: price } }] }, notBlockedFilter()],
    })
    // A pro who chose a higher commission comes first (`commissionRank`), then whoever waited longest.
      .sort({ commissionRank: -1, lastLeadAt: 1, createdAt: 1 })
    .limit(request.express ? 40 : 10)
    .toArray()
  // The client's page shows how many pros of the trade saw it (a number only).
  await db.collection('requests').updateOne({ _id: request._id }, { $set: { notifiedCount: pros.length, announcedAt: new Date() } })
  // « Plante express »: Youssef is told at once (he can call the pros himself), and the pros who asked to be
  // called get a short call saying an express request is waiting in their list (calls.js, off until configured).
  if (request.express) {
    const called = []
    for (const partner of pros) {
      const res = await calls.leadCall(db, partner, request).catch(() => ({ called: false }))
      if (res.called) called.push(partner.company)
    }
    await mail
      .ownerNotice({
        subject: `Plante express — ${request.title || request.sector}`,
        title: 'Une plante express vient d’être payée',
        blocks: [
          `${request.title || ''}\n${request.sector} — ${request.region}${request.postalCode ? ` (${request.postalCode})` : ''}`,
          pros.length
            ? `${pros.length} pro${pros.length > 1 ? 's' : ''} prévenu${pros.length > 1 ? 's' : ''} par e-mail : ${pros.map((p) => `${p.company}${p.phone ? ` (${p.phone})` : ''}`).join(', ')}.`
            : 'Aucun pro actif dans cette zone pour ce métier : la prospection locale passe en priorité au prochain passage des agents.',
          called.length ? `Appelés par l’assistant vocal : ${called.join(', ')}.` : 'Aucun appel automatique (assistant vocal éteint, ou aucun pro ne l’a demandé) : un coup de fil de ta part aux pros ci-dessus aide.',
          { button: ['Ouvrir l’admin', require('./shared').siteUrl('/admin')] },
        ],
      })
      .catch((err) => console.error('express notice failed', err))
  } else {
    // Every new request, at the start (Youssef, 7 December 2026): he is told at once with the pros e-mailed, so he
    // can follow up by hand until automatic calls are switched on. The client's details stay out of it.
    await mail
      .ownerNotice({
        subject: `Nouvelle demande — ${request.title || request.sector}`,
        title: 'Une nouvelle demande vient d’arriver',
        blocks: [
          `${request.title || ''}\n${request.sector} — ${request.region}${request.postalCode ? ` (${request.postalCode})` : ''}`,
          pros.length
            ? `${pros.length} pro${pros.length > 1 ? 's' : ''} prévenu${pros.length > 1 ? 's' : ''} par e-mail (liste ouverte ${hours} h) : ${pros.map((p) => `${p.company}${p.phone ? ` (${p.phone})` : ''}`).join(', ')}.`
            : 'Aucun pro actif dans cette zone pour ce métier : la prospection locale passe en priorité au prochain passage des agents.',
          { button: ['Ouvrir l’admin', require('./shared').siteUrl('/admin')] },
        ],
      })
      .catch((err) => console.error('new request notice failed', err))
  }
  for (const partner of pros) {
    try {
      await mail.partnerOpportunity(partner, request, { priceCents: partner.freeLeads > 0 || commissionOf(partner) === COMMISSION_SUCCESS_BP ? 0 : price, success: commissionOf(partner) === COMMISSION_SUCCESS_BP, hours, express: request.express === true })
    } catch (err) {
      console.error('opportunity e-mail failed', err)
    }
  }
  return []
}

/**
 * GET /pros/market — the requests a pro can take now: their sectors and zone, still open, places left, not
 * already theirs. Never the client's contact details (nor their name): need, place, timing, budget.
 */
async function market(db, partner) {
  const since = new Date(Date.now() - REMATCH_WINDOW_DAYS * 24 * 3600 * 1000)
  const taken = await db.collection('matches').find({ partnerId: partner._id }).project({ requestId: 1 }).toArray()
  const requests = await db
    .collection('requests')
    .find({ $and: [listFor(partner)], status: { $in: ['waiting', 'partial'] }, spam: { $ne: true }, dealMatchId: null, createdAt: { $gte: since }, _id: { $nin: taken.map((m) => m.requestId) }, email: { $ne: partner.email } })
    .sort({ express: -1, createdAt: -1 })
    .limit(50)
    .toArray()
  return requests.map((r) => ({
    express: r.express === true,
    id: String(r._id),
    sector: r.sector,
    title: r.title,
    description: maskContacts(r.description || '').text,
    // How many photos the client added: the pictures themselves come once the pro holds the request.
    photoCount: Array.isArray(r.photoIds) ? r.photoIds.length : 0,
    region: r.region,
    postalCode: r.postalCode || '',
    timing: r.timing,
    budget: r.budget || '',
    requesterType: r.requesterType,
    tender: r.source === 'tender',
    placesLeft: Math.max(0, poolOf(r) - (r.matchedCount || 0)),
    pool: poolOf(r),
    priceCents: partner.freeLeads > 0 || commissionOf(partner) === COMMISSION_SUCCESS_BP ? 0 : leadPrice(r.sector, r.country || countryOf(r.region)),
    openUntil: r.openUntil || null,
    createdAt: r.createdAt,
  }))
}

/** POST /pros/take { requestId } — the pro takes a request from the list; paid like any contact. */
async function take(db, partner, requestId) {
  const request = await db.collection('requests').findOne({ _id: requestId, spam: { $ne: true }, status: { $in: ['waiting', 'partial'] } })
  if (!request) return null
  const [won] = await matchRequest(db, request, { partnerId: partner._id })
  if (!won) return null
  return db.collection('matches').findOne({ requestId: request._id, partnerId: partner._id })
}

function cheapestPrice(partner) {
  const prices = (partner.sectors || []).map((s) => (SECTORS[s] ? leadPrice(s, partner.country) : Infinity))
  return Math.min(...prices, Infinity)
}

async function refundContact(db, partnerId, match, reason) {
  const inc = match.paidWith === 'free' ? { freeLeads: 1 } : match.paidWith === 'success' ? {} : { balanceCents: match.priceCents }
  await db.collection('partners').updateOne({ _id: partnerId }, { $inc: { ...inc, leadsReceived: -1 } })
  if (match._id) {
    await db.collection('ledger').insertOne({
      partnerId,
      kind: 'refund',
      reason,
      deltaCents: match.priceCents,
      freeLead: match.paidWith === 'free',
      matchId: match._id,
      at: new Date(),
    })
  }
}

/** The waiting requests a pro could take: those of their sectors and regions, and remote work whatever the region. */
function openFor(partner) {
  const remote = (partner.sectors || []).filter((slug) => SECTORS[slug] && SECTORS[slug].remote)
  const local = { sector: { $in: partner.sectors || [] }, region: { $in: partner.regions || [] } }
  return remote.length ? { $or: [local, { sector: { $in: remote } }] } : local
}

/** What a pro sees in the list: their zone, plus the express requests of their trade anywhere in their country. */
function listFor(partner) {
  const country = partner.country || DEFAULT_COUNTRY
  const regions = Object.keys(REGIONS).filter((slug) => REGIONS[slug].country === country)
  return { $or: [openFor(partner), { express: true, sector: { $in: partner.sectors || [] }, region: { $in: regions } }] }
}

/** Gives the free places of still-open recent requests whose time in the list is over (hourly, and when a pro joins or tops up). */
async function rematchOpen(db, filter = {}) {
  const since = new Date(Date.now() - REMATCH_WINDOW_DAYS * 24 * 3600 * 1000)
  const open = await db
    .collection('requests')
    // Only once its time in the list is over (no `openUntil`: a request from before the list).
    .find({ ...filter, status: { $in: ['waiting', 'partial'] }, spam: { $ne: true }, createdAt: { $gte: since }, $or: [{ openUntil: { $exists: false } }, { openUntil: { $lte: new Date() } }] })
    .sort({ createdAt: 1 })
    .limit(200)
    .toArray()
  let contacts = 0
  for (const request of open) contacts += (await matchRequest(db, request)).length
  return { checked: open.length, contacts }
}

module.exports = { poolOf, EXPRESS_POOL, matchRequest, rematchOpen, refundContact, openFor, announce, market, take, listHours }
