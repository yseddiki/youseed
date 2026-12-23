const { SECTORS, REGIONS, REMATCH_WINDOW_DAYS, DEFAULT_COUNTRY, countryOf, leadPrice } = require('./catalog')
const { ObjectId } = require('mongodb')
const { respond, ClientError, maskContacts, siteUrl } = require('./shared')
const mail = require('./mail')
const { isExcludedOrg } = require('./prospects')

/**
 * The morning call sheet (Youssef, 7 December 2026): no automatic calls for now, he phones the pros himself.
 * Once a day, one « URGENT » e-mail to him alone: every request still waiting for a pro, grouped by trade and zone
 * (the zones with the most waiting first), the ten companies to call first, 10 to 20 replacements in case some are
 * already registered or do not answer, and what to say, in French or Dutch after the zone.
 *
 * - Registered pros of the trade and zone come first (they only have to take the request in their list).
 * - Then companies from the prospection base: never one that opted out, bounced, is already a pro, is on the
 *   suppression list or is linked to CBRE. A public switchboard number found by the agent comes first; without one,
 *   the website, where the number is.
 * - Only what a company signing up today would really find in its pro area (22 December 2026): no tender past its
 *   deadline, no request older than the pros' list keeps them, the same tender once, and no unreadable number.
 * - The client is never named and their details are never in it: the description goes through maskContacts.
 */
const FIRST = 10
const SPARE = 20
const PER_ZONE = 12
/** The e-mail never leaves before this hour in Brussels, whichever run of the day asks for it first. */
const FROM_HOUR = 5
const DAY_MS = 24 * 3600 * 1000

