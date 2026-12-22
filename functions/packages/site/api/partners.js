const { ObjectId } = require('mongodb')
const { SECTORS, REGIONS, COUNTRIES, DEFAULT_COUNTRY, OUTREACH_LANG, PAGE_LANGS, countryOf, PACKS, TEST_PACK, WELCOME_LEADS, DISPUTE_WINDOW_DAYS, COMMISSION_BP, COMMISSION_STEPS_BP, commissionOf } = require('./catalog')
const { ClientError, respond, str, email, listOf, mustConfirm, locale, hash, randomToken, bearer, clientIp, throttle, companyDomain, siteUrl } = require('./shared')
const matching = require('./matching')
const { rematchOpen, refundContact, openFor } = matching
const threads = require('./threads')
const mail = require('./mail')
const { checkVat } = require('./vies')

const PHONE_RE = /^[+\d][\d\s./-]{5,24}$/
const LINK_TTL_MS = 30 * 60 * 1000
const WELCOME_LINK_TTL_MS = 7 * 24 * 3600 * 1000
const SESSION_TTL_MS = 30 * 24 * 3600 * 1000
const SESSION_PREFIX = 'ysp_'

/** One-time sign-in token; only its hash is stored. */
async function createLinkToken(db, partner, ttlMs) {
  const token = randomToken()
  await db.collection('pro_tokens').insertOne({ hash: hash(token), kind: 'link', partnerId: partner._id, expiresAt: new Date(Date.now() + ttlMs) })
  return token
}

async function sendLink(db, partner, { welcome }) {
  const token = await createLinkToken(db, partner, welcome ? WELCOME_LINK_TTL_MS : LINK_TTL_MS)
  await mail.partnerLink(partner, token, { welcome })
}

/** What a pro declares when signing up or confirming a prepared account: zone, company number, phone, accepted terms. */
function declared(input) {
  // The pro's country follows from the regions served; its rules validate the company number.
  const regions = listOf(input.regions, Object.keys(REGIONS), { min: 1 })
  const country = countryOf(regions[0])
  // One account, one country: its company number and its zone go together.
  if (regions.some((r) => countryOf(r) !== country)) throw new ClientError(400, 'one_country')
  const vat = str(input.vat, 20, { required: true }).replace(/[\s.]/g, '').toUpperCase()
  if (!COUNTRIES[country].validVat(vat)) throw new ClientError(400, 'invalid_vat')
  // The phone is asked later, with the first quote: fewer fields, fewer people giving up here.
  const phone = str(input.phone, 25)
  if (phone && !PHONE_RE.test(phone)) throw new ClientError(400, 'invalid_phone')
  mustConfirm(input.terms)
  return { regions, country, vat, phone }
}

/**
 * The company number must exist, not only look right: VIES is asked.
 *
 * - Known to the register → `valid`, with the name it is registered under.
 * - Not known, outside Belgium → the sign-up is refused (`vat_not_found`). A
 *   foreign pro is invoiced without Belgian VAT only with a number VIES knows.
 * - Not known, in Belgium → `unlisted` and accepted: the enterprise number
 *   already passed its checksum, and some Belgian businesses are not in VIES.
 * - VIES did not answer → `unknown` and accepted; `recheckVat` asks again.
 * - Outside the EU (`vies: false`) → `outside` and accepted, format only.
 */
async function vatCheckOf(country, vat) {
  // Outside the EU there is no register to ask: the format was checked, the admin looks at the rest.
  if (COUNTRIES[country].vies === false) return { state: 'outside', name: '', at: new Date() }
  const found = await checkVat(COUNTRIES[country].normalizeVat(vat))
  const at = new Date()
  if (found.state === 'invalid') {
    if (country !== DEFAULT_COUNTRY) throw new ClientError(400, 'vat_not_found')
    return { state: 'unlisted', at }
  }
  return { state: found.state, name: found.name || '', at }
}

/**
 * Asks VIES again for the pros it could not answer for, and once for those who
 * signed up before the check existed. A foreign number that turns out not to
 * exist stops receiving requests (matching skips `invalid`) and Youssef is told.
 */
