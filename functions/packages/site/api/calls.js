const { ObjectId } = require('mongodb')

/**
 * A short phone call to a pro when a request was given to them automatically (matching.js), through an
 * ElevenLabs voice agent (outbound call via Twilio). Off until the three variables are set:
 * ELEVENLABS_API_KEY, ELEVENLABS_AGENT_ID and ELEVENLABS_PHONE_NUMBER_ID.
 *
 * Rules (Youssef, 5 December 2026):
 * - only pros who said yes in their pro area (`callOptIn`), on the number they gave;
 * - working days, 9:00 to 18:00 Brussels time; at most one call a day per pro;
 * - the agent's first sentence says it is YouSeed's AI assistant (AI Act, art. 50) — set in the agent itself;
 * - the e-mail leaves anyway (mail.partnerLead): the call only says « a new request is waiting for you ».
 */

const COUNTRY_CODES = { be: '32', fr: '33', nl: '31', lu: '352', de: '49', at: '43', it: '39', es: '34', pt: '351', ie: '353', dk: '45', se: '46', fi: '358', pl: '48', cz: '420', sk: '421', hu: '36', ro: '40', bg: '359', gr: '30', hr: '385', si: '386', ee: '372', lv: '371', lt: '370', cy: '357', mt: '356', gb: '44', ch: '41', no: '47', is: '354', us: '1', ca: '1', au: '61' }

/** The number in E.164 (+32470…), or '' when it can't be read safely. */
function e164(phone, country) {
  const raw = String(phone || '').replace(/[\s./()-]/g, '')
  if (/^\+[1-9]\d{7,14}$/.test(raw)) return raw
  if (/^00[1-9]\d{7,14}$/.test(raw)) return `+${raw.slice(2)}`
  const code = COUNTRY_CODES[country || 'be']
  if (code && /^0\d{7,12}$/.test(raw)) return `+${code}${raw.slice(1)}`
  if (code && (country === 'us' || country === 'ca') && /^\d{10}$/.test(raw)) return `+1${raw}`
  return ''
}

function officeHours(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Brussels', weekday: 'short', hour: '2-digit', hour12: false })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  )
  const hour = Number(parts.hour)
  return !['Sat', 'Sun'].includes(parts.weekday) && hour >= 9 && hour < 18
}

function configured() {
  return Boolean(process.env.ELEVENLABS_API_KEY && process.env.ELEVENLABS_AGENT_ID && process.env.ELEVENLABS_PHONE_NUMBER_ID)
}

/** Calls the pro about a request just given to them. Never throws; logs the attempt in `calls`. */
async function leadCall(db, partner, request) {
  if (!configured() || partner.callOptIn !== true) return { called: false, why: configured() ? 'no_opt_in' : 'off' }
  if (!officeHours()) return { called: false, why: 'out_of_hours' }
  const to = e164(partner.phone, partner.country)
  if (!to) return { called: false, why: 'no_number' }
  const since = new Date(Date.now() - 20 * 3600 * 1000)
  const recent = await db.collection('calls').findOne({ partnerId: partner._id, at: { $gte: since } })
  if (recent) return { called: false, why: 'already_today' }

  const log = { _id: new ObjectId(), partnerId: partner._id, requestId: request._id, to, at: new Date(), status: 'started' }
  await db.collection('calls').insertOne(log)
  try {
    const res = await fetch('https://api.elevenlabs.io/v1/convai/twilio/outbound-call', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'xi-api-key': process.env.ELEVENLABS_API_KEY },
      body: JSON.stringify({
        agent_id: process.env.ELEVENLABS_AGENT_ID,
        agent_phone_number_id: process.env.ELEVENLABS_PHONE_NUMBER_ID,
        to_number: to,
        // What the agent may say: the company, the job and the place. Never the client's name or details.
        conversation_initiation_client_data: {
          dynamic_variables: { company: partner.company || '', request_title: request.title || '', sector: request.sector, region: request.region, language: partner.locale || 'fr' },
        },
      }),
      signal: AbortSignal.timeout(8000),
    })
    const body = await res.json().catch(() => ({}))
    await db.collection('calls').updateOne({ _id: log._id }, { $set: { status: res.ok ? 'placed' : 'failed', httpStatus: res.status, conversationId: body.conversation_id || '' } })
    // The client's page says how many pros were called for their request (a number, never who).
    if (res.ok) await db.collection('requests').updateOne({ _id: request._id }, { $inc: { calledCount: 1 } })
    return { called: res.ok }
  } catch (err) {
    await db.collection('calls').updateOne({ _id: log._id }, { $set: { status: 'failed', error: String(err && err.message).slice(0, 200) } })
    return { called: false, why: 'error' }
  }
}

module.exports = { leadCall, e164, officeHours, configured }