/** The calendar day in Brussels, `2026-12-22`. */
const brusselsDay = (at = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Brussels', year: 'numeric', month: '2-digit', day: '2-digit' }).format(at)
const brusselsHour = (at = new Date()) => Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Brussels', hour: '2-digit', hourCycle: 'h23' }).format(at))

/**
 * A number Youssef can dial, or '' when what the source gave cannot be one (too many or too few digits). Belgian
 * numbers are written the same way whatever the source typed (« 0472/9 7 39 87 » → « 0472 97 39 87 »); the others
 * are left as typed when their length is possible.
 */
function dialable(raw, country) {
  const typed = String(raw || '').trim()
  let digits = typed.replace(/\(0\)/g, '').replace(/\D/g, '')
  const international = /^\s*\(?\+|^\s*00/.test(typed)
  if (international) digits = digits.replace(/^00/, '')
  const belgian = international ? digits.startsWith('32') : country === 'be'
  if (!belgian) return digits.length >= (international ? 8 : 6) && digits.length <= 15 ? typed : ''
  const n = international ? `0${digits.slice(2).replace(/^0/, '')}` : digits
  if (/^04[5-9]\d{7}$/.test(n)) return n.replace(/^(\d{4})(\d\d)(\d\d)(\d\d)$/, '$1 $2 $3 $4')
  if (/^0800\d{5}$/.test(n)) return n.replace(/^(\d{4})(\d\d)(\d{3})$/, '$1 $2 $3')
  if (/^0[2349]\d{7}$/.test(n)) return n.replace(/^(\d\d)(\d{3})(\d\d)(\d\d)$/, '$1 $2 $3 $4')
  if (/^0[1-9]\d{7}$/.test(n)) return n.replace(/^(\d{3})(\d\d)(\d\d)(\d\d)$/, '$1 $2 $3 $4')
  return ''
}

/** The number in the form wa.me wants, for a mobile only (Belgium, France, Luxembourg): a landline rarely has WhatsApp. */
function whatsappNumber(phone, country) {
  const typed = String(phone || '').trim()
  const digits = typed.replace(/\(0\)/g, '').replace(/\D/g, '')
  const prefix = { be: '32', fr: '33', lu: '352' }[country]
  const full = /^\+/.test(typed) ? digits : digits.startsWith('00') ? digits.slice(2) : digits.startsWith('0') && prefix ? prefix + digits.slice(1) : country === 'lu' ? prefix + digits : ''
  return /^(324[5-9]\d{7}|33[67]\d{8}|3526\d{8})$/.test(full) ? full : ''
}

/**
 * The WhatsApp message of one company, already written, in the zone's language (Youssef, 22 December 2026: he would
 * rather write than call). Nothing leaves by itself: the button opens WhatsApp and he presses send. A tender is called
 * a tender, never a client; a private client is never described beyond the trade and the zone.
 */
function whatsappText({ kind, zone }) {
  const nl = zone.lang === 'nl'
  const trade = tradeName(zone.sector, zone.lang)
  const where = zoneName(zone.region, zone.lang)
  // The oldest one still open is the first a new pro is given.
  const r = zone.requests[0]
  const day = /^\d{4}-\d{2}-\d{2}/.test(r.deadline) ? new Date(`${r.deadline.slice(0, 10)}T12:00:00Z`).toLocaleDateString(nl ? 'nl-BE' : 'fr-BE', { day: 'numeric', month: 'long' }) : ''
  const what = `« ${r.title} »${r.buyer ? `, ${r.buyer}` : ''}`
  const site = kind === 'pro' ? siteUrl('/espace-pro') : siteUrl(nl ? '/nl/pros' : '/pros')
  if (nl) {
    return [
      'Goedendag, ik ben Youssef van YouSeed.',
      zone.tender
        ? `Er staat een overheidsopdracht open voor ${trade} in uw regio (${where}): ${what}.${day ? ` Indienen kan tot ${day}.` : ''}`
        : `Een klant zoekt een vakman voor ${trade} in uw regio (${where}).`,
      kind === 'pro' ? `U vindt ze in uw pro-ruimte: ${site}` : `Interesse? Inschrijven is gratis, zonder abonnement, en uw eerste twee aanvragen zijn gratis: ${site}`,
      zone.tender ? 'In uw pro-ruimte staat de link naar het officiële dossier. U dient uw offerte zelf in bij de overheid.' : 'In uw pro-ruimte leest u de aanvraag en stuurt u uw prijs.',
      'Geen interesse? Laat het me weten, dan stuur ik u niets meer.',
    ].join('\n\n')
  }
  return [
    'Bonjour, je suis Youssef, de YouSeed.',
    zone.tender
      ? `Un marché public en ${trade} est ouvert dans votre région (${where}) : ${what}.${day ? ` Les offres se déposent jusqu’au ${day}.` : ''}`
      : `Un client cherche un pro en ${trade} dans votre région (${where}).`,
    kind === 'pro' ? `À voir dans votre espace pro : ${site}` : `Intéressé ? L’inscription est gratuite, sans abonnement, et vos deux premières demandes sont offertes : ${site}`,
    zone.tender ? 'Le lien vers le dossier officiel est dans votre espace pro. Vous déposez vous-même votre offre auprès de l’acheteur public.' : 'Vous lisez la demande et envoyez votre prix depuis votre espace pro.',
    'Pas intéressé ? Dites-le-moi et je ne vous écrirai plus.',
  ].join('\n\n')
}
const whatsappLink = (c) => `https://wa.me/${c.whatsapp}?text=${encodeURIComponent(whatsappText(c)).replace(/[()']/g, (x) => `%${x.charCodeAt(0).toString(16)}`)}`

/** The day a tender closes, when the notice gives it as a date (« 2027-01-25 (aanvraag tot deelneming) »); '' otherwise. */
const closingDay = (r) => (/^\d{4}-\d{2}-\d{2}/.exec(String(r.deadline || '').trim()) || [''])[0]

const words = (text) =>
  String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z]+/)
    .filter((w) => w.length >= 4)
const alike = (a, b) => a.includes(b) || b.includes(a) || a.slice(0, 4) === b.slice(0, 4)