async function recheckVat(db, { limit = 10 } = {}) {
  const partners = db.collection('partners')
  const due = await partners
    .find({ status: { $in: ['pending', 'active'] }, vat: { $nin: ['', null] }, $or: [{ vatCheck: { $exists: false } }, { 'vatCheck.state': 'unknown' }] })
    .sort({ 'vatCheck.at': 1 })
    .limit(limit)
    .toArray()
  const result = { checked: 0, valid: 0, invalid: 0 }
  for (const partner of due) {
    const found = await checkVat(partner.vat)
    const at = new Date()
    if (found.state === 'unknown') {
      // Still no answer: keep the date so the others get their turn first.
      await partners.updateOne({ _id: partner._id }, { $set: { vatCheck: { state: 'unknown', at } } })
      continue
    }
    result.checked += 1
    const country = partner.country || DEFAULT_COUNTRY
    const state = found.state === 'valid' ? 'valid' : country === DEFAULT_COUNTRY ? 'unlisted' : 'invalid'
    await partners.updateOne({ _id: partner._id }, { $set: { vatCheck: { state, name: found.name || '', at } } })
    if (state === 'valid') result.valid += 1
    if (state === 'invalid') {
      result.invalid += 1
      await mail
        .ownerNotice({
          subject: `TVA introuvable dans VIES — ${partner.company}`,
          title: 'Un numéro de TVA n’existe pas dans VIES',
          blocks: [`${partner.company} (${partner.email}) s’est inscrit avec le numéro ${partner.vat}. VIES ne répondait pas ce jour-là ; il répond aujourd’hui que ce numéro n’existe pas.`, 'Ce pro ne reçoit plus de demandes tant que son numéro n’est pas corrigé. À vérifier dans l’admin, onglet Pros.'],
        })
        .catch((err) => console.error('vat notice failed', err && err.message))
    }
  }
  return result
}

/** POST /pros/signup */
async function signup(db, input, headers) {
  if (typeof input.website_hp === 'string' && input.website_hp.trim()) return respond(200, { ok: true })
  await throttle(db, `signup:${clientIp(headers)}`, 5)

  const address = email(input.email)
  const { regions, country, vat, phone } = declared(input)

  const existing = await db.collection('partners').findOne({ email: address })
  if (existing) {
    if (existing.status !== 'banned') await sendLink(db, existing, { welcome: existing.status === 'pending' })
    return respond(200, { ok: true })
  }

  const vatCheck = await vatCheckOf(country, vat)
  const website = str(input.site, 200)
  const now = new Date()
  const partner = {
    company: str(input.company, 160, { required: true }),
    contactName: str(input.contactName, 120),
    vat: COUNTRIES[country].normalizeVat(vat),
    vatCheck,
    email: address,
    domain: companyDomain(address, website),
    phone,
    website,
    city: str(input.city, 80),
    sectors: listOf(input.sectors, Object.keys(SECTORS), { min: 1 }),
    regions,
    country,
    locale: locale(input.locale),
    // The language the pro read the sign-up page in, when it is not one of the site's three (kept for later e-mails).
    lang: PAGE_LANGS.includes(input.lang) ? input.lang : '',
    status: 'pending',
    paused: false,
    freeLeads: 0,
    balanceCents: 0,
    leadsReceived: 0,
    lastLeadAt: null,
    termsAcceptedAt: now,
    ref: str(input.ref, 20),
    createdAt: now,
    updatedAt: now,
  }
  const { insertedId } = await db.collection('partners').insertOne(partner)
  partner._id = insertedId

  if (partner.domain) {
    await db.collection('prospects').updateOne({ domain: partner.domain }, { $set: { status: 'converted', convertedAt: now, partnerId: insertedId } })
  }
  await sendLink(db, partner, { welcome: true })
  return respond(200, { ok: true })
}

