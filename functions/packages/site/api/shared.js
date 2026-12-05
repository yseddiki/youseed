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
const EMAIL = /[a-z0-9._%+-]+\s*(?:@|\(at\)|\[at\]|\{at\}|\s(?:at|arobase|arrobase|chez|apenstaartje|apestaart)\s)\s*[a-z0-9-]+(?:\s*(?:\.|\(dot\)|\[dot\]|\s(?:dot|point|punt)\s)\s*[a-z0-9-]+)*\s*(?:\.|\(dot\)|\[dot\]|\s(?:dot|point|punt)\s)\s*[a-z]{2,}/gi
/** A mail provider named on its own (« sur gmail : jean.dupont ») is enough to leave the platform. */
const PROVIDER = /\b[a-z0-9._%+-]*\s*(?:@\s*)?(?:gmail|googlemail|hotmail|outlook|yahoo|icloud|skynet|telenet|proximus|gmx|protonmail|proton\.me|live\.(?:be|fr|com|nl)|msn)\b(?:\s*(?:\.|dot|point|punt)\s*[a-z]{2,3})?(?:\s*[:=-]\s*[a-z0-9._-]{3,})?/gi
const TLD = 'be|com|net|org|eu|fr|nl|lu|de|io|brussels|vlaanderen|gent|co|uk|ch|us|ca|au|info|biz|shop|site|online|app|dev|me|ly|link|store|pro|tech|it|es|pt|at|dk|se|fi|pl|cz|sk|hu|ro|bg|gr|hr|si|ee|lv|lt|ie|no|is'
const LINK = new RegExp(String.raw`\b(?:https?:\/\/|www\.)\S+|\b[a-z0-9-]{2,}\.(?:${TLD})\b(?:\/\S*)?|\b[a-z0-9-]{3,}\s+(?:point|dot|punt)\s+(?:${TLD})\b`, 'gi')
/** Messaging apps and social networks, with what follows (a handle or a number). */
const APPS = /\b(?:whats\s?app|wa\.me|watsap|whatsap|telegram|t\.me|signal\s?app|viber|messenger|insta(?:gram)?|facebook|fb|snap(?:chat)?|tiktok|linkedin|skype|wechat|line\s?id)\b(?:\s*[:=-]?\s*@?[a-z0-9._-]{3,})?/gi
/** A handle: @ followed by a name, not an e-mail (that one is caught above). */
const HANDLE = /(?:^|\s)@[a-z0-9._]{3,}/gi
/** International (+32…, 0032…) or national (0 + 8 or 9 digits), with the usual separators. */
const PHONE = /(?:\+|\b00)\s?\d{2}(?:[\s./()-]*\d){7,10}|\b0[1-9](?:[\s./()-]*\d){7,8}\b/g
/** Eight digits or more with anything short between them (« 0 4 7 0 - 12 . 34 * 56 »): a number in disguise. */
const SPREAD = /\d(?:[^\da-z\n]{0,3}\d){7,}/gi
const DATE = /\b\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}(?:\s*(?:à|a|om|at)?\s*\d{1,2}\s*(?:h|u|:)\s*\d{0,2})?/gi
const PRICE = /\d[\d\s.,]*\s?(?:€|eur\b|euros?\b)|(?:€|eur\b)\s?\d[\d\s.,]*/gi
/** Digits written as words, in French, Dutch and English. */
const DIGIT_WORDS = 'z[ée]ro|nul|zero|un|une|één|een|one|deux|twee|two|trois|drie|three|quatre|vier|four|cinq|vijf|five|six|zes|sept|zeven|seven|huit|acht|eight|neuf|negen|nine|dix|tien|ten|onze|douze|treize|quatorze|quinze|seize|vingt|trente|quarante|cinquante|soixante|septante|huitante|octante|nonante|cent'
const WORDS = new RegExp(String.raw`\b(?:(?:${DIGIT_WORDS}|\d{1,3})(?:[\s,.-]+|-?et-?)){5,}(?:${DIGIT_WORDS}|\d{1,3})\b`, 'gi')

/** Replaces phone numbers, e-mail addresses, links, apps, handles and numbers in disguise. Returns the text and whether anything was hidden. */
function maskContacts(text) {
  let masked = false
  const hide = () => {
    masked = true
    return MASK
  }
  // Dates and prices are kept as they are: « le 02/01/2027 à 14 h », « 12 500 € ».
  const kept = []
  const keep = (found) => {
    kept.push(found)
    return `\u0000${kept.length - 1}\u0000`
  }
  let out = String(text).replace(DATE, keep).replace(PRICE, keep)
  out = out
    .replace(EMAIL, hide)
    .replace(LINK, hide)
    .replace(PROVIDER, (found) => (found.trim() ? hide() : found))
    .replace(APPS, hide)
    .replace(HANDLE, (found) => `${found.startsWith(' ') ? ' ' : ''}${hide()}`)
    .replace(PHONE, hide)
    .replace(SPREAD, hide)
    .replace(WORDS, hide)
  out = out.replace(/\u0000(\d+)\u0000/g, (_, i) => kept[Number(i)])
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
  return `${(process.env.SITE_URL || 'https://youseed.eu').replace(/\/$/, '')}${path}`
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