/**
 * The same tender published or found twice under another address: same trade, zone, buyer and closing day, and
 * three quarters of the shorter title's words in the other. Two lots of one buyer (« woonwijken », « pleinen ») differ.
 */
function sameTender(a, b) {
  if (a.source !== 'tender' || b.source !== 'tender' || a.sector !== b.sector || a.region !== b.region) return false
  if (!closingDay(a) || closingDay(a) !== closingDay(b)) return false
  const buyers = [words(a.organisation), words(b.organisation)]
  if (!buyers[0].some((w) => buyers[1].includes(w))) return false
  const [short, long] = [a, b]
    .map((r) => [...new Set(words(r.title))].filter((w) => !buyers.flat().includes(w)))
    .sort((x, y) => x.length - y.length)
  if (!short.length) return false
  return short.filter((w) => long.some((v) => alike(w, v))).length >= short.length * 0.75
}

function zoneName(region, lang = 'fr') {
  return (REGIONS[region] && (REGIONS[region].name[lang] || REGIONS[region].name.fr)) || region
}
function tradeName(sector, lang = 'fr') {
  const s = SECTORS[sector]
  return (s && ((s.trade && (s.trade[lang] || s.trade.fr)) || s.name[lang] || s.name.fr)) || sector
}

/** What to say on the phone, in the zone's language: Dutch in Flanders and the Netherlands, French elsewhere. */
function script({ sector, region, registered, express, postalCodes, tender }) {
  const nl = REGIONS[region] && REGIONS[region].lang === 'nl'
  const lang = nl ? 'nl' : 'fr'
  const where = `${zoneName(region, lang)}${postalCodes.length ? ` (${postalCodes.join(', ')})` : ''}`
  const trade = tradeName(sector, lang)
  const pool = express ? (nl ? 'tien' : 'dix') : nl ? 'drie' : 'trois'
  // A public tender: the buyer is public, the notice too; what we bring is that it reaches the pro, with the next ones.
  if (tender) {
    if (nl) {
      return registered
        ? `« Goedendag, u spreekt met YouSeed. Er staat een overheidsopdracht voor ${trade} in ${where} in uw pro-ruimte op youseed.eu, met de link naar het officiële dossier. Kijk ze na voor de uiterste datum. »`
        : `« Goedendag, u spreekt met YouSeed. We sturen de overheidsopdrachten voor ${trade} door aan vakmensen in hun regio, en er staat er nu een open in ${where}. Schrijf u in op youseed.eu/pros: gratis, zonder abonnement, en uw eerste twee aanvragen zijn gratis. U krijgt dan deze opdracht met de link naar het officiële dossier, en de volgende in uw regio. We sturen ze naar maximaal drie vakmensen. »`
    }
    return registered
      ? `« Bonjour, ici YouSeed. Un marché public en ${trade} dans votre région, ${where}, vous attend dans votre espace pro sur youseed.eu, avec le lien vers le dossier officiel. Regardez-le avant la date limite. »`
      : `« Bonjour, ici YouSeed. Nous transmettons les marchés publics en ${trade} aux pros de leur région, et il y en a un ouvert en ce moment dans votre région, ${where}. Inscrivez-vous sur youseed.eu/pros : c’est gratuit, sans abonnement, et vos deux premières demandes sont offertes. Vous recevez alors ce marché avec le lien vers le dossier officiel, puis les suivants dans votre zone. Nous l’envoyons à trois pros au plus. »`
  }
  if (nl) {
    return registered
      ? `« Goedendag, u spreekt met YouSeed. Een klant zoekt een vakman voor ${trade} in ${where}. De aanvraag staat in uw pro-ruimte op youseed.eu en in de e-mail « nieuwe aanvraag » die we u stuurden. Neem ze, stel uw vragen aan de klant in het gesprek en stuur uw offerte via YouSeed. De klant vergelijkt tot ${pool} vakmensen. De gegevens van de klant verschijnen zodra hij uw offerte aanvaardt en de commissie betaald is. »`
      : `« Goedendag, u spreekt met YouSeed. We hebben een klant die een vakman zoekt voor ${trade} in ${where}. Schrijf u in op youseed.eu/pros: gratis, zonder abonnement, en uw eerste twee aanvragen zijn gratis. De aanvraag staat dan in uw pro-ruimte en u stuurt de klant uw prijs. De klant vergelijkt tot ${pool} vakmensen. » (Ses coordonnées, jamais au téléphone : elles ne s’affichent qu’après l’inscription, un devis accepté et la commission réglée.)`
  }
  return registered
    ? `« Bonjour, ici YouSeed. Un client cherche un pro en ${trade} dans votre région, ${where}. La demande vous attend dans votre espace pro sur youseed.eu et dans l’e-mail « nouvelle demande » qu’on vous a envoyé. Prenez-la, posez vos questions au client dans la conversation et envoyez votre devis sur YouSeed. Le client compare jusqu’à ${pool} pros. Ses coordonnées s’affichent quand il accepte votre devis et que la commission est réglée. »`
    : `« Bonjour, ici YouSeed. Nous avons un client qui cherche un pro en ${trade} dans votre région, ${where}. Inscrivez-vous sur youseed.eu/pros : c’est gratuit, sans abonnement, et vos deux premières demandes sont offertes. La demande vous attend alors dans votre espace pro et vous lui envoyez votre prix. Le client compare jusqu’à ${pool} pros. » Ses coordonnées, jamais au téléphone : elles ne s’affichent qu’après l’inscription, un devis accepté et la commission réglée.`
}