/** The account of a company we wrote to, built from what prospecting already knows: nothing for them to type. */
function prepared(prospect, extra) {
  const website = prospect.website || ''
  const now = new Date()
  const country = countryOf(prospect.region)
  return {
    company: prospect.company,
    contactName: '',
    vat: '',
    email: prospect.email,
    domain: companyDomain(prospect.email, website),
    phone: '',
    website,
    city: prospect.city || '',
    sectors: [prospect.sector],
    regions: [prospect.region],
    country,
    locale: locale(prospect.locale),
    lang: OUTREACH_LANG[country] || '',
    paused: false,
    freeLeads: 0,
    balanceCents: 0,
    leadsReceived: 0,
    lastLeadAt: null,
    termsAcceptedAt: null,
    createdAt: now,
    updatedAt: now,
    ...extra,
  }
}

/**
 * Switches an account on: the click on the personal link is the confirmation of
 * the address and the acceptance of the terms the e-mail spells out. Welcome
 * contacts are added once, and requests that were waiting are served right away.
 */
async function switchOn(db, partner) {
  const now = new Date()
  const partners = db.collection('partners')
  const updated = await partners.findOneAndUpdate(
    { _id: partner._id, status: { $in: ['pending', 'invited'] } },
    { $set: { status: 'active', activatedAt: now, updatedAt: now, termsAcceptedAt: partner.termsAcceptedAt || now }, $inc: { freeLeads: WELCOME_LEADS } },
    { returnDocument: 'after' },
  )
  if (!updated) return partners.findOne({ _id: partner._id })
  await db.collection('ledger').insertOne({ partnerId: updated._id, kind: 'welcome', deltaCents: 0, freeLeads: WELCOME_LEADS, at: now })
  await db.collection('prospects').updateOne({ partnerId: updated._id }, { $set: { status: 'converted', convertedAt: now, nextSendAt: null } })
  await rematchOpen(db, openFor(updated))
  return updated
}

async function openSession(db, partner) {
  const sessionToken = randomToken(SESSION_PREFIX)
  await db.collection('pro_tokens').insertOne({ hash: hash(sessionToken), kind: 'session', partnerId: partner._id, expiresAt: new Date(Date.now() + SESSION_TTL_MS) })
  return sessionToken
}

/**
 * POST /pros/activate { ref } — the button of a prospecting e-mail, one click
 * further: the company's account exists and is on, and the pro is signed in.
 * `ref` is the personal part of the link we sent to their own address, so
 * whoever holds it reads that mailbox — the same proof as an activation link.
 * It only ever opens an account that is not active yet: afterwards, signing in
 * goes through a link sent to the mailbox, like for everyone.
 */
async function activateRef(db, input, headers) {
  await throttle(db, `activate:${clientIp(headers)}`, 10)
  const ref = str(input.ref, 20)
  if (!/^[A-Za-z0-9_-]{12}$/.test(ref)) throw new ClientError(400, 'link_expired')
  const prospect = await db.collection('prospects').findOne({ unsubToken: { $regex: `^${ref}` }, audience: { $ne: 'client' } })
  if (!prospect || prospect.status === 'unsubscribed' || (await require('./prospects').isSuppressed(db, prospect.email))) throw new ClientError(400, 'link_expired')
  const partners = db.collection('partners')
  let partner = await partners.findOne({ email: prospect.email })
  if (partner && !['pending', 'invited'].includes(partner.status)) {
    if (partner.status === 'active') await sendLink(db, partner, { welcome: false })
    return respond(200, { ok: true, status: 'login' })
  }
  if (!partner) {
    partner = prepared(prospect, { status: 'pending', ref: 'link' })
    partner._id = (await partners.insertOne(partner)).insertedId
    await db.collection('prospects').updateOne({ _id: prospect._id }, { $set: { partnerId: partner._id } })
  }
  partner = await switchOn(db, partner)
  return respond(200, { ok: true, status: 'active', session: await openSession(db, partner) })
}

/**
 * POST /admin/partners/invite { email } — a prospect answered yes. Their account
 * is prepared from what prospecting already knows (company, sector, zone, city,
 * site) and one e-mail carries the link that switches it on: one click, nothing
 * to fill in. The company number and the phone are asked with the first quote.
 *
 * Until that click, the account is `invited`: no request is sent to it and
 * nothing is owed — the terms are accepted by the click, not before.
 * For an agent this e-mail is one of its replies: crm.agentHold decides.
 */
