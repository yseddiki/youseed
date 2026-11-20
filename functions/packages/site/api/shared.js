const crypto = require('node:crypto')

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const LOCALES = ['fr', 'nl', 'en']

/** Failure the client can act on; `code` is translated by the front-end dictionary. */
class ClientError extends Error {
  constructor(statusCode, code) {
    super(code)
    this.statusCode = statusCode
    this.code = code
  }
}

function respond(statusCode, body, extraHeaders) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...extraHeaders },
    body,
  }
}

function hash(value) {
  return crypto.createHash('sha256').update(value).digest('hex')
}

function randomToken(prefix = '') {
  return prefix + crypto.randomBytes(32).toString('base64url')
}

function bearer(headers) {
  const auth = String((headers && headers.authorization) || '')
  return auth.toLowerCase().startsWith('bearer ') ? auth.slice(7).trim() : ''
}

function safeEqual(a, b) {
  const x = Buffer.from(String(a))
  const y = Buffer.from(String(b))
  return x.length === y.length && crypto.timingSafeEqual(x, y)
}

function clientIp(headers) {
  return String(headers['x-forwarded-for'] || headers['x-real-ip'] || 'unknown').split(',')[0].trim()
}

/** Per-key throttle stored in MongoDB (15-minute window, TTL-indexed). */
async function throttle(db, key, max) {
  const since = new Date(Date.now() - 15 * 60 * 1000)
  const hits = db.collection('throttle')
  if ((await hits.countDocuments({ key, createdAt: { $gte: since } })) >= max) {
    throw new ClientError(429, 'rate_limited')
  }
  await hits.insertOne({ key, createdAt: new Date() })
}

function str(value, max, { required = false } = {}) {
  const text = typeof value === 'string' ? value.trim() : ''
  if (required && !text) throw new ClientError(400, 'missing_fields')
  if (text.length > max) throw new ClientError(400, 'too_long')
  return text
}

/** Like `str` but truncates instead of refusing (agent input). */
function clip(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function email(value) {
  const text = str(value, 254, { required: true }).toLowerCase()
  if (!EMAIL_RE.test(text)) throw new ClientError(400, 'invalid_email')
  return text
}

function oneOf(value, list, code = 'invalid_choice') {
  if (!list.includes(value)) throw new ClientError(400, code)
  return value
}

function listOf(value, allowed, { min = 0 } = {}) {
  const list = Array.isArray(value) ? value : []
  const clean = [...new Set(list.filter((v) => allowed.includes(v)))]
  if (clean.length < min) throw new ClientError(400, 'invalid_choice')
  return clean
}

function mustConfirm(value) {
  if (value !== true) throw new ClientError(400, 'consent_required')
}

function locale(value) {
  return LOCALES.includes(value) ? value : 'fr'
}

function domainOf(address) {
  return String(address || '').split('@')[1] || ''
}

/** Webmail domains are not company domains: never used to link two people to one organisation. */
const FREEMAIL = new Set(['gmail.com', 'hotmail.com', 'outlook.com', 'live.com', 'yahoo.com', 'yahoo.fr', 'skynet.be', 'telenet.be', 'proximus.be', 'icloud.com', 'msn.com', 'hotmail.be', 'outlook.be'])

/** The organisation's own domain, from its e-mail address or else its website ('' when unknown). */
function companyDomain(address, website) {
  const fromMail = domainOf(address)
  if (fromMail && !FREEMAIL.has(fromMail)) return fromMail
  const match = String(website || '').match(/^(?:https?:\/\/)?(?:www\.)?([^/\s]+)/i)
  return match ? match[1].toLowerCase() : ''
}

function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// ── Contact masking ─────────────────────────────────────────────────────────
// A pro and a client never see each other's phone or e-mail before a quote is
// accepted (threads.js). Anything they type goes through this first.

const MASK = '•••'
const EMAIL = /[a-z0-9._%+-]+\s*(?:@|\(at\)|\[at\]|\sarobase\s)\s*[a-z0-9-]+(?:\s*(?:\.|\sdot\s|\spoint\s)\s*[a-z0-9-]+)*\s*\.\s*[a-z]{2,}/gi
const LINK = /\b(?:https?:\/\/|www\.)\S+|\b[a-z0-9-]{2,}\.(?:be|com|net|org|eu|fr|nl|lu|de|io|brussels|vlaanderen|gent)\b(?:\/\S*)?/gi
/** International (+32…, 0032…) or national (0 + 8 or 9 digits), with the usual separators. */
const PHONE = /(?:\+|\b00)\s?\d{2}(?:[\s./()-]*\d){7,10}|\b0[1-9](?:[\s./()-]*\d){7,8}\b/g
const DATE = /^\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}/

/** Replaces phone numbers, e-mail addresses and links. Returns the text and whether anything was hidden. */
function maskContacts(text) {
  let masked = false
  const hide = () => {
    masked = true
    return MASK
  }
  const out = String(text)
    .replace(EMAIL, hide)
    .replace(LINK, hide)
    // « 02/01/2027 14 h » is an appointment, not a phone number.
    .replace(PHONE, (found) => (DATE.test(found) ? found : hide()))
  return { text: out, masked }
}

/** Midnight in Brussels, as a Date — the day used by every daily cap. */
function startOfToday() {
  const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Brussels' }).format(new Date())
  return new Date(`${ymd}T00:00:00+01:00`)
}

/** Automated e-mails only leave on working days (Brussels time). */
function isWeekend() {
  const day = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Brussels', weekday: 'short' }).format(new Date())
  return day === 'Sat' || day === 'Sun'
}

function siteUrl(path = '') {
  return `${(process.env.SITE_URL || 'https://youseed.be').replace(/\/$/, '')}${path}`
}

module.exports = {
  ClientError,
  respond,
  hash,
  randomToken,
  bearer,
  safeEqual,
  clientIp,
  throttle,
  str,
  clip,
  email,
  oneOf,
  listOf,
  mustConfirm,
  locale,
  domainOf,
  companyDomain,
  escapeRegex,
  maskContacts,
  startOfToday,
  isWeekend,
  siteUrl,
  FREEMAIL,
  EMAIL_RE,
  LOCALES,
}