async function blocked(db, p) {
  if (isExcludedOrg(p)) return true
  // A company kept for the call sheet only has no e-mail address: matched on its domain alone.
  const byEmail = p.email ? [{ email: p.email }] : []
  if (await db.collection('suppressions').findOne({ $or: [...byEmail, { domain: p.domain, wholeDomain: true }] })) return true
  if (await db.collection('partners').findOne({ $or: [...byEmail, { domain: p.domain }] })) return true
  return false
}

/**
 * Every request a pro signing up today would find: the one list behind the call sheet, the dashboard and the
 * « À pourvoir » filter of the requests screen, so that the three always show the same figures.
 */
async function openRequests(db) {
  // A pro who signs up only sees the requests of the last REMATCH_WINDOW_DAYS days: one day less, the time to sign up.
  const since = new Date(Date.now() - (REMATCH_WINDOW_DAYS - 1) * DAY_MS)
  const open = await db
    .collection('requests')
    .find({ status: { $in: ['waiting', 'partial'] }, spam: { $ne: true }, dealMatchId: null, createdAt: { $gte: since } })
    .sort({ createdAt: 1 })
    .limit(300)
    .toArray()
  const today = brusselsDay()
  const waiting = []
  // The latest notice of a tender found twice is the one kept: it stays longest in the pros' list.
  for (const r of open.reverse()) {
    if (r.source === 'tender' && closingDay(r) && closingDay(r) <= today) continue
    if (!waiting.some((kept) => sameTender(kept, r))) waiting.unshift(r)
  }
  return waiting
}

/**
 * Has Youssef already written to or called this company (« Déjà contacté », collection `contacted`)? The same number
 * under another name counts too. For a registered pro, only until a newer request comes in (`requests`).
 */
function marked(marks, { key, phone }, requests) {
  return marks.some((m) => (m._id === key || (phone && m.phone === phone)) && !(requests && requests.some((r) => new Date(r.createdAt) > new Date(m.at))))
}

/**
 * POST /admin/calls/contacted { key, undo? } — « Déjà contacté »: the company leaves the morning e-mail and the
 * dashboard; `undo` brings it back. Only a company of our own base can be marked. The prospection rules do not change.
 */