async function invite(db, input, actor) {
  const address = email(input.email)
  const prospect = await db.collection('prospects').findOne({ email: address, audience: { $ne: 'client' } })
  if (!prospect) throw new ClientError(404, 'unknown_prospect')
  if (prospect.status === 'unsubscribed' || (await require('./prospects').isSuppressed(db, address))) throw new ClientError(400, 'suppressed')

  const partners = db.collection('partners')
  let partner = await partners.findOne({ email: address })
  if (partner && partner.status !== 'invited') return respond(200, { ok: true, status: 'exists' })

  const by = (actor && actor.by) || 'admin'
  if (by !== 'admin') {
    const held = await require('./crm').agentHold(db, address)
    if (held) return respond(200, { ok: true, status: 'held', held })
  }

  const now = new Date()
  if (!partner) {
    const website = prospect.website || ''
    partner = prepared(prospect, { status: 'invited', ref: 'invite', invitedBy: by })
    partner._id = (await partners.insertOne(partner)).insertedId
    // The prospecting sequence stops here: from now on this company is talked to as a pro.
    await db.collection('prospects').updateOne({ _id: prospect._id }, { $set: { status: 'replied', nextSendAt: null, repliedAt: prospect.repliedAt || now, partnerId: partner._id } })
  }
  const token = await createLinkToken(db, partner, WELCOME_LINK_TTL_MS)
  await mail.partnerInvite(partner, token, { by })
  return respond(200, { ok: true, status: 'sent' })
}

/**
 * POST /pros/profile { vat, phone, contactName? } — what an account opened in
 * one click still lacks, asked when it first matters: before the first quote.
 * The company number goes through the same checks as at sign-up (format, VIES).
 */
async function profile(db, input, headers) {
  const partner = await requirePro(db, headers)
  const country = partner.country || countryOf(partner.regions[0])
  const vat = str(input.vat, 20, { required: true }).replace(/[\s.]/g, '').toUpperCase()
  if (!COUNTRIES[country].validVat(vat)) throw new ClientError(400, 'invalid_vat')
  const phone = str(input.phone, 25, { required: true })
  if (!PHONE_RE.test(phone)) throw new ClientError(400, 'invalid_phone')
  const vatCheck = await vatCheckOf(country, vat)
  const set = { vat: COUNTRIES[country].normalizeVat(vat), vatCheck, phone, updatedAt: new Date() }
  const contactName = str(input.contactName, 120)
  if (contactName) set.contactName = contactName
  const updated = await db.collection('partners').findOneAndUpdate({ _id: partner._id }, { $set: set }, { returnDocument: 'after' })
  return respond(200, { ok: true, partner: partnerShape(updated) })
}

/** POST /pros/login { email } — always answers ok, so addresses can't be probed. */
async function login(db, input, headers) {
  await throttle(db, `login:${clientIp(headers)}`, 8)
  const address = email(input.email)
  const partner = await db.collection('partners').findOne({ email: address, status: { $ne: 'banned' } })
  if (partner) await sendLink(db, partner, { welcome: partner.status === 'pending' })
  return respond(200, { ok: true })
}

/** POST /pros/session { token } — exchanges a one-time e-mail link for a 30-day session. */
async function session(db, input, headers) {
  await throttle(db, `session:${clientIp(headers)}`, 10)
  const token = str(input.token, 100, { required: true })
  const link = await db.collection('pro_tokens').findOneAndDelete({ hash: hash(token), kind: 'link', expiresAt: { $gt: new Date() } })
  if (!link) throw new ClientError(400, 'link_expired')

  const partners = db.collection('partners')
  let partner = await partners.findOne({ _id: link.partnerId, status: { $ne: 'banned' } })
  if (!partner) throw new ClientError(400, 'link_expired')

  // First click on the link: the account is on (signed up on the site, or prepared after a « yes » by e-mail).
  if (partner.status === 'pending' || partner.status === 'invited') partner = await switchOn(db, partner)
  return respond(200, { ok: true, session: await openSession(db, partner) })
}

