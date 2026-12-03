const { SECTORS, MAX_PROS_PER_REQUEST, REMATCH_WINDOW_DAYS, DEFAULT_COUNTRY, leadPrice, countryOf } = require('./catalog')
const mail = require('./mail')
const { notBlockedFilter } = require('./threads')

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
async function matchRequest(db, request) {
  const matches = db.collection('matches')
  const partners = db.collection('partners')
  const already = await matches.find({ requestId: request._id }).toArray()
  const active = already.filter((m) => m.status !== 'released')
  const need = MAX_PROS_PER_REQUEST - active.length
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
  const solvent = [{ $or: [{ freeLeads: { $gt: 0 } }, { balanceCents: { $gte: price } }] }, notBlockedFilter()]
  const inCountry = { $or: [{ country }, ...(country === DEFAULT_COUNTRY ? [{ country: { $exists: false } }] : [])] }
  const pick = (where) =>
    partners
      .find({ ...able, ...where })
      .sort({ lastLeadAt: 1, createdAt: 1 })
      .limit(need * 3)
      .toArray()
  let candidates = await pick(remote ? { $and: [...solvent, inCountry] } : { regions: request.region, $and: solvent })
  // Nobody in the client's country for remote work: the request goes to pros elsewhere in Europe.
  if (remote && candidates.length === 0 && active.length === 0) candidates = await pick({ $and: solvent })

  const won = []
  for (const candidate of candidates) {
    if (won.length >= need) break
    const now = new Date()
    let paidWith = 'free'
    let partner = await partners.findOneAndUpdate(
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
      priceCents: paidWith === 'free' ? 0 : price,
      paidWith,
      poolSize: MAX_PROS_PER_REQUEST,
      status: 'sent',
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
    if (partner.freeLeads <= 0 && partner.balanceCents < cheapestPrice(partner) && !partner.lowBalanceNotifiedAt) {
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
        status: total >= MAX_PROS_PER_REQUEST ? 'matched' : total > 0 ? 'partial' : 'waiting',
        updatedAt: new Date(),
      },
    },
  )

  if (request.email && request.source !== 'tender' && (won.length > 0 || already.length === 0)) {
    try {
      await mail.requesterUpdate(request, won, { first: already.length === 0 })
    } catch (err) {
      console.error('requester e-mail failed', err)
    }
  }
  return won
}

function cheapestPrice(partner) {
  const prices = (partner.sectors || []).map((s) => (SECTORS[s] ? leadPrice(s, partner.country) : Infinity))
  return Math.min(...prices, Infinity)
}

async function refundContact(db, partnerId, match, reason) {
  const inc = match.paidWith === 'free' ? { freeLeads: 1 } : { balanceCents: match.priceCents }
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

/** Offers still-open recent requests to pros who joined or topped up since. */
async function rematchOpen(db, filter = {}) {
  const since = new Date(Date.now() - REMATCH_WINDOW_DAYS * 24 * 3600 * 1000)
  const open = await db
    .collection('requests')
    .find({ ...filter, status: { $in: ['waiting', 'partial'] }, spam: { $ne: true }, createdAt: { $gte: since } })
    .sort({ createdAt: 1 })
    .limit(200)
    .toArray()
  let contacts = 0
  for (const request of open) contacts += (await matchRequest(db, request)).length
  return { checked: open.length, contacts }
}

module.exports = { matchRequest, rematchOpen, refundContact, openFor }