async function markContacted(db, input) {
  const key = String(input.key || '')
  if (input.undo === true) {
    await db.collection('contacted').deleteOne({ _id: key })
    return respond(200, { ok: true })
  }
  const [kind, id] = [key.slice(0, key.indexOf(':')), key.slice(key.indexOf(':') + 1)]
  let who = null
  if (kind === 'pro' && ObjectId.isValid(id)) who = await db.collection('partners').findOne({ _id: new ObjectId(id) })
  if (kind === 'site' && id) who = (await db.collection('prospects').findOne({ domain: id })) || (await db.collection('callees').findOne({ domain: id }))
  if (!who) throw new ClientError(404, 'not_found')
  const country = kind === 'pro' ? who.country || DEFAULT_COUNTRY : countryOf(who.region)
  await db.collection('contacted').updateOne({ _id: key }, { $set: { company: who.company || '', city: who.city || '', phone: dialable(who.phone, country), at: new Date() } }, { upsert: true })
  return respond(200, { ok: true })
}

/** Every waiting request, grouped by trade × zone, with who to call for each zone. */
async function build(db) {
  const waiting = await openRequests(db)
  const zones = new Map()
  for (const r of waiting) {
    const key = `${r.sector}|${r.region}`
    if (!zones.has(key)) zones.set(key, { sector: r.sector, region: r.region, requests: [] })
    zones.get(key).requests.push(r)
  }
  const marks = await db.collection('contacted').find({}).toArray()
  const out = []
  for (const zone of zones.values()) {
    const { sector, region, requests } = zone
    const express = requests.some((r) => r.express)
    // Only public tenders in the zone: the script talks about the tender; a private client in it: about the client.
    const tender = requests.every((r) => r.source === 'tender')
    const country = countryOf(region)
    // Pros already holding one of these requests do not need a call for it.
    const holding = new Set((await db.collection('matches').find({ requestId: { $in: requests.map((r) => r._id) }, status: { $ne: 'released' } }).toArray()).map((m) => String(m.partnerId)))
    const registered = (
      await db
        .collection('partners')
        .find({ status: 'active', paused: { $ne: true }, sectors: sector, regions: region, phone: { $nin: [null, ''] } })
        .limit(20)
        .toArray()
    )
      .filter((p) => !holding.has(String(p._id)))
      .map((p) => ({ kind: 'pro', key: `pro:${p._id}`, company: p.company, phone: dialable(p.phone, p.country || country), city: p.city || '', website: p.site || '' }))
      // A registered pro is worth telling again when a request came in after the last time.
      .filter((p) => !marked(marks, p, requests))
    // Not on YouSeed yet: the zone first, then (express, or nobody in the zone) the rest of the country.
    const found = await db
      .collection('prospects')
      .find({ audience: { $ne: 'client' }, sector, status: { $nin: ['unsubscribed', 'bounced', 'converted'] }, $or: [{ region }, ...(express ? [{ country }] : [])] })
      .limit(150)
      .toArray()
    // Companies with a public number but no generic address: on this sheet only, never written to.
    const callees = await db
      .collection('callees')
      .find({ sector, $or: [{ region }, ...(express ? [{ country }] : [])] })
      .limit(60)
      .toArray()
    const knownDomains = new Set(found.map((p) => p.domain))
    found.push(...callees.filter((c) => !knownDomains.has(c.domain)))
    for (const p of found) p.phone = dialable(p.phone, countryOf(p.region))
    const recruits = []
    for (const p of found.sort((a, b) => Number(Boolean(b.phone)) - Number(Boolean(a.phone)) || Number(b.region === region) - Number(a.region === region))) {
      if (recruits.length >= PER_ZONE * 2) break
      if (marked(marks, { key: `site:${p.domain}`, phone: p.phone })) continue
      if (await blocked(db, p)) continue
      recruits.push({ kind: 'prospect', key: `site:${p.domain}`, company: p.company, phone: p.phone, city: p.city || '', website: p.website || '', outOfZone: p.region !== region })
    }
    const postalCodes = [...new Set(requests.map((r) => r.postalCode).filter(Boolean))].slice(0, 6)
    out.push({
      sector,
      region,
      tender,
      lang: REGIONS[region] && REGIONS[region].lang === 'nl' ? 'nl' : 'fr',
      express,
      waiting: requests.length,
      postalCodes,
      requests: requests.map((r) => {
        const need = maskContacts(String(r.description || '')).text.replace(/\s+/g, ' ').trim()
        return {
          id: String(r._id),
          title: r.title || '',
          need: need.length > 240 ? `${need.slice(0, 239)}…` : need,
          postalCode: r.postalCode || '',
          days: Math.floor((Date.now() - new Date(r.createdAt).getTime()) / 86400000),
          express: r.express === true,
          tender: r.source === 'tender',
          // A public buyer is public: its name helps the pro find the notice. A private client is never named.
          buyer: r.source === 'tender' ? r.organisation || '' : '',
          deadline: r.source === 'tender' ? r.deadline || '' : '',
          formal: Boolean(r.requesterType && r.requesterType !== 'particulier'),
        }
      }),
      callees: [...registered, ...recruits],
      scripts: { pro: script({ sector, region, registered: true, express, postalCodes, tender }), prospect: script({ sector, region, registered: false, express, postalCodes, tender }) },
      price: leadPrice(sector, country),
    })
  }
  // Express first, then the zones with the most waiting, then the oldest request.
  out.sort((a, b) => Number(b.express) - Number(a.express) || b.waiting - a.waiting || Math.max(...b.requests.map((r) => r.days)) - Math.max(...a.requests.map((r) => r.days)))
  // The ten to call first, then the replacements: one per zone in turn, numbers before websites.
  const order = []
  const mobile = (c, z) => Boolean(whatsappNumber(c.phone, countryOf(z.region)))
  const queues = out.map((z) => [...z.callees.filter((c) => mobile(c, z)), ...z.callees.filter((c) => c.phone && !mobile(c, z)), ...z.callees.filter((c) => !c.phone)].map((c) => ({ ...c, zone: z })))
  while (order.length < FIRST + SPARE && queues.some((q) => q.length)) {
    for (const q of queues) if (q.length && order.length < FIRST + SPARE) order.push(q.shift())
  }
  // Those Youssef can write to on WhatsApp come first, the landlines after, each group in the same order as before.
  for (const c of order) c.whatsapp = whatsappNumber(c.phone, countryOf(c.zone.region))
  order.sort((a, b) => Number(Boolean(b.whatsapp)) - Number(Boolean(a.whatsapp)))
  return { zones: out, first: order.slice(0, FIRST), spare: order.slice(FIRST) }
}