/** `invited: true` also lets in a pro whose prepared account isn't confirmed yet (only to read and confirm it). */
async function requirePro(db, headers, { invited = false } = {}) {
  const token = bearer(headers)
  if (!token.startsWith(SESSION_PREFIX)) throw new ClientError(401, 'unauthorized')
  const found = await db.collection('pro_tokens').findOne({ hash: hash(token), kind: 'session', expiresAt: { $gt: new Date() } })
  if (!found) throw new ClientError(401, 'unauthorized')
  const partner = await db.collection('partners').findOne({ _id: found.partnerId, status: invited ? { $in: ['active', 'invited'] } : 'active' })
  if (!partner) throw new ClientError(401, 'unauthorized')
  return partner
}

async function logout(db, _input, headers) {
  await db.collection('pro_tokens').deleteOne({ hash: hash(bearer(headers)), kind: 'session' })
  return respond(200, { ok: true })
}

function partnerShape(p) {
  return {
    id: String(p._id),
    company: p.company,
    contactName: p.contactName,
    email: p.email,
    phone: p.phone,
    website: p.website,
    city: p.city,
    vat: p.vat,
    /** What VIES said about the number: valid, unlisted (Belgian, not in VIES), outside (not an EU country), unknown (no answer yet) or invalid. */
    vatCheck: p.vatCheck ? { state: p.vatCheck.state, name: p.vatCheck.name || '' } : null,
    /** Company number and phone are there: the pro can send quotes. */
    profileComplete: Boolean(p.vat && p.phone),
    sectors: p.sectors,
    regions: p.regions,
    status: p.status,
    paused: Boolean(p.paused),
    autoAssign: p.autoAssign !== false,
    autoCap: Number.isInteger(p.autoCap) ? p.autoCap : null,
    /** The commission rate he chose (base or higher): a higher one puts him first for new requests. */
    commissionBp: commissionOf(p),
    callOptIn: p.callOptIn === true,
    freeLeads: p.freeLeads || 0,
    balanceCents: p.balanceCents || 0,
    /** Youssef's own test account: a 1 € top-up is offered to try the real payment. */
    testPack: p.testPack === true,
    leadsReceived: p.leadsReceived || 0,
    lastLeadAt: p.lastLeadAt,
    createdAt: p.createdAt,
    /** Unpaid commissions on accepted quotes; `commissionBlocked` = one is overdue, no new requests arrive. */
    commissionDueCents: p.commissionDueCents || 0,
    commissionBlocked: threads.commissionBlocked(p),
  }
}

/** GET /pros/me — dashboard: wallet, contacts received, history. */
async function me(db, _input, headers) {
  const partner = await requirePro(db, headers, { invited: true })
  const matches = await db
    .collection('matches')
    .aggregate([
      { $match: { partnerId: partner._id } },
      { $sort: { createdAt: -1 } },
      { $limit: 100 },
      { $lookup: { from: 'requests', localField: 'requestId', foreignField: '_id', as: 'r' } },
      { $set: { r: { $first: '$r' } } },
    ])
    .toArray()
  const ledger = await db.collection('ledger').find({ partnerId: partner._id }).sort({ at: -1 }).limit(50).toArray()
  const leads = matches.filter((m) => m.r)
  const threadOf = await threads.proThreads(db, leads)
  return respond(200, {
    ok: true,
    partner: { ...partnerShape(partner), rating: (await threads.ratingsOf(db, [partner._id])).get(String(partner._id)) || null },
    leads: leads.map((m) => ({
      matchId: String(m._id),
      // What the client said once the job was theirs (mark out of 5, and a word for the pro).
      review: m.review ? { rating: m.review.rating, text: m.review.text || '', at: m.review.at } : null,
      at: m.createdAt,
      priceCents: m.priceCents,
      paidWith: m.paidWith,
      status: m.status,
      // A lead with a deal is no longer a « bad contact »: it can't be flagged for a refund.
      disputable: m.status === 'sent' && !m.deal && Date.now() - new Date(m.createdAt).getTime() < DISPUTE_WINDOW_DAYS * 24 * 3600 * 1000,
      // The project only. The client's name, phone and e-mail are in `contact`,
      // which threads.js fills once the client has accepted this pro's quote.
      request: {
        source: m.r.source,
        sector: m.r.sector,
        services: m.r.services,
        title: m.r.title,
        description: m.r.description,
        photos: require('./photos').idsOf(m.r),
        region: m.r.region,
        postalCode: m.r.postalCode,
        timing: m.r.timing,
        budget: m.r.budget,
        requesterType: m.r.requesterType,
        firstName: m.r.source === 'tender' ? m.r.organisation || '' : threads.firstName(m.r.name),
        details: m.r.details || {},
        deadline: m.r.deadline || '',
        sourceUrl: m.r.sourceUrl || '',
      },
      ...threadOf(m),
    })),
    ledger: ledger.map((l) => ({ kind: l.kind, deltaCents: l.deltaCents, freeLead: Boolean(l.freeLead), at: l.at })),
  })
}

