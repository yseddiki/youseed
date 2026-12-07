const { ObjectId } = require('mongodb')
const { ClientError, respond, hash, randomToken, clientIp, throttle, str, email, oneOf, mustConfirm, locale: pickLocale, siteUrl } = require('./shared')
const crm = require('./crm')
const mail = require('./mail')

// ── Calls with Youssef ──────────────────────────────────────────────────────
//
// Youssef no longer answers e-mails himself: a pro, a federation or a company
// that needs to talk books a call on /appel. Only between 12:00 and 14:00,
// Brussels time, on working days, unless he opens or closes a day in the admin
// (`settings._id: 'bookings'`). One person per slot (unique index on `start`).
// Youssef calls the number given. The contact's private link (`t`) shows the
// booking and cancels it; it is never kept in the e-mail journal.

const TZ = 'Europe/Brussels'
const SLOT_MIN = 20
/** First slot 12:00, last one 13:40 → ends at 14:00. */
const FIRST_MIN = 12 * 60
const LAST_END_MIN = 14 * 60
/** Working days offered ahead. */
const HORIZON_DAYS = 10
/** No booking less than this before the call. */
const NOTICE_MS = 2 * 60 * 60 * 1000
const TOPICS = { pro: 'Pro / compte pro', federation: 'Fédération ou association', entreprise: 'Entreprise, syndic ou commune', presse: 'Presse / partenariat', autre: 'Autre' }
const PHONE_RE = /^[+\d][\d\s./()-]{5,24}$/

// ── Brussels time ───────────────────────────────────────────────────────────

const PARTS = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short' })

function wall(date) {
  const p = Object.fromEntries(PARTS.formatToParts(date).map((x) => [x.type, x.value]))
  return { y: Number(p.year), m: Number(p.month), d: Number(p.day), H: Number(p.hour), M: Number(p.minute), weekday: p.weekday, ymd: `${p.year}-${p.month}-${p.day}` }
}

/** The instant at which Brussels clocks show `ymd` `minutes` (no DST change happens at noon). */
function at(ymd, minutes) {
  const [y, m, d] = ymd.split('-').map(Number)
  const guess = Date.UTC(y, m - 1, d, Math.floor(minutes / 60), minutes % 60)
  const w = wall(new Date(guess))
  const offset = Date.UTC(w.y, w.m - 1, w.d, w.H, w.M) - guess
  return new Date(guess - offset)
}

function addDays(ymd, n) {
  const [y, m, d] = ymd.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10)
}

/** Belgian public holidays of a year (Easter by the anonymous Gregorian algorithm). */
function holidays(year) {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  const day = ((h + l - 7 * m + 114) % 31) + 1
  const easter = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  return new Set([`${year}-01-01`, addDays(easter, 1), `${year}-05-01`, addDays(easter, 39), addDays(easter, 50), `${year}-07-21`, `${year}-08-15`, `${year}-11-01`, `${year}-11-11`, `${year}-12-25`])
}

async function readDays(db) {
  const doc = await db.collection('settings').findOne({ _id: 'bookings' })
  const list = (v) => (Array.isArray(v) ? v.filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x)) : [])
  return { closed: list(doc && doc.closed), open: list(doc && doc.open) }
}

/** Is a call possible that day: a working day that is not a holiday, or a day Youssef opened himself. */
function dayOpen(ymd, days) {
  if (days.open.includes(ymd)) return true
  if (days.closed.includes(ymd)) return false
  const weekday = new Date(`${ymd}T12:00:00Z`).getUTCDay()
  if (weekday === 0 || weekday === 6) return false
  return !holidays(Number(ymd.slice(0, 4))).has(ymd)
}

/** Every slot start (ISO) that can still be offered, booked or not, grouped by day. */
function offered(days, now = new Date()) {
  const out = []
  let ymd = wall(now).ymd
  for (let i = 0; i < 45 && out.length < HORIZON_DAYS; i += 1, ymd = addDays(ymd, 1)) {
    if (!dayOpen(ymd, days)) continue
    const starts = []
    for (let min = FIRST_MIN; min + SLOT_MIN <= LAST_END_MIN; min += SLOT_MIN) {
      const start = at(ymd, min)
      if (start.getTime() - now.getTime() >= NOTICE_MS) starts.push(start.toISOString())
    }
    if (starts.length) out.push({ day: ymd, starts })
  }
  return out
}

// ── Words ───────────────────────────────────────────────────────────────────

const LOCALE_TAG = { fr: 'fr-BE', nl: 'nl-BE', en: 'en-GB' }