function line(c, i) {
  const zone = `${tradeName(c.zone.sector)}, ${zoneName(c.zone.region)}`
  const how = c.phone ? c.phone : c.website ? `pas de numéro valable en base : ${c.website}` : 'pas de numéro valable en base'
  const tag = c.kind === 'pro' ? ' [déjà inscrit]' : c.outOfZone ? ' [hors zone]' : ''
  return `${i + 1}. ${c.company}${c.city ? ` (${c.city})` : ''} — ${how} — ${zone} — ${c.zone.lang === 'nl' ? 'NL' : 'FR'}${tag}`
}

/** One company, one button: WhatsApp opens on its number with the message written, Youssef reads it and sends it. */
function whatsappBlocks(list, from = 0) {
  return list.flatMap((c, i) => (c.whatsapp ? [line(c, i + from), { button: ['Écrire sur WhatsApp', whatsappLink(c)] }] : []))
}
function callText(title, list, from = 0) {
  const lines = list.map((c, i) => (c.whatsapp ? '' : line(c, i + from))).filter(Boolean)
  return lines.length ? `${title} :\n${lines.join('\n')}` : ''
}

/** « 1 demande de client et 12 marchés publics »: the two are never added up, a tender is not a client waiting. */
function waitingText(sheet) {
  const all = sheet.zones.flatMap((z) => z.requests)
  const tenders = all.filter((r) => r.tender).length
  const clients = all.length - tenders
  return [
    clients || !tenders ? `${clients} demande${clients > 1 ? 's' : ''} de client${clients > 1 ? 's' : ''}` : '',
    tenders ? `${tenders} marché${tenders > 1 ? 's' : ''} public${tenders > 1 ? 's' : ''}` : '',
  ]
    .filter(Boolean)
    .join(' et ')
}