/** POST /pros/settings { paused?, sectors?, regions?, phone?, site?, autoAssign?, autoCap?, callOptIn?, commissionBp? } */
async function settings(db, input, headers) {
  const partner = await requirePro(db, headers)
  const set = { updatedAt: new Date() }
  let unset = null
  if (typeof input.paused === 'boolean') set.paused = input.paused
  if (Array.isArray(input.sectors)) set.sectors = listOf(input.sectors, Object.keys(SECTORS), { min: 1 })
  if (Array.isArray(input.regions)) {
    set.regions = listOf(input.regions, Object.keys(REGIONS), { min: 1 })
    // The zone stays inside the country the account was opened in.
    if (set.regions.some((r) => countryOf(r) !== (partner.country || countryOf(partner.regions[0])))) throw new ClientError(400, 'one_country')
  }
  if (typeof input.phone === 'string') {
    const phone = str(input.phone, 25, { required: true })
    if (!PHONE_RE.test(phone)) throw new ClientError(400, 'invalid_phone')
    set.phone = phone
  }
  if (typeof input.site === 'string') set.website = str(input.site, 200)
  // Requests given automatically when nobody took them from the list: on/off, and a weekly cap (null = no cap).
  if (typeof input.autoAssign === 'boolean') set.autoAssign = input.autoAssign
  if (input.autoCap === null) set.autoCap = null
  else if (Number.isInteger(input.autoCap) && input.autoCap >= 0 && input.autoCap <= 100) set.autoCap = input.autoCap
  // His own commission rate, among the allowed steps only: never below the base one. `commissionRank` is what the matching sorts on.
  if (input.commissionBp !== undefined) {
    if (!COMMISSION_STEPS_BP.includes(input.commissionBp)) throw new ClientError(400, 'invalid_commission')
    // Back to the base rate: the fields go, so that he sorts exactly like a pro who never touched it.
    if (input.commissionBp === COMMISSION_BP) unset = { commissionBp: '', commissionRank: '' }
    else {
      set.commissionBp = input.commissionBp
      set.commissionRank = input.commissionBp - COMMISSION_BP
    }
  }
  // A short call from YouSeed's AI assistant when a request is given to them: only if they ask for it.
  if (typeof input.callOptIn === 'boolean') set.callOptIn = input.callOptIn
  const updated = await db.collection('partners').findOneAndUpdate({ _id: partner._id }, unset ? { $set: set, $unset: unset } : { $set: set }, { returnDocument: 'after' })
  if (!updated.paused) await rematchOpen(db, openFor(updated))
  return respond(200, { ok: true, partner: partnerShape(updated) })
}

/**
 * GET /coverage?sector=&region= — public, numbers only: how many pros of that trade are active in the zone, the
 * towns they are based in, and how many other companies of the zone were invited. Never a company name, a logo or
 * a contact: a client who could look a pro up would not need YouSeed, and a company that has not joined must not
 * be shown as if it had.
 */
