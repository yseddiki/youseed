const { ObjectId } = require('mongodb')
const { SECTORS, REGIONS, COUNTRIES, DEFAULT_COUNTRY, PROSPECTING, PROSPECTING_COUNTRIES, CLIENT_SEGMENTS, CLIENTS_AFTER_PROS_CONTACTED, countryOf, REMATCH_WINDOW_DAYS } = require('./catalog')
const { ClientError, respond, str, clip, email, oneOf, randomToken, domainOf, companyDomain, startOfToday, throttle, clientIp } = require('./shared')
const mail = require('./mail')

/**
 * B2B prospection rules (Belgium):
 * - only generic company addresses (info@, contact@…) — writing to a named
 *   person’s address needs their prior consent;
 * - sender identity + one-click unsubscribe in every e-mail;
 * - suppression list checked before every send, forever;
 * - one first e-mail + one follow-up, never more;
 * - daily cap to protect the sending domain’s reputation.
 */
// A role address, never a person's: the same words in the languages of the countries open to prospecting
// (docs/agents/prospection-europe.md lists them for the agent). Adding a word here is only right when it
// names a desk or a function — never a first name, a surname or a place.
const GENERIC_WORDS = [
  // French, Dutch, English
  'infos?', 'contacts?', 'hello', 'hallo', 'bonjour', 'office', 'admin', 'administratie', 'administration', 'sales', 'vente', 'verkoop',
  'team', 'mail', 'service', 'support', 'devis', 'offerte', 'offre', 'commercial', 'accueil', 'onthaal', 'welkom', 'secretariat',
  'secretariaat', 'direction', 'planning', 'projets?', 'projecten', 'installation', 'installatie', 'enquir(y|ies)', 'inquir(y|ies)', 'reception',
  // Property management: the desk that receives quote requests for buildings
  'syndic', 'syndicat', 'gerance', 'gestion', 'copropriete', 'beheer', 'vme', 'rentals?',
  // German (Luxembourg)
  'kontakt', 'buero', 'verkauf', 'vertrieb', 'anfragen?', 'kundenservice', 'kundendienst', 'zentrale', 'verwaltung', 'sekretariat', 'empfang', 'angebot',
  // Swedish, Finnish
  'kontor', 'forsaljning', 'kundtjanst', 'kundservice', 'offert', 'post', 'myynti', 'asiakaspalvelu', 'toimisto', 'posti', 'tarjous', 'tilaukset',
  // Estonian
  'muuk', 'myyk', 'klienditugi', 'pakkumine', 'tellimus', 'tellimused', 'kontor',
  // Latvian, Lithuanian
  'birojs', 'pardosana', 'biuras', 'pardavimai', 'uzsakymai',
  // Hungarian
  'iroda', 'ertekesites', 'ugyfelszolgalat', 'titkarsag', 'ajanlat', 'kapcsolat',
  // Slovenian, Croatian, Slovak
  'pisarna', 'prodaja', 'tajnistvo', 'narocila', 'podpora', 'ured', 'uprava', 'podrska', 'obchod', 'kancelaria', 'objednavky', 'predaj',
  // Norwegian; American and British English
  'salg', 'firmapost', 'resepsjon', 'tilbud', 'bestilling', 'quotes?', 'estimates?', 'bids?', 'frontdesk', 'enquiries',
]
const GENERIC_LOCAL = new RegExp(`^(${GENERIC_WORDS.join('|')})([._-][a-z0-9-]+)?$`, 'i')
/** The one follow-up leaves this many days after the first e-mail (Youssef, 21 December 2026: was 5). */
const FOLLOW_UP_DAYS = 10

function isGeneric(address) {
  return GENERIC_LOCAL.test(address.split('@')[0])
}

// Youssef's rule (6 December 2026): nobody linked to CBRE is ever written to — the group, its brands and its
// subsidiaries — whatever the address. Checked at ingest and again before every send. Never remove a name.
const EXCLUDED_ORGS = /cbre|turner\s*(&|and|-)?\s*townsend|trammell\s*crow|telford\s*homes|j\s*&\s*j\s*worldwide|global\s*workplace\s*solutions/i

function isExcludedOrg(item) {
  return [item.company, item.email, item.domain, item.website, item.source].some(v => EXCLUDED_ORGS.test(String(v || '')))
}