function notice(sheet) {
  const total = sheet.zones.reduce((n, z) => n + z.waiting, 0)
  const what = waitingText(sheet)
  const n = sheet.first.length
  const subject = n ? `URGENT — ${n} pros à contacter — ${what} en attente` : `URGENT — ${what} en attente, personne à contacter en base`
  const blocks = [
    `${what} attend${total > 1 ? 'ent' : ''} un pro dans ${sheet.zones.length} zone${sheet.zones.length > 1 ? 's' : ''}. But de chaque message ou appel : que l’entreprise s’inscrive sur youseed.eu/pros (ou prenne la demande si elle est déjà inscrite).`,
    sheet.first.some((c) => c.whatsapp) ? 'Sur WhatsApp : le bouton ouvre la conversation avec le message déjà écrit. Relis-le, puis envoie.' : '',
    ...whatsappBlocks(sheet.first),
    n ? callText('À appeler (fixe, sans WhatsApp)', sheet.first) : 'Personne à appeler dans la base de prospection pour ces zones : les agents de prospection passent ces zones en priorité.',
    sheet.spare.length ? 'Remplaçants (déjà inscrit, pas de réponse, refus) :' : '',
    ...whatsappBlocks(sheet.spare, n),
    callText('Remplaçants à appeler', sheet.spare, n),
    ...sheet.zones.map((z) => {
      const head = `${z.express ? 'PLANTE EXPRESS — ' : ''}${z.tender ? 'MARCHÉS PUBLICS — ' : ''}${tradeName(z.sector)} · ${zoneName(z.region)} — ${z.waiting} en attente (${z.lang === 'nl' ? 'appel en néerlandais' : 'appel en français'})`
      const reqs = z.requests
        .map((r) => `• ${r.tender ? 'Marché public — ' : ''}${r.title || tradeName(z.sector)}${r.buyer ? ` — ${r.buyer}` : ''}${r.postalCode ? ` — ${r.postalCode}` : ''} — depuis ${r.days} j${r.deadline ? ` — date limite ${r.deadline}` : ''}${r.express ? ' — express' : ''}${r.formal && !r.tender ? ' — entreprise/syndic' : ''}${r.need && !r.tender ? `\n  ${r.need}` : ''}`)
        .join('\n')
      const who = z.callees.length ? '' : '\nPersonne en base pour cette zone.'
      return `${head}\n${reqs}${who}\n\nAux pros pas encore inscrits :\n${z.scripts.prospect}${z.callees.some((c) => c.kind === 'pro') ? `\n\nAux pros déjà inscrits :\n${z.scripts.pro}` : ''}`
    }),
    n ? 'Après un message ou un appel, touche « Déjà contacté » dans le tableau de bord : l’entreprise ne revient plus dans cet e-mail.' : '',
    'À ne pas dire : « remboursé », un délai (ni pour le devis ni pour le chantier), le nom ou les coordonnées du client, une promesse que le client choisira ce pro. Une entreprise qui ne veut plus être contactée : la mettre sur la liste d’opposition dans l’admin.',
    { button: ['Ouvrir l’admin', siteUrl('/admin')] },
  ].filter(Boolean)
  return { subject, title: n ? `${n} pros à contacter aujourd’hui` : 'Demandes en attente', blocks }
}

