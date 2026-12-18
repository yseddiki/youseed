const { ClientError, respond } = require('./shared')

/**
 * Where visitors leave the request form (/demande): anonymous counters per day, nothing about the person
 * (no IP, no cookie, no text typed). One document per day in `funnel`, e.g.
 * { _id: 'demande:2026-12-08', open: 46, step2: 12, step3: 5, submit: 3, sent: 2, error_invalid_phone: 1 }.
 */
const STEPS = ['open', 'step2', 'step3', 'submit', 'sent']
// Error codes worth counting one by one; any other goes under error_other.
const ERRORS = ['need_choice', 'invalid_phone', 'invalid_email', 'invalid_postal', 'missing_fields', 'description_short', 'too_long', 'rate_limited', 'server_error', 'consent_required',
  // A required field left empty when « Continuer » is pressed (RequestPage `next`).
  'field_region', 'field_timing', 'field_name', 'field_email', 'field_phone', 'field_consent', 'field_other']

/** POST /funnel — one step reached on /demande ({ step: 'open' | 'step2' | … | 'error:<code>' }). */
async function hit(db, input) {
  const step = typeof input.step === 'string' ? input.step : ''
  let key
  if (STEPS.includes(step)) key = step
  else if (step.startsWith('error:')) key = `error_${ERRORS.includes(step.slice(6)) ? step.slice(6) : 'other'}`
  else throw new ClientError(400, 'invalid_step')
  const day = new Date().toISOString().slice(0, 10)
  await db.collection('funnel').updateOne({ _id: `demande:${day}` }, { $inc: { [key]: 1 }, $setOnInsert: { page: 'demande', day } }, { upsert: true })
  return respond(200, { ok: true })
}

/** GET /admin/funnel?days=30 — the counters, newest day first, and their totals. */
async function report(db, input) {
  const days = Math.min(365, Math.max(1, Number.parseInt(input.days, 10) || 30))
  const since = new Date(Date.now() - (days - 1) * 86400000).toISOString().slice(0, 10)
  const rows = await db.collection('funnel').find({ page: 'demande', day: { $gte: since } }).sort({ day: -1 }).toArray()
  const total = {}
  for (const row of rows) for (const [k, v] of Object.entries(row)) if (typeof v === 'number') total[k] = (total[k] || 0) + v
  return respond(200, { ok: true, days, total, rows: rows.map(({ _id, page, ...rest }) => rest) })
}

module.exports = { hit, report }
