const { ClientError, respond, str, clientIp, throttle, maskContacts, siteUrl } = require('./shared')
const { SECTORS, REGIONS, COUNTRIES, countryOf, serviceNames, answerRows } = require('./catalog')

/**
 * The paid « analyse IA du prix » (Youssef, 6 December 2026): for ANALYSIS_CENTS, the client gets a written
 * estimate of what their job should cost — a price range, what moves it, what to ask the pros — compared with
 * the prices already on the table. Written by an AI model and said so on the page (AI Act, art. 50).
 *
 * Who writes it: the scheduled task « analyse du prix » (docs/agents/analyse-prix.md), every hour, through
 * GET /admin/analyses and POST /admin/analyses/submit — no API key to pay for. If ANTHROPIC_API_KEY is ever set,
 * the site writes it itself within a minute instead. Either way the writer never receives a name, an e-mail, a
 * phone number or an address: the description goes through `maskContacts`, the zone is the region.
 */

const ANALYSIS_CENTS = 500
const MODEL = process.env.ANALYSIS_MODEL || 'claude-haiku-5-5'
/** Hours after which Youssef is told that a paid analysis is still not written. */
const GIVE_UP_HOURS = 24

function available() {
  return Boolean(process.env.STRIPE_SECRET_KEY)
}

/** What the client's page shows. */
function shape(request) {
  const a = request.analysis
  if (a && a.status === 'done') return { status: 'done', text: a.text, at: a.doneAt }
  if (a && a.status === 'paid') return { status: 'pending' }
  return available() && request.status !== 'unpaid' && request.status !== 'dead' ? { status: 'offer', cents: ANALYSIS_CENTS } : null
}

/**
 * POST /client/analysis/checkout { t, waiver } — Stripe Checkout for the analysis. `waiver`: the client asks for
 * it to be written at once and acknowledges losing the 14-day withdrawal right once it is delivered.
 */
async function checkout(db, input, headers) {
  await throttle(db, `analysis-pay:${clientIp(headers)}`, 10)
  const token = str(input.t, 100, { required: true })
  if (input.waiver !== true) throw new ClientError(400, 'waiver_required')
  const request = await db.collection('requests').findOne({ clientToken: token })
  if (!request) throw new ClientError(400, 'invalid_link')
  if (!available()) throw new ClientError(503, 'payments_unavailable')
  if (request.analysis && ['paid', 'done'].includes(request.analysis.status)) throw new ClientError(400, 'already_decided')
  await db.collection('requests').updateOne({ _id: request._id }, { $set: { analysis: { status: 'asked', waiverAt: new Date() } } })
  const Stripe = require('stripe')
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
  const names = { fr: 'YouSeed — analyse IA du prix', nl: 'YouSeed — AI-prijsanalyse', en: 'YouSeed — AI price analysis' }
  const meta = { app: 'youseed', kind: 'client_analysis', requestId: String(request._id) }
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    locale: request.locale,
    customer_email: request.email,
    line_items: [{ quantity: 1, price_data: { currency: 'eur', unit_amount: ANALYSIS_CENTS, tax_behavior: 'inclusive', product_data: { name: names[request.locale] || names.fr } } }],
    automatic_tax: { enabled: process.env.STRIPE_AUTOMATIC_TAX === 'true' },
    metadata: meta,
    payment_intent_data: { metadata: meta },
    success_url: siteUrl(`/ma-demande?t=${encodeURIComponent(request.clientToken)}&analyse=1`),
    cancel_url: siteUrl(`/ma-demande?t=${encodeURIComponent(request.clientToken)}`),
  })
  return respond(200, { ok: true, url: session.url })
}

/** How a smart quote is written: the pro's own words to the client, about what their price covers. */
const QUOTE_SYSTEM = `You write the text of a quote for a professional on YouSeed, in the language given with the item, addressed politely to the client, in the professional's voice ("we"), 90 to 170 words, plain text without markdown symbols.
Say what the price covers for this job, drawn only from the client's request and the professional's notes: the work in the order it is done, and the usual supplies for it. Then one sentence on what is not included or assumed, and say that the price is excluding VAT and subject to confirmation after a visit on site.
Never invent a brand, a date, a duration, a warranty, a certification, a regulation or a subsidy the notes do not give. Never mention names, addresses or contact details. Do not restate the amount.`