async function coverage(db, input, headers) {
  await throttle(db, `coverage:${clientIp(headers)}`, 120)
  const sector = String(input.sector || '')
  const region = String(input.region || '')
  if (!SECTORS[sector] || !REGIONS[region]) throw new ClientError(400, 'invalid_choice')
  // Remote work goes to the whole country (matching.js): the client is told how many pros can really answer.
  const country = countryOf(region)
  const zone = SECTORS[sector].remote ? { $or: [{ country }, ...(country === DEFAULT_COUNTRY ? [{ country: { $exists: false } }] : [])] } : { regions: region }
  const [pros, invited] = await Promise.all([
    db.collection('partners').find({ status: 'active', paused: { $ne: true }, sectors: sector, ...zone }).project({ city: 1, vatCheck: 1, createdAt: 1 }).sort({ createdAt: 1 }).limit(200).toArray(),
    db.collection('prospects').countDocuments({ sector, region, audience: { $ne: 'client' }, step: { $gte: 1 }, status: { $in: ['contacted', 'done'] } }),
  ])
  const cities = [...new Set(pros.map((p) => String(p.city || '').trim()).filter((c) => c && c.length <= 40 && !/[\d@]/.test(c)))].slice(0, 5)
  // Proof without a name: town, checked company number, since when, and the mark earlier clients gave.
  const ratings = await threads.ratingsOf(db, pros.slice(0, 6).map((p) => p._id))
  const cards = pros.slice(0, 6).map((p) => {
    const city = String(p.city || '').trim()
    return {
      city: city && city.length <= 40 && !/[\d@]/.test(city) ? city : '',
      verified: Boolean(p.vatCheck && ['valid', 'manual'].includes(p.vatCheck.state)),
      since: p.createdAt || null,
      rating: ratings.get(String(p._id)) || null,
    }
  })
  return respond(200, { ok: true, active: pros.length, cities, invited, cards })
}

/** GET /pros/market — the requests this pro can take now (no client name or contact details). */
async function market(db, _input, headers) {
  const partner = await requirePro(db, headers)
  if (partner.status !== 'active' || threads.commissionBlocked(partner)) return respond(200, { ok: true, requests: [], blocked: threads.commissionBlocked(partner) })
  return respond(200, { ok: true, requests: await matching.market(db, partner) })
}

/** POST /pros/take { requestId } — takes a request from the list: it is paid (free contact first) and the conversation opens. */
async function take(db, input, headers) {
  const partner = await requirePro(db, headers)
  if (typeof input.requestId !== 'string' || !ObjectId.isValid(input.requestId)) throw new ClientError(400, 'invalid_id')
  if (partner.status !== 'active') throw new ClientError(400, 'not_active')
  if (!partner.vat || !partner.phone) throw new ClientError(400, 'profile_incomplete')
  const match = await matching.take(db, partner, new ObjectId(input.requestId))
  if (!match) throw new ClientError(409, 'not_available')
  return respond(200, { ok: true, matchId: String(match._id) })
}

/**
 * POST /pros/dispute { matchId, reason } — fake details or off-topic request.
 * Refunded automatically up to a fair-use quota (20 % of the month’s contacts,
 * at least 2); beyond that the dispute waits for review in the admin.
 */
async function dispute(db, input, headers) {
  const partner = await requirePro(db, headers)
  if (typeof input.matchId !== 'string' || !ObjectId.isValid(input.matchId)) throw new ClientError(400, 'invalid_id')
  const reason = ['fake_contact', 'unreachable', 'off_topic', 'duplicate'].includes(input.reason) ? input.reason : 'other'
  const since = new Date(Date.now() - DISPUTE_WINDOW_DAYS * 24 * 3600 * 1000)
  const match = await db.collection('matches').findOne({ _id: new ObjectId(input.matchId), partnerId: partner._id, status: 'sent', deal: { $exists: false }, createdAt: { $gte: since } })
  if (!match) throw new ClientError(400, 'not_disputable')

  const monthStart = new Date(Date.now() - 30 * 24 * 3600 * 1000)
  const [monthLeads, monthRefunds] = await Promise.all([
    db.collection('matches').countDocuments({ partnerId: partner._id, createdAt: { $gte: monthStart } }),
    db.collection('matches').countDocuments({ partnerId: partner._id, status: 'refunded', disputedAt: { $gte: monthStart } }),
  ])
  const quota = Math.max(2, Math.floor(monthLeads * 0.2))
  const auto = monthRefunds < quota
  const now = new Date()
  const claimed = await db.collection('matches').findOneAndUpdate(
    { _id: match._id, status: 'sent' },
    { $set: { status: auto ? 'refunded' : 'disputed', disputeReason: reason, disputedAt: now } },
  )
  if (!claimed) throw new ClientError(400, 'not_disputable')
  if (auto) await refundContact(db, partner._id, match, reason)
  return respond(200, { ok: true, refunded: auto })
}