async function isSuppressed(db, address) {
  const found = await db.collection('suppressions').findOne({ $or: [{ email: address }, { domain: domainOf(address), wholeDomain: true }] })
  return Boolean(found)
}

/**
 * POST /admin/prospects/ingest — the prospection agent adds companies it found
 * on the web. Body: { company, email, website?, phone?, sector, region, city?, source? }
 * or { items: [...] } (up to 100). Answers per item: added | duplicate | rejected:<why>.
 * Without an e-mail but with a phone and a website: added_call_only (call sheet only, never written to).
 * `via` (optional): the list or directory where the name was found, for GET /admin/prospects/sources.
 */
async function ingest(db, input) {
  const items = Array.isArray(input.items) ? input.items.slice(0, 100) : [input]
  const results = []
  for (const item of items) {
    try {
      results.push(await ingestOne(db, item))
    } catch (err) {
      results.push({ email: item && item.email, company: item && item.company, result: `rejected:${err.code || 'error'}` })
    }
  }
  return respond(200, { ok: true, results })
}

/** Pros of that trade reachable from that region: written to at least once, or already active. */
async function prosReached(db, sector, region) {
  const country = countryOf(region)
  const remote = Boolean(SECTORS[sector] && SECTORS[sector].remote)
  const where = remote ? { country } : { region }
  const [contacted, active] = await Promise.all([
    db.collection('prospects').countDocuments({ sector, ...where, audience: { $ne: 'client' }, step: { $gte: 1 } }),
    db.collection('partners').countDocuments({ status: 'active', paused: { $ne: true }, sectors: sector, ...(remote ? { country } : { regions: region }) }),
  ])
  return { contacted, active }
}

async function clientsOpen(db, sector, region) {
  const { contacted, active } = await prosReached(db, sector, region)
  return active > 0 || contacted >= CLIENTS_AFTER_PROS_CONTACTED
}