const LANG = { fr: 'French', nl: 'Dutch', en: 'English' }

/** The text sent to the model: the job, the zone and the prices received — nothing that identifies anyone. */
function brief(request, quotes) {
  const sector = SECTORS[request.sector]
  const country = request.country || countryOf(request.region)
  const lines = [
    `Trade: ${sector ? sector.name.en : request.sector}`,
    `Country: ${(COUNTRIES[country] && COUNTRIES[country].name && COUNTRIES[country].name.en) || country}`,
    `Region: ${(REGIONS[request.region] && REGIONS[request.region].name && (REGIONS[request.region].name.en || REGIONS[request.region].name.fr)) || request.region}`,
    `Client type: ${request.requesterType || 'particulier'}`,
    `Timing: ${request.timing || 'unknown'}`,
    request.budget ? `Budget the client mentioned: ${maskContacts(String(request.budget)).text}` : '',
    request.services && request.services.length ? `Services ticked: ${serviceNames(request.sector, request.services, 'en').join(', ')}` : '',
    request.details && Object.keys(request.details).length ? `Answers: ${answerRows(request.sector, request.details, 'en').map(([q, a]) => `${q}: ${a}`).join('; ')}` : '',
    `Description: ${maskContacts(String(request.description || '')).text.slice(0, 1500)}`,
    quotes.length ? `Prices received so far, excl. VAT: ${quotes.map((q) => `${(q / 100).toFixed(0)} EUR`).join(', ')}` : 'No price received yet.',
  ]
  return lines.filter(Boolean).join('\n')
}

const SYSTEM = (lang) => `You help a client of YouSeed, a marketplace that connects clients with local professionals, judge what a job should cost.
Write in ${lang}, addressing the client directly and plainly, in at most 280 words, as plain text without markdown symbols.
Structure, each part starting on its own line with a short label followed by a colon:
1. A realistic price range excluding VAT for this job in this country and region, in euros, with the main assumption behind it.
2. The three or four things that move the price most for this job.
3. If prices were received: how they sit against the range (low, in line, high) and what could explain it. If none: say what a fair first quote would look like.
4. Three precise questions to ask the professionals before accepting.
Be honest about uncertainty: this is an estimate from a short description, not a quote, and a site visit can change it. Never invent a regulation, a subsidy amount or a company. Never mention or guess names, addresses or contact details.`

async function write(request, quotes) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: MODEL, max_tokens: 900, system: SYSTEM(LANG[request.locale] || 'French'), messages: [{ role: 'user', content: brief(request, quotes) }] }),
    signal: AbortSignal.timeout(40000),
  })
  if (!res.ok) throw new Error(`model ${res.status}`)
  const body = await res.json()
  const text = (body.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('\n').trim()
  if (text.length < 80) throw new Error('empty analysis')
  return maskContacts(text.slice(0, 4000)).text
}

/** Hourly (and right after a payment): writes the analyses that were paid, and keeps trying until each one is. */
async function run(db) {
  const requests = db.collection('requests')
  const due = await requests.find({ 'analysis.status': 'paid' }).limit(10).toArray()
  let done = 0
  for (const request of due) {
    if (!process.env.ANTHROPIC_API_KEY) {
      // No key: the scheduled task writes it. Youssef is told once if it is still waiting after a day.
      await lateNotice(db, request, 'la tâche planifiée « analyse du prix » ne l’a pas encore rédigée')
      continue
    }
    try {
      const matches = await db.collection('matches').find({ requestId: request._id, 'quote.status': { $in: ['pending', 'accepted'] } }).project({ quote: 1 }).toArray()
      const text = await write(request, matches.map((m) => m.quote.amountCents))
      await requests.updateOne({ _id: request._id, 'analysis.status': 'paid' }, { $set: { 'analysis.status': 'done', 'analysis.text': text, 'analysis.doneAt': new Date(), 'analysis.model': MODEL } })
      done++
    } catch (err) {
      console.error('analysis failed', err && err.message)
      await requests.updateOne({ _id: request._id }, { $inc: { 'analysis.tries': 1 } })
      // No refund (Youssef, 6 December 2026): the analysis stays owed and is tried again every hour. After a
      // day without success Youssef is told once, so that a client is never left paying for nothing.
      await lateNotice(db, request, `le modèle n’a pas répondu (${String(err && err.message).slice(0, 120)})`)
    }
  }
  return { done }
}