/** POST /pros/checkout { pack } — Stripe Checkout to top up the wallet. */
async function checkout(db, input, headers) {
  const partner = await requirePro(db, headers)
  const pack = input.pack === TEST_PACK.id && partner.testPack === true ? TEST_PACK : PACKS[input.pack]
  if (!pack) throw new ClientError(400, 'invalid_choice')
  if (!process.env.STRIPE_SECRET_KEY) throw new ClientError(503, 'payments_unavailable')
  const Stripe = require('stripe')
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
  const names = { fr: 'Recharge YouSeed', nl: 'YouSeed-saldo', en: 'YouSeed top-up' }
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    locale: partner.locale,
    customer_email: partner.email,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: 'eur',
          unit_amount: pack.payCents,
          tax_behavior: 'exclusive',
          product_data: { name: `${names[partner.locale]} — ${input.pack} (${pack.creditCents / 100} € de contacts)` },
        },
      },
    ],
    automatic_tax: { enabled: process.env.STRIPE_AUTOMATIC_TAX === 'true' },
    tax_id_collection: { enabled: true },
    invoice_creation: { enabled: true, invoice_data: { custom_fields: [{ name: 'TVA client', value: partner.vat }] } },
    metadata: { app: 'youseed', partnerId: String(partner._id), pack: input.pack, creditCents: String(pack.creditCents) },
    success_url: siteUrl('/espace-pro?paid=1'),
    cancel_url: siteUrl('/espace-pro'),
  })
  return respond(200, { ok: true, url: session.url })
}

// ── Admin ───────────────────────────────────────────────────────────────────

async function adminList(db) {
  const partners = await db.collection('partners').find({}).sort({ createdAt: -1 }).limit(500).toArray()
  return respond(200, { ok: true, partners: partners.map(partnerShape) })
}

/**
 * POST /admin/partners/update { id, status?, creditCents?, freeLeads?, vatOk?, testPack? }
 * `vatOk: true` — Youssef has checked the company number himself (a certificate,
 * the national register): the pro receives requests even though VIES does not know it.
 */
async function adminUpdate(db, input) {
  if (typeof input.id !== 'string' || !ObjectId.isValid(input.id)) throw new ClientError(400, 'invalid_id')
  const _id = new ObjectId(input.id)
  const set = { updatedAt: new Date() }
  const inc = {}
  if (['active', 'banned', 'pending'].includes(input.status)) set.status = input.status
  if (input.vatOk === true) set.vatCheck = { state: 'manual', at: new Date() }
  if (typeof input.testPack === 'boolean') set.testPack = input.testPack
  const credit = Number(input.creditCents)
  if (Number.isInteger(credit) && credit !== 0 && Math.abs(credit) <= 1_000_000) inc.balanceCents = credit
  const free = Number(input.freeLeads)
  if (Number.isInteger(free) && free !== 0 && Math.abs(free) <= 50) inc.freeLeads = free
  await db.collection('partners').updateOne({ _id }, Object.keys(inc).length ? { $set: set, $inc: inc } : { $set: set })
  if (Object.keys(inc).length) {
    await db.collection('ledger').insertOne({ partnerId: _id, kind: 'adjustment', deltaCents: inc.balanceCents || 0, freeLeads: inc.freeLeads || 0, at: new Date() })
  }
  return respond(200, { ok: true })
}

module.exports = { coverage, signup, recheckVat, invite, activateRef, profile, login, session, logout, me, settings, market, take, dispute, checkout, adminList, adminUpdate, partnerShape, requirePro, companyDomain, createLinkToken, WELCOME_LINK_TTL_MS }