/** Where the agent found the company's name (a list, a directory): its host only, for the yield by source. */
function viaOf(url) {
  const m = String(url || '').trim().match(/^(?:https?:\/\/)?(?:www\.)?([^/\s?#]+)/i)
  return m ? m[1].toLowerCase().slice(0, 100) : ''
}

/**
 * GET /admin/prospects/sources?days=7 — the yield of each source of names (`via`), so that the next pass starts
 * with the lists that gave the most: companies added with a generic address, call-only ones, and answers.
 */
async function sources(db, input) {
  const days = Math.min(90, Math.max(1, Number.parseInt(input.days, 10) || 7))
  const since = new Date(Date.now() - days * 24 * 3600 * 1000)
  const group = (extra) => [{ $match: { createdAt: { $gte: since }, audience: { $ne: 'client' } } }, { $group: { _id: { $ifNull: ['$via', ''] }, n: { $sum: 1 }, ...extra } }]
  const [mails, calls] = await Promise.all([
    db.collection('prospects').aggregate(group({ replied: { $sum: { $cond: [{ $in: ['$status', ['replied', 'converted']] }, 1, 0] } } })).toArray(),
    db.collection('callees').aggregate(group({})).toArray(),
  ])
  const rows = new Map()
  const row = (via) => rows.get(via) || rows.set(via, { via: via || 'inconnue', added: 0, callOnly: 0, replied: 0 }).get(via)
  for (const m of mails) Object.assign(row(m._id), { added: m.n, replied: m.replied })
  for (const c of calls) row(c._id).callOnly = c.n
  return respond(200, { ok: true, days, sources: [...rows.values()].sort((a, b) => b.added - a.added || b.callOnly - a.callOnly) })
}

// Premium-rate lines (Belgium 090x, France 08 9x): the mark of a lead reseller, never of a trade's own switchboard.
const PREMIUM_PHONE = /^(\+|00)?(32)?\s*\(?0?\)?\s*90\d|^(\+|00)?33\s*\(?0?\)?\s*8\s*9|^08\s*9/

/**
 * A company whose own site shows a public phone number but no generic address (Youssef, 7 December 2026): it is
 * never written to — no e-mail address is stored — and only goes on the morning call sheet (`callsheet.js`).
 * Same filters as an e-mail prospect: open country, legal form, CBRE, opposition list, already a pro.
 */
async function ingestCallOnly(db, item) {
  const phone = clip(item.phone, 40)
  const domain = companyDomain('', item.website)
  const who = { company: item.company, phone }
  if (!domain || !/\./.test(domain)) return { ...who, result: 'rejected:website_required' }
  if (PREMIUM_PHONE.test(phone.replace(/[\s./-]/g, ''))) return { ...who, result: 'rejected:premium_number' }
  if (isExcludedOrg({ ...item, domain })) return { ...who, result: 'rejected:excluded_org' }
  const sector = oneOf(item.sector, Object.keys(SECTORS))
  const region = oneOf(item.region, Object.keys(REGIONS))
  const rule = PROSPECTING[countryOf(region)]
  if (!rule) return { ...who, result: 'rejected:country_closed_to_prospecting' }
  if (rule.legalForm && !rule.legalForm.test(String(item.company || ''))) return { ...who, result: 'rejected:legal_form_missing' }
  if (await db.collection('suppressions').findOne({ domain, wholeDomain: true })) return { ...who, result: 'rejected:suppressed' }
  if (await db.collection('partners').findOne({ domain })) return { ...who, result: 'rejected:already_partner' }
  // Already an e-mail prospect: the number completes it, as for an e-mail ingest.
  const known = await db.collection('prospects').updateOne({ domain, $or: [{ phone: { $exists: false } }, { phone: '' }, { phone: null }] }, { $set: { phone } })
  if (known.matchedCount || (await db.collection('prospects').findOne({ domain }, { projection: { _id: 1 } }))) return { ...who, result: 'duplicate' }
  const res = await db.collection('callees').updateOne(
    { domain },
    {
      $setOnInsert: {
        company: str(item.company, 160, { required: true }),
        domain,
        website: clip(item.website, 200),
        phone,
        city: clip(item.city, 80),
        sector,
        region,
        country: countryOf(region),
        source: clip(item.source, 200) || 'agent',
        via: viaOf(item.via),
        createdAt: new Date(),
      },
    },
    { upsert: true },
  )
  return { ...who, result: res.upsertedCount ? 'added_call_only' : 'duplicate' }
}

/**
 * A garden prospect whose name, domain or site says « electrician » (8 December 2026: an agent filed ~66 electricians
 * who put up Christmas lights under `jardin`). Their first e-mail would speak of gardens: the trade is corrected
 * when they are added and again just before any e-mail leaves, so the fix needs no admin step.
 */
const ELECTRIC_HINT = /(elektr|electr|élec|illumin|licht|lumi|light)/i
const GARDEN_HINT = /(tuin|jardin|garden|groen|paysag|hovenier|boomkwek|pepini|pépini|sapin|kerstbo|plant)/i
function correctedSector(p) {
  if (p.sector !== 'jardin') return p.sector
  const text = [p.company, p.domain, p.website, p.email].filter(Boolean).join(' ')
  return ELECTRIC_HINT.test(text) && !GARDEN_HINT.test(text) ? 'electricite' : p.sector
}

async function ingestOne(db, item) {
  if (!String((item && item.email) || '').trim() && clip(item && item.phone, 40)) return ingestCallOnly(db, item)
  const address = email(item.email)
  if (!isGeneric(address)) throw new ClientError(400, 'not_generic_address')
  if (isExcludedOrg({ ...item, email: address })) return { email: address, result: 'rejected:excluded_org' }
  const domain = domainOf(address)
  const sector = correctedSector({ sector: oneOf(item.sector, Object.keys(SECTORS)), company: item.company, domain, website: item.website, email: address })
  const region = oneOf(item.region, Object.keys(REGIONS))
  // The site is open in every EU country; unsolicited e-mail only leaves where the local rules were checked.
  const rule = PROSPECTING[countryOf(region)]
  if (!rule) return { email: address, result: 'rejected:country_closed_to_prospecting' }
  // Sole traders are natural persons there: only a company whose name shows its legal form is written to.
  if (rule.legalForm && !rule.legalForm.test(String(item.company || ''))) return { email: address, result: 'rejected:legal_form_missing' }
  // 'pro' = a business we recruit as a supplier; 'client' = a syndic or company we invite to post requests.
  const audience = item.audience === 'client' ? 'client' : 'pro'
  const segment = audience === 'client' ? oneOf(item.segment, CLIENT_SEGMENTS) : ''
  // Clients after pros: we only invite an organisation where pros of that trade have been written to (or one is
  // active) — its request is then the reason those pros join. Remote work counts the whole country.
  if (audience === 'client' && !(await clientsOpen(db, sector, region))) return { email: address, result: 'rejected:no_pro_contacted_yet' }
  if (await isSuppressed(db, address)) return { email: address, result: 'rejected:suppressed' }
  if (await db.collection('partners').findOne({ $or: [{ email: address }, { domain }] })) return { email: address, result: 'rejected:already_partner' }

  const now = new Date()
  const res = await db.collection('prospects').updateOne(
    { domain },
    {
      $setOnInsert: {
        company: str(item.company, 160, { required: true }),
        email: address,
        domain,
        website: clip(item.website, 200),
        // The company's public switchboard, as published on its own site: Youssef calls it when a request waits.
        phone: clip(item.phone, 40),
        city: clip(item.city, 80),
        sector,
        region,
        country: countryOf(region),
        audience,
        segment,
        locale: REGIONS[region].lang,
        source: clip(item.source, 200) || 'agent',
        via: viaOf(item.via),
        status: 'queued',
        step: 0,
        nextSendAt: now,
        lastSentAt: null,
        unsubToken: randomToken(),
        createdAt: now,
      },
    },
    { upsert: true },
  )
  // A number found later for a company already in the base: kept, never overwritten.
  if (!res.upsertedCount && clip(item.phone, 40)) {
    await db.collection('prospects').updateOne({ domain, $or: [{ phone: { $exists: false } }, { phone: '' }, { phone: null }] }, { $set: { phone: clip(item.phone, 40) } })
  }
  return { email: address, result: res.upsertedCount ? 'added' : 'duplicate' }
}

/**
 * How many prospecting e-mails may leave today: what is left of the month's SendGrid budget (EMAIL_MONTHLY_BUDGET,
 * 42 500 = 85 % of the 50 000 plan) spread over the days left, today included, weekends too (Youssef, 21 December
 * 2026 evening: « use it, we have 50k mails », after a few hours at 200 a day). Every e-mail of the site counts
 * (journal `emails`), twice when Youssef gets a copy, because SendGrid counts each recipient. PROSPECT_DAILY_CAP,
 * when set, stays a hard ceiling.
 */
const MONTHLY_BUDGET_DEFAULT = 42500
/**
 * Who is written to first (Youssef, 22 December 2026): the trades clients look for and where pros are missing, in
 * Brussels, then in the rest of Belgium. Pros only. It changes the order inside the day's cap, never the cap; what is
 * left of the day goes to everyone else, country by country.
 */
const PRIORITY_TRADES = [['plomberie', 'chauffagiste'], ['electricite', 'demenagement']]
const BELGIAN_REGIONS = Object.keys(REGIONS).filter((r) => REGIONS[r].country === 'be')
const PRIORITY_CELLS = [['bruxelles'], BELGIAN_REGIONS.filter((r) => r !== 'bruxelles')].flatMap((regions) => PRIORITY_TRADES.map((sectors) => ({ sectors, regions })))
/** One call stops sending after this long, well inside the function's 30 s limit; the GitHub Action calls again. */
const RUN_BUDGET_MS = 20000
function daysLeftInMonth(now = new Date()) {
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1)
  return Math.max(1, Math.round((end - day) / (24 * 3600 * 1000)))
}
async function dailyCap(db) {
  const budget = Number(process.env.EMAIL_MONTHLY_BUDGET || MONTHLY_BUDGET_DEFAULT)
  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const [before, copy] = await Promise.all([
    db.collection('emails').countDocuments({ createdAt: { $gte: monthStart, $lt: startOfToday() }, status: { $ne: 'failed' } }),
    require('./mail').copyAddress(db).catch(() => ''),
  ])
  const perMail = copy ? 2 : 1
  const pace = Math.max(0, Math.floor((budget - before * perMail) / daysLeftInMonth(now) / perMail))
  const ceiling = Number(process.env.PROSPECT_DAILY_CAP)
  return ceiling > 0 ? Math.min(ceiling, pace) : pace
}

/** POST /admin/prospects/send-due — sends the e-mails that are due, within the daily cap. Called every morning by
 *  the GitHub Action, which calls again while the answer says `more` (each call stops after RUN_BUDGET_MS). */
async function sendDue(db) {
  const started = Date.now()
  const prospects = db.collection('prospects')
  const cap = await dailyCap(db)
  const sentToday = await prospects.countDocuments({ lastSentAt: { $gte: startOfToday() } })
  const budget = Math.max(0, cap - sentToday)
  if (!budget) return respond(200, { ok: true, sent: 0, more: false, skipped: 'daily_cap' })

  const dueNow = { status: { $in: ['queued', 'contacted'] }, nextSendAt: { $lte: new Date() } }
  const due = []
  for (const { sectors, regions } of PRIORITY_CELLS) {
    if (due.length >= budget) break
    due.push(...(await prospects.find({ ...dueNow, audience: { $ne: 'client' }, sector: { $in: sectors }, region: { $in: regions } }).sort({ nextSendAt: 1 }).limit(budget - due.length).toArray()))
  }
  const first = new Set(due.map((p) => String(p._id)))

  // The rest of the day's budget is shared between countries, and inside a country between pros and clients, one e-mail each
  // in turn (oldest first inside a turn): otherwise the longest queue takes every send and the others never start.
  const waiting = await prospects
    .find(dueNow)
    .sort({ nextSendAt: 1 })
    .limit(5000)
    .toArray()
  const queues = new Map()
  for (const p of waiting) {
    if (first.has(String(p._id))) continue
    const turn = `${p.country || countryOf(p.region) || DEFAULT_COUNTRY}|${p.audience === 'client' ? 'client' : 'pro'}`
    if (!queues.has(turn)) queues.set(turn, [])
    queues.get(turn).push(p)
  }
  while (due.length < budget && queues.size) {
    for (const [turn, queue] of queues) {
      if (due.length >= budget) break
      due.push(queue.shift())
      if (!queue.length) queues.delete(turn)
    }
  }

  const since = new Date(Date.now() - 30 * 24 * 3600 * 1000)
  const demandCache = new Map()
  /** Requests of the month in that sector and region, and how many of them still have no pro at all (a public
   *  tender is not « a client waiting for a quote »: its deadline may have passed). */
  async function demand(sector, region) {
    const key = `${sector}|${region}`
    if (!demandCache.has(key)) {
      const requests = db.collection('requests')
      const cell = { sector, region, spam: { $ne: true }, createdAt: { $gte: since } }
      demandCache.set(key, { month: await requests.countDocuments(cell), waiting: await requests.countDocuments({ ...cell, status: 'waiting', source: { $ne: 'tender' }, createdAt: { $gte: new Date(Date.now() - REMATCH_WINDOW_DAYS * 24 * 3600 * 1000) } }) })
    }
    return demandCache.get(key)
  }

  let sent = 0
  let sentFirst = 0
  let stopped = false
  const errors = []
  for (const p of due) {
    if (await isSuppressed(db, p.email)) {
      await prospects.updateOne({ _id: p._id }, { $set: { status: 'unsubscribed' } })
      continue
    }
    if (isExcludedOrg(p)) {
      await prospects.updateOne({ _id: p._id }, { $set: { status: 'unsubscribed', excluded: true } })
      continue
    }
    const fixed = correctedSector(p)
    if (fixed !== p.sector) {
      await prospects.updateOne({ _id: p._id }, { $set: { sector: fixed, sectorFixedFrom: p.sector } })
      p.sector = fixed
    }
    if (Date.now() - started > RUN_BUDGET_MS) {
      stopped = true
      break
    }
    // Claim first, then send: a run cut short never leaves an e-mail sent but not recorded (it would leave again).
    const now = new Date()
    const claimed = await prospects.findOneAndUpdate(
      { _id: p._id, step: p.step, status: p.status },
      p.step === 0
        ? { $set: { status: 'contacted', step: 1, lastSentAt: now, nextSendAt: new Date(now.getTime() + FOLLOW_UP_DAYS * 24 * 3600 * 1000) } }
        : { $set: { status: 'done', step: 2, lastSentAt: now, nextSendAt: null } },
    )
    if (!claimed) continue
    try {
      if (p.audience === 'client') await mail.clientOutreach(p, { step: p.step })
      else {
        const found = await demand(p.sector, p.region)
        await mail.prospectOutreach(p, { step: p.step, demand: found.month, waiting: found.waiting })
      }
      sent += 1
      if (first.has(String(p._id))) sentFirst += 1
    } catch (err) {
      console.error('prospect e-mail failed', p.email, err && err.message)
      errors.push(p.email)
      await prospects.updateOne({ _id: p._id }, { $set: { status: 'error', lastError: String((err && err.message) || err).slice(0, 300) } })
    }
  }
  return respond(200, { ok: true, sent, priority: sentFirst, errors: errors.length, more: stopped })
}

/** POST /unsubscribe { t } — public, one click, never fails visibly. */
async function unsubscribe(db, input) {
  const token = str(input.t, 100)
  const prospect = token ? await db.collection('prospects').findOne({ unsubToken: token }) : null
  if (prospect) {
    await db.collection('suppressions').updateOne(
      { email: prospect.email },
      { $setOnInsert: { email: prospect.email, domain: prospect.domain, wholeDomain: true, reason: 'unsubscribe', at: new Date() } },
      { upsert: true },
    )
    await db.collection('prospects').updateOne({ _id: prospect._id }, { $set: { status: 'unsubscribed', nextSendAt: null } })
  }
  return respond(200, { ok: true })
}

/** SendGrid posts a JSON array; depending on the runtime it arrives raw or spread on the event. */
function readEvents(input) {
  for (const raw of [input.__ow_body, input.http && input.http.body]) {
    if (typeof raw !== 'string' || !raw) continue
    for (const text of [raw, Buffer.from(raw, 'base64').toString('utf8')]) {
      try {
        const parsed = JSON.parse(text)
        if (Array.isArray(parsed)) return parsed
      } catch {
        // try the next encoding
      }
    }
  }
  if (Array.isArray(input.events)) return input.events
  return Object.values(input).filter((v) => v && typeof v === 'object' && typeof v.event === 'string')
}

/** Delivery status of a journal row (CRM): `emailId` is the custom argument set by mail.send. */
const DELIVERY = { delivered: 'delivered', bounce: 'bounced', dropped: 'bounced', spamreport: 'spam' }

async function trackDelivery(db, e) {
  if (typeof e.emailId !== 'string' || !ObjectId.isValid(e.emailId)) return
  const _id = new ObjectId(e.emailId)
  if (e.event === 'open') await db.collection('emails').updateOne({ _id, openedAt: null }, { $set: { openedAt: new Date() } })
  // A late « delivered » never hides a bounce or a spam report.
  else if (e.event === 'delivered') await db.collection('emails').updateOne({ _id, status: 'sent' }, { $set: { status: 'delivered' } })
  else if (DELIVERY[e.event]) await db.collection('emails').updateOne({ _id }, { $set: { status: DELIVERY[e.event] } })
}

/**
 * POST /sendgrid/events?token=… — SendGrid Event Webhook. Hard bounces, drops,
 * spam reports and unsubscribes are suppressed for good (keeps bounces < 2 %).
 */
async function sendgridEvents(db, input) {
  const expected = process.env.SENDGRID_EVENTS_TOKEN
  if (!expected || input.token !== expected) throw new ClientError(401, 'unauthorized')
  const events = readEvents(input)
  // The blind copy sent to Youssef shares the journal row of the real e-mail:
  // its own delivery, bounce or spam report says nothing about the recipient.
  const copy = await mail.copyAddress(db)
  let suppressed = 0
  for (const e of events.slice(0, 1000)) {
    if (copy && typeof e.email === 'string' && e.email.toLowerCase() === copy) continue
    await trackDelivery(db, e)
    if (!['bounce', 'dropped', 'spamreport', 'unsubscribe', 'group_unsubscribe'].includes(e.event) || typeof e.email !== 'string') continue
    const address = e.email.toLowerCase()
    await db.collection('suppressions').updateOne(
      { email: address },
      { $setOnInsert: { email: address, domain: domainOf(address), wholeDomain: e.event === 'spamreport', reason: e.event, at: new Date() } },
      { upsert: true },
    )
    await db.collection('prospects').updateMany({ email: address }, { $set: { status: e.event === 'bounce' || e.event === 'dropped' ? 'bounced' : 'unsubscribed', nextSendAt: null } })
    suppressed += 1
  }
  return respond(200, { ok: true, suppressed })
}

/** POST /admin/prospects/replied { email } — stops the sequence (agent saw a reply). */
async function markReplied(db, input) {
  const address = email(input.email)
  await db.collection('prospects').updateOne({ email: address }, { $set: { status: 'replied', nextSendAt: null, repliedAt: new Date() } })
  return respond(200, { ok: true })
}

/** POST /admin/suppressions { email, wholeDomain? } — manual opt-out (e.g. asked by reply). */
async function suppress(db, input) {
  const address = email(input.email)
  await db.collection('suppressions').updateOne(
    { email: address },
    { $setOnInsert: { email: address, domain: domainOf(address), wholeDomain: input.wholeDomain === true, reason: String(input.reason || 'manual').slice(0, 120), at: new Date() } },
    { upsert: true },
  )
  await db.collection('prospects').updateMany({ email: address }, { $set: { status: 'unsubscribed', nextSendAt: null } })
  // A contact kept only in the CRM shows « Perdu » too.
  await db.collection('crm_contacts').updateMany({ email: address }, { $set: { stage: 'lost', updatedAt: new Date() } })
  return respond(200, { ok: true })
}

async function list(db, input) {
  const filter = input.status ? { status: input.status } : {}
  if (input.audience === 'client') filter.audience = 'client'
  else if (input.audience === 'pro') filter.audience = { $ne: 'client' }
  const prospects = await db.collection('prospects').find(filter).sort({ createdAt: -1 }).limit(500).toArray()
  return respond(200, {
    ok: true,
    prospects: prospects.map((p) => ({
      id: String(p._id),
      company: p.company,
      email: p.email,
      website: p.website,
      city: p.city,
      sector: p.sector,
      region: p.region,
      audience: p.audience || 'pro',
      segment: p.segment || '',
      status: p.status,
      step: p.step,
      lastSentAt: p.lastSentAt,
      nextSendAt: p.nextSendAt,
      createdAt: p.createdAt,
    })),
  })
}

/**
 * GET /admin/insights — where to prospect next. For every sector × region:
 * demand of the last 30 days, requests still waiting for pros, active pros,
 * prospects in the pipe. `tenders30d` = the public tenders inside `requests30d` (not clients). `gap` ranks the cells the agent should work on first.
 */
/**
 * GET /admin/insights?country= — demand, supply and pipeline per sector and region.
 * Without a country: Belgium (what the Belgian agents work on). A country code
 * gives that country, `country=all` every country (the dashboard). `open` lists
 * the countries where prospecting e-mails may be sent.
 */
async function insights(db, input = {}) {
  const wanted = input.country === 'all' ? Object.keys(COUNTRIES) : COUNTRIES[input.country] ? [input.country] : [DEFAULT_COUNTRY]
  const since = new Date(Date.now() - 30 * 24 * 3600 * 1000)
  const [demand, tenders, waiting, partners, pipe, contacted] = await Promise.all([
    db.collection('requests').aggregate([{ $match: { createdAt: { $gte: since }, spam: { $ne: true } } }, { $group: { _id: { s: '$sector', r: '$region' }, n: { $sum: 1 } } }]).toArray(),
    db.collection('requests').aggregate([{ $match: { createdAt: { $gte: since }, spam: { $ne: true }, source: 'tender' } }, { $group: { _id: { s: '$sector', r: '$region' }, n: { $sum: 1 } } }]).toArray(),
    db.collection('requests').aggregate([{ $match: { status: { $in: ['waiting', 'partial'] }, spam: { $ne: true }, createdAt: { $gte: since } } }, { $group: { _id: { s: '$sector', r: '$region' }, n: { $sum: 1 } } }]).toArray(),
    db.collection('partners').aggregate([{ $match: { status: 'active', paused: { $ne: true } } }, { $unwind: '$sectors' }, { $unwind: '$regions' }, { $group: { _id: { s: '$sectors', r: '$regions' }, n: { $sum: 1 } } }]).toArray(),
    db.collection('prospects').aggregate([{ $match: { status: { $in: ['queued', 'contacted'] }, audience: { $ne: 'client' } } }, { $group: { _id: { s: '$sector', r: '$region' }, n: { $sum: 1 } } }]).toArray(),    db.collection('prospects').aggregate([{ $match: { step: { $gte: 1 }, audience: { $ne: 'client' } } }, { $group: { _id: { s: '$sector', r: '$region' }, n: { $sum: 1 } } }]).toArray(),
  ])
  const get = (rows, s, r) => (rows.find((x) => x._id.s === s && x._id.r === r) || { n: 0 }).n
  // « Plantes express » still looking for a pro: the agents prospect near these clients first.
  const expressRows = await db.collection('requests').aggregate([{ $match: { express: true, dealMatchId: null, status: { $in: ['waiting', 'partial', 'matched'] }, spam: { $ne: true }, createdAt: { $gte: new Date(Date.now() - 14 * 24 * 3600 * 1000) } } }, { $group: { _id: { s: '$sector', r: '$region' }, n: { $sum: 1 }, postalCodes: { $addToSet: '$postalCode' } } }]).toArray()
  const cells = []
  for (const s of Object.keys(SECTORS)) {
    for (const r of Object.keys(REGIONS).filter((slug) => wanted.includes(REGIONS[slug].country))) {
      const cell = { sector: s, region: r, requests30d: get(demand, s, r), tenders30d: get(tenders, s, r), waiting: get(waiting, s, r), activePartners: get(partners, s, r), prospectsInPipe: get(pipe, s, r) }
      // Supply gap: at least 5 active pros per cell; waiting requests weigh most.
      const expressRow = expressRows.find((x) => x._id.s === s && x._id.r === r)
      cell.express = expressRow ? expressRow.n : 0
      if (expressRow) cell.expressPostalCodes = expressRow.postalCodes.filter(Boolean).slice(0, 10)
      cell.gap = cell.express * 20 + cell.waiting * 5 + cell.requests30d * 2 + Math.max(0, 5 - cell.activePartners) * 3 - cell.prospectsInPipe
      // Demand gap: pros are ready but few requests come in — prospect clients there.
      cell.demandGap = cell.activePartners * 3 - cell.requests30d * 2
      // Clients after pros: the client agent only works the cells where `clientsOpen` is true.
      cell.prosContacted = get(contacted, s, r)
      cell.clientsOpen = cell.activePartners > 0 || cell.prosContacted >= CLIENTS_AFTER_PROS_CONTACTED
      cells.push(cell)
    }
  }
  for (const s of Object.keys(SECTORS).filter((slug) => SECTORS[slug].remote)) {
    for (const country of wanted) {
      const mine = cells.filter((c) => c.sector === s && REGIONS[c.region].country === country)
      const open = mine.some((c) => c.activePartners > 0) || mine.reduce((n, c) => n + c.prosContacted, 0) >= CLIENTS_AFTER_PROS_CONTACTED
      for (const c of mine) c.clientsOpen = open
    }
  }
  cells.sort((a, b) => b.gap - a.gap)
  return respond(200, { ok: true, cells, open: PROSPECTING_COUNTRIES })
}

/**
 * GET /pros/prefill?ref=… — the signup form opened from a prospecting e-mail.
 * `ref` is the start of the prospect’s unsubscribe token, as the signup link
 * carries it. The answer only repeats what the company publishes on its own
 * site, so the pro checks it instead of typing it.
 */
async function prefill(db, input, headers) {
  await throttle(db, `prefill:${clientIp(headers)}`, 30)
  const ref = str(input.ref, 20)
  if (!/^[A-Za-z0-9_-]{12}$/.test(ref)) return respond(200, { ok: true, prefill: null })
  const prospect = await db.collection('prospects').findOne({ unsubToken: { $regex: `^${ref}` }, audience: { $ne: 'client' } })
  if (!prospect || prospect.status === 'unsubscribed') return respond(200, { ok: true, prefill: null })
  return respond(200, {
    ok: true,
    prefill: {
      company: prospect.company,
      email: prospect.email,
      city: prospect.city || '',
      site: prospect.website || '',
      sector: prospect.sector,
      region: prospect.region,
    },
  })
}

module.exports = { correctedSector, ingest, sources, sendDue, dailyCap, daysLeftInMonth, unsubscribe, prefill, sendgridEvents, markReplied, suppress, list, insights, isGeneric, isSuppressed, isExcludedOrg }