/**
 * POST /admin/calls/digest — sends the call sheet to Youssef, at most once a day. Every run of the GitHub Action calls
 * it, because GitHub starts them hours late: the first one after FROM_HOUR sends it.
 * Nothing waiting: nothing sent. Answers with the counts only.
 */
async function digest(db) {
  if (brusselsHour() < FROM_HOUR) return respond(200, { ok: true, sent: false, tooEarly: true })
  // Already sent today: the hourly runs stop here, before the search for companies.
  const day = brusselsDay()
  if (await db.collection('jobs').findOne({ _id: `calls-digest:${day}` })) return respond(200, { ok: true, sent: false, already: true })
  const sheet = await build(db)
  if (!sheet.zones.length) return respond(200, { ok: true, sent: false, waiting: 0 })
  try {
    await db.collection('jobs').insertOne({ _id: `calls-digest:${day}`, at: new Date() })
  } catch (err) {
    if (err && err.code === 11000) return respond(200, { ok: true, sent: false, already: true })
    throw err
  }
  await mail.ownerNotice(notice(sheet))
  return respond(200, { ok: true, sent: true, zones: sheet.zones.length, first: sheet.first.length, spare: sheet.spare.length })
}

/**
 * The number behind the « Appeler » button, with its country code when we are sure of it, so that it dials from
 * anywhere. A Belgian mobile keeps the shape `dialable` gave it, even for a company of a neighbouring country.
 */
function telNumber(phone, country) {
  const typed = String(phone || '').trim()
  const digits = typed.replace(/\(0\)/g, '').replace(/\D/g, '')
  if (!digits) return ''
  if (/^\(?\+/.test(typed)) return `+${digits}`
  if (digits.startsWith('00')) return `+${digits.slice(2)}`
  if (digits.startsWith('0') && (country === 'be' || /^04\d\d \d\d \d\d \d\d$/.test(typed))) return `+32${digits.slice(1)}`
  if (country === 'fr' && /^0\d{9}$/.test(digits)) return `+33${digits.slice(1)}`
  if (country === 'lu' && !digits.startsWith('0')) return `+352${digits}`
  return digits
}

/**
 * GET /admin/calls/sheet — the companies of the call sheet as they stand now, for the dashboard: the same order, the
 * same WhatsApp link and the same words to say on the phone as the e-mail. Reads only: nothing is sent.
 */
async function contacts(db) {
  const { first, spare } = await build(db)
  const done = await db.collection('contacted').find({}).sort({ at: -1 }).limit(50).toArray()
  const row = (c) => ({
    key: c.key,
    company: c.company,
    city: c.city,
    phone: c.phone,
    website: c.website,
    registered: c.kind === 'pro',
    outOfZone: c.outOfZone === true,
    sector: c.zone.sector,
    region: c.zone.region,
    lang: c.zone.lang,
    whatsapp: c.whatsapp ? whatsappLink(c) : '',
    text: c.whatsapp ? whatsappText(c) : '',
    tel: telNumber(c.phone, countryOf(c.zone.region)),
    // What to say on the phone, and the oldest request of the zone: the first one a new pro is given.
    script: c.zone.scripts[c.kind === 'pro' ? 'pro' : 'prospect'],
    request: (({ title, buyer, deadline, tender }) => ({ title, buyer, deadline, tender }))(c.zone.requests[0]),
  })
  return respond(200, { ok: true, contacts: [...first, ...spare].map(row), contacted: done.map((m) => ({ key: m._id, company: m.company, city: m.city, at: m.at })) })
}

module.exports = { openRequests, contacts, markContacted, build, notice, digest, script, dialable, sameTender, whatsappText, whatsappLink, whatsappNumber, telNumber }