async function lateNotice(db, request, why) {
  const old = request.analysis.paidAt && new Date(request.analysis.paidAt).getTime() < Date.now() - GIVE_UP_HOURS * 3600 * 1000
  if (!old || request.analysis.alertedAt) return
  await db.collection('requests').updateOne({ _id: request._id }, { $set: { 'analysis.alertedAt': new Date() } })
  await require('./mail')
    .ownerNotice({ subject: 'Analyse IA payée mais pas livrée', title: 'Une analyse IA attend depuis 24 h', blocks: [`${request.title || request.sector} — ${request.region}`, `Le client a payé, mais ${why}. Vérifie que la tâche planifiée tourne bien.`] })
    .catch(() => undefined)
}

/** GET /admin/analyses — for the scheduled task: the analyses paid and not written yet, as anonymous briefs. */
async function pending(db) {
  const due = await db.collection('requests').find({ 'analysis.status': 'paid' }).sort({ 'analysis.paidAt': 1 }).limit(20).toArray()
  const items = []
  for (const request of due) {
    const matches = await db.collection('matches').find({ requestId: request._id, 'quote.status': { $in: ['pending', 'accepted'] } }).project({ quote: 1 }).toArray()
    items.push({ id: String(request._id), language: LANG[request.locale] || 'French', formal: Boolean(request.requesterType && request.requesterType !== 'particulier'), brief: brief(request, matches.map((m) => m.quote.amountCents)) })
  }
  // Smart quotes pros paid for: the price is theirs, the text about what it covers is to be written.
  const smart = await db.collection('matches').find({ 'smartQuote.status': 'paid' }).sort({ 'smartQuote.paidAt': 1 }).limit(20).toArray()
  const quotes = []
  for (const match of smart) {
    const [request, partner] = await Promise.all([db.collection('requests').findOne({ _id: match.requestId }), db.collection('partners').findOne({ _id: match.partnerId })])
    if (!request || !partner) continue
    quotes.push({
      id: String(match._id),
      language: LANG[partner.locale] || LANG[request.locale] || 'French',
      brief: `${brief(request, [])}\nThe professional's price, excl. VAT: ${(match.smartQuote.amountCents / 100).toFixed(0)} EUR\nThe professional's own notes: ${match.smartQuote.hints || 'none'}`,
    })
  }
  return respond(200, { ok: true, instructions: SYSTEM('the language given with each item'), analyses: items, quoteInstructions: QUOTE_SYSTEM, quotes })
}

/** POST /admin/analyses/submit { id, text } — the scheduled task hands in one analysis; contact details are masked. */
async function submit(db, input) {
  const { ObjectId } = require('mongodb')
  if (typeof input.id !== 'string' || !ObjectId.isValid(input.id)) throw new ClientError(400, 'invalid_id')
  const text = str(input.text, 4000, { required: true })
  if (input.kind === 'quote') {
    if (text.length < 120) throw new ClientError(400, 'too_short')
    const ok = await require('./threads').deliverSmartQuote(db, new ObjectId(input.id), text.slice(0, 2000))
    if (!ok) throw new ClientError(404, 'not_found')
    return respond(200, { ok: true })
  }
  if (text.length < 200) throw new ClientError(400, 'too_short')
  const res = await db.collection('requests').updateOne({ _id: new ObjectId(input.id), 'analysis.status': 'paid' }, { $set: { 'analysis.status': 'done', 'analysis.text': maskContacts(text).text, 'analysis.doneAt': new Date(), 'analysis.model': 'scheduled-task' } })
  if (!res.matchedCount) throw new ClientError(404, 'not_found')
  return respond(200, { ok: true })
}

module.exports = { pending, submit, checkout, run, shape, available, brief, ANALYSIS_CENTS }