function when(start, locale) {
  const tag = LOCALE_TAG[locale] || 'fr-BE'
  const dayText = new Intl.DateTimeFormat(tag, { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' }).format(start)
  const time = (d) => new Intl.DateTimeFormat(tag, { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d)
  const end = new Date(start.getTime() + SLOT_MIN * 60 * 1000)
  return `${dayText}, ${time(start)} – ${time(end)}`
}

function stamp(d) {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

function calendarLink(start, title, details) {
  const end = new Date(start.getTime() + SLOT_MIN * 60 * 1000)
  const q = new URLSearchParams({ action: 'TEMPLATE', text: title, dates: `${stamp(start)}/${stamp(end)}`, details, ctz: TZ })
  return `https://calendar.google.com/calendar/render?${q}`
}

function pageLink(token, locale) {
  return siteUrl(`/appel?t=${encodeURIComponent(token)}${locale && locale !== 'fr' ? `&lang=${locale}` : ''}`)
}

const COPY = {
  fr: {
    subject: (w) => `Votre appel avec Youssef de YouSeed : ${w}`,
    title: 'Votre appel est réservé',
    body: (b, w) => `Bonjour ${b.name},\n\nC’est noté : Youssef, qui dirige YouSeed, vous appelle le ${w} (heure de Bruxelles) au ${b.phone}.\n\nSi l’heure ne vous convient plus, vous pouvez déplacer ou annuler l’appel depuis votre page.`,
    calendar: 'Ajouter à mon agenda',
    manage: 'Déplacer ou annuler',
    calTitle: 'Appel avec Youssef (YouSeed)',
    cancelSubject: 'Votre appel avec YouSeed est annulé',
    cancelTitle: 'Appel annulé',
    cancelBody: (b, w, why) => `Bonjour ${b.name},\n\nYoussef ne pourra pas vous appeler le ${w}, désolé.${why ? `\n\n${why}` : ''}\n\nVous pouvez choisir un autre moment, entre 12 h et 14 h :`,
    rebook: 'Choisir un autre créneau',
  },
  nl: {
    subject: (w) => `Uw gesprek met Youssef van YouSeed: ${w}`,
    title: 'Uw gesprek is geboekt',
    body: (b, w) => `Dag ${b.name},\n\nGenoteerd: Youssef, die YouSeed leidt, belt u op ${w} (Brusselse tijd) op ${b.phone}.\n\nPast het moment niet meer? Dan kunt u het gesprek verplaatsen of annuleren via uw pagina.`,
    calendar: 'Toevoegen aan mijn agenda',
    manage: 'Verplaatsen of annuleren',
    calTitle: 'Gesprek met Youssef (YouSeed)',
    cancelSubject: 'Uw gesprek met YouSeed is geannuleerd',
    cancelTitle: 'Gesprek geannuleerd',
    cancelBody: (b, w, why) => `Dag ${b.name},\n\nYoussef kan u op ${w} helaas niet bellen.${why ? `\n\n${why}` : ''}\n\nU kunt een ander moment kiezen, tussen 12 en 14 uur:`,
    rebook: 'Een ander moment kiezen',
  },
  en: {
    subject: (w) => `Your call with Youssef from YouSeed: ${w}`,
    title: 'Your call is booked',
    body: (b, w) => `Hello ${b.name},\n\nDone: Youssef, who runs YouSeed, will call you on ${w} (Brussels time) at ${b.phone}.\n\nIf the time no longer suits you, you can move or cancel the call from your page.`,
    calendar: 'Add to my calendar',
    manage: 'Move or cancel',
    calTitle: 'Call with Youssef (YouSeed)',
    cancelSubject: 'Your call with YouSeed is cancelled',
    cancelTitle: 'Call cancelled',
    cancelBody: (b, w, why) => `Hello ${b.name},\n\nSorry, Youssef will not be able to call you on ${w}.${why ? `\n\n${why}` : ''}\n\nYou can pick another time, between 12:00 and 14:00:`,
    rebook: 'Pick another time',
  },
}

function confirmToContact(booking, token) {
  const T = COPY[booking.locale] || COPY.fr
  const w = when(booking.start, booking.locale)
  const { html, text } = mail.compose({
    title: T.title,
    blocks: [T.body(booking, w), { button: [T.calendar, calendarLink(booking.start, T.calTitle, `YouSeed — ${siteUrl('/')}`)] }, { button: [T.manage, pageLink(token, booking.locale)] }],
  })
  // The body carries the private link: not kept in the journal.
  return mail.send({ to: booking.email, subject: T.subject(w), html, text, category: 'booking', by: 'site' })
}

function cancelToContact(booking, why) {
  const T = COPY[booking.locale] || COPY.fr
  const w = when(booking.start, booking.locale)
  const { html, text } = mail.compose({ title: T.cancelTitle, blocks: [T.cancelBody(booking, w, why), { button: [T.rebook, siteUrl(`/appel${booking.locale !== 'fr' ? `?lang=${booking.locale}` : ''}`)] }] })
  return mail.send({ to: booking.email, subject: T.cancelSubject, html, text, category: 'booking', by: 'admin', keepBody: true })
}

function ownerRows(b) {
  return [
    ['Quand', `${when(b.start, 'fr')} (Bruxelles)`],
    ['Nom', b.name],
    ['Organisation', b.organisation],
    ['Téléphone', b.phone],
    ['E-mail', b.email],
    ['Sujet', TOPICS[b.topic]],
    ['Message', b.note],
  ]
}

// ── Public routes ───────────────────────────────────────────────────────────

/** GET /booking/slots → the free slots of the next working days. */
async function slots(db) {
  const days = await readDays(db)
  const now = new Date()
  const taken = new Set((await db.collection('bookings').find({ status: 'booked', start: { $gte: now } }, { projection: { start: 1 } }).toArray()).map((b) => b.start.toISOString()))
  const list = offered(days, now)
    .map(({ day, starts }) => ({ day, starts: starts.filter((s) => !taken.has(s)) }))
    .filter((d) => d.starts.length)
  return respond(200, { ok: true, minutes: SLOT_MIN, days: list })
}

/** POST /booking { start, name, email, phone, organisation?, topic, note?, consent, locale } */
async function book(db, input, headers) {
  if (typeof input.website === 'string' && input.website.trim()) return respond(200, { ok: true }) // honeypot
  await throttle(db, `booking:${clientIp(headers)}`, 5)

  const address = email(input.email)
  const name = str(input.name, 120, { required: true }).replace(/\s+/g, ' ')
  const phone = str(input.phone, 25, { required: true })
  if (!PHONE_RE.test(phone)) throw new ClientError(400, 'invalid_phone')
  const organisation = str(input.organisation, 160).replace(/\s+/g, ' ')
  const topic = oneOf(input.topic, Object.keys(TOPICS))
  const note = str(input.note, 1000)
  mustConfirm(input.consent)
  const locale = pickLocale(input.locale)

  const now = new Date()
  const iso = typeof input.start === 'string' ? input.start : ''
  const valid = offered(await readDays(db), now).some((d) => d.starts.includes(iso))
  if (!valid) throw new ClientError(409, 'slot_taken')
  const start = new Date(iso)

  const bookings = db.collection('bookings')
  if (await bookings.findOne({ email: address, status: 'booked', start: { $gte: now } })) throw new ClientError(409, 'already_booked')

  const token = randomToken()
  const booking = { start, end: new Date(start.getTime() + SLOT_MIN * 60 * 1000), name, email: address, phone, organisation, topic, note, locale, tokenHash: hash(token), status: 'booked', createdAt: now }
  try {
    booking._id = (await bookings.insertOne(booking)).insertedId
  } catch (err) {
    if (err && err.code === 11000) throw new ClientError(409, 'slot_taken')
    throw err
  }

  // CRM: the contact, what they said, and the call in « À faire » at its time.
  const by = 'site'
  const label = when(start, 'fr')
  const kind = topic === 'pro' ? 'pro' : topic === 'entreprise' ? 'client' : 'other'
  await crm.ensureContact(db, address, { name, company: organisation, phone, kind, stage: 'replied', source: 'booking' }, by)
  await db.collection('crm_notes').insertOne({ email: address, kind: 'inbound', text: `[Appel réservé : ${label}] ${TOPICS[topic]}${note ? ` — ${note}` : ''}`, by, at: now })
  await crm.stopSequence(db, address)
  const task = await db.collection('crm_tasks').insertOne({ email: address, label: organisation || name, title: `Appeler ${name}${organisation ? ` (${organisation})` : ''} au ${phone} — ${label}`, dueAt: start, doneAt: null, by, createdAt: now })
  await bookings.updateOne({ _id: booking._id }, { $set: { taskId: task.insertedId } })

  try {
    await confirmToContact(booking, token)
  } catch (err) {
    console.error('booking confirmation failed', err && err.message)
  }
  try {
    await mail.ownerNotice({
      subject: `Appel réservé : ${name}${organisation ? ` (${organisation})` : ''} — ${label}`,
      title: 'Nouvel appel réservé',
      blocks: [{ rows: ownerRows(booking) }, { button: ['Ajouter à mon agenda', calendarLink(start, `Appeler ${name}${organisation ? ` (${organisation})` : ''} — ${phone}`, `${TOPICS[topic]}\n${note}\n${address}`)] }, { small: `Tous les appels : ${siteUrl('/admin')} (CRM → Appels)` }],
      replyTo: address,
      by,
    })
  } catch (err) {
    console.error('booking notice failed', err && err.message)
  }
  return respond(200, { ok: true, start: start.toISOString(), end: booking.end.toISOString() })
}

async function byToken(db, t) {
  const token = typeof t === 'string' ? t.trim() : ''
  if (!token || token.length > 100) throw new ClientError(400, 'invalid_link')
  const booking = await db.collection('bookings').findOne({ tokenHash: hash(token) })
  if (!booking) throw new ClientError(404, 'invalid_link')
  return booking
}

/** GET /booking?t= → the contact's own booking. */
async function view(db, input) {
  const b = await byToken(db, input.t)
  return respond(200, { ok: true, booking: { start: b.start.toISOString(), end: b.end.toISOString(), name: b.name, phone: b.phone, status: b.status, past: b.start <= new Date() } })
}

async function closeTask(db, booking, why) {
  if (booking.taskId) await db.collection('crm_tasks').updateOne({ _id: booking.taskId, doneAt: null }, { $set: { doneAt: new Date() } })
  await db.collection('crm_notes').insertOne({ email: booking.email, kind: 'note', text: `Appel du ${when(booking.start, 'fr')} annulé${why ? ` — ${why}` : ''}`, by: 'system', at: new Date() })
}

/** POST /booking/cancel { t } — the contact cancels (then books again if they want). */
async function cancel(db, input) {
  const b = await byToken(db, input.t)
  if (b.status !== 'booked' || b.start <= new Date()) throw new ClientError(409, 'not_cancellable')
  await db.collection('bookings').updateOne({ _id: b._id, status: 'booked' }, { $set: { status: 'cancelled', cancelledBy: 'contact', cancelledAt: new Date() } })
  await closeTask(db, b, 'par le contact')
  try {
    await mail.ownerNotice({ subject: `Appel annulé : ${b.name} — ${when(b.start, 'fr')}`, title: 'Appel annulé par le contact', blocks: [{ rows: ownerRows(b) }], replyTo: b.email, by: 'site' })
  } catch (err) {
    console.error('booking cancel notice failed', err && err.message)
  }
  return respond(200, { ok: true })
}

// ── Admin ───────────────────────────────────────────────────────────────────

function row(b) {
  return { id: String(b._id), start: b.start.toISOString(), name: b.name, email: b.email, phone: b.phone, organisation: b.organisation, topic: TOPICS[b.topic] || b.topic, note: b.note, locale: b.locale, status: b.status, cancelledBy: b.cancelledBy || '', createdAt: b.createdAt.toISOString() }
}

/** GET /admin/bookings { past? } — upcoming calls (or the last 100), and the days opened or closed by hand. */
async function adminList(db, input) {
  const past = input.past === '1'
  const now = new Date(Date.now() - SLOT_MIN * 60 * 1000)
  const filter = past ? { start: { $lt: now } } : { start: { $gte: now } }
  const list = await db.collection('bookings').find(filter).sort({ start: past ? -1 : 1 }).limit(100).toArray()
  const days = await readDays(db)
  return respond(200, { ok: true, bookings: list.map(row), days, link: siteUrl('/appel'), minutes: SLOT_MIN })
}

/** POST /admin/bookings/cancel { id, message? } — Youssef can't make it: the contact is told and invited to pick another time. */
async function adminCancel(db, input) {
  let id
  try {
    id = new ObjectId(String(input.id))
  } catch {
    throw new ClientError(404, 'not_found')
  }
  const b = await db.collection('bookings').findOne({ _id: id })
  if (!b) throw new ClientError(404, 'not_found')
  if (b.status !== 'booked') throw new ClientError(409, 'not_cancellable')
  const why = str(input.message, 600)
  await db.collection('bookings').updateOne({ _id: id }, { $set: { status: 'cancelled', cancelledBy: 'admin', cancelledAt: new Date() } })
  await closeTask(db, b, why || 'par Youssef')
  if (b.start > new Date()) {
    try {
      await cancelToContact(b, why)
    } catch (err) {
      console.error('booking cancel mail failed', err && err.message)
      return respond(200, { ok: true, mailed: false })
    }
  }
  return respond(200, { ok: true, mailed: b.start > new Date() })
}

/** POST /admin/bookings/days { closed: [YYYY-MM-DD], open: [YYYY-MM-DD] } — days off, or a weekend day opened. */
async function adminDays(db, input) {
  const clean = (v) => [...new Set((Array.isArray(v) ? v : []).filter((x) => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x)))].sort().slice(-200)
  const days = { closed: clean(input.closed), open: clean(input.open) }
  await db.collection('settings').updateOne({ _id: 'bookings' }, { $set: { ...days, updatedAt: new Date() } }, { upsert: true })
  return respond(200, { ok: true, days })
}

module.exports = { slots, book, view, cancel, adminList, adminCancel, adminDays, offered, holidays, at }
