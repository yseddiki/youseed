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
  siteUrl,
  EMAIL_RE,
  LOCALES,
}
