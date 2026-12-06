const Stripe = require('stripe')
const { MongoClient, ObjectId } = require('mongodb')

// Deployed with `web: raw` so the body reaches us byte-for-byte: Stripe's
// signature check fails on a re-serialized JSON body.

let dbPromise = null
function getDb() {
  if (!dbPromise) {
    const client = new MongoClient(process.env.MONGODB_URI, {
      maxPoolSize: 2,
      serverSelectionTimeoutMS: 5000,
      // Optional private CA. Unset on DigitalOcean: the managed cluster's certificate validates without it.
      ...(process.env.MONGODB_CA_CERT ? { ca: process.env.MONGODB_CA_CERT } : {}),
    })
    dbPromise = client
      .connect()
      .then(() => client.db(process.env.MONGODB_DB || 'youseed'))
      .catch((err) => {
        dbPromise = null
        throw err
      })
  }
  return dbPromise
}

function readRawBody(event) {
  const http = event.http || {}
  const body = typeof http.body === 'string' ? http.body : typeof event.__ow_body === 'string' ? event.__ow_body : ''
  const isBase64 = http.isBase64Encoded === true || (http.body === undefined && event.__ow_body !== undefined)
  return isBase64 ? Buffer.from(body, 'base64') : Buffer.from(body, 'utf8')
}

/** Credits the pro's wallet once per Checkout session (unique index on stripeSessionId). */
async function creditWallet(session) {
  const meta = session.metadata || {}
  const creditCents = Number(meta.creditCents)
  if (!ObjectId.isValid(meta.partnerId) || !Number.isInteger(creditCents) || creditCents <= 0) return false
  const db = await getDb()
  const partnerId = new ObjectId(meta.partnerId)
  try {
    await db.collection('ledger').insertOne({
      partnerId,
      kind: 'topup',
      deltaCents: creditCents,
      paidCents: session.amount_subtotal || 0,
      pack: meta.pack,
      stripeSessionId: session.id,
      at: new Date(),
    })
  } catch (err) {
    if (err && err.code === 11000) return false // already credited (Stripe retries)
    throw err
  }
  await db.collection('partners').updateOne(
    { _id: partnerId },
    { $inc: { balanceCents: creditCents }, $set: { lowBalanceNotifiedAt: null, updatedAt: new Date() } },
  )
  return true
}

/**
 * Marks the commission of one deal as paid, once per Checkout session. The
 * session was created by threads.commissionCheckout with `kind: commission`.
 */
async function settleCommission(session) {
  const meta = session.metadata || {}
  if (!ObjectId.isValid(meta.partnerId) || !ObjectId.isValid(meta.matchId)) return false
  const db = await getDb()
  const partnerId = new ObjectId(meta.partnerId)
  const matchId = new ObjectId(meta.matchId)
  const now = new Date()
  try {
    await db.collection('ledger').insertOne({ partnerId, kind: 'commission_paid', deltaCents: 0, paidCents: session.amount_subtotal || 0, matchId, stripeSessionId: session.id, at: now })
  } catch (err) {
    if (err && err.code === 11000) return false // already recorded (Stripe retries)
    throw err
  }
  await db.collection('matches').updateOne({ _id: matchId, partnerId, 'deal.commissionStatus': 'due' }, { $set: { 'deal.commissionStatus': 'paid', 'deal.commissionSettledAt': now } })
  // Same sum as threads.refreshCommission: this function is deployed on its own and cannot import it.
  const [due] = await db
    .collection('matches')
    .aggregate([{ $match: { partnerId, 'deal.commissionStatus': 'due' } }, { $group: { _id: null, cents: { $sum: '$deal.commissionCents' }, since: { $min: '$deal.acceptedAt' } } }])
    .toArray()
  await db.collection('partners').updateOne({ _id: partnerId }, { $set: { commissionDueCents: due ? due.cents : 0, commissionDueSince: due ? due.since : null, updatedAt: now } })
  return true
}

/**
 * A client paid the 1 € of their request (site requests.checkout, `kind: client_fee`): it is marked `paid`, once.
 * The site's hourly run (or the rematch triggered just after) puts it into the pros' list and e-mails the client.
 */
async function settleClientFee(session) {
  const meta = session.metadata || {}
  if (!ObjectId.isValid(meta.requestId)) return false
  const db = await getDb()
  const requestId = new ObjectId(meta.requestId)
  const now = new Date()
  try {
    await db.collection('ledger').insertOne({ kind: 'client_fee', requestId, deltaCents: 0, paidCents: session.amount_total || 0, stripeSessionId: session.id, at: now })
  } catch (err) {
    if (err && err.code === 11000) return false // already recorded (Stripe retries)
    throw err
  }
  const paymentIntent = typeof session.payment_intent === 'string' ? session.payment_intent : (session.payment_intent && session.payment_intent.id) || ''
  await db.collection('requests').updateOne(
    { _id: requestId, status: 'unpaid' },
    { $set: { status: 'paid', feePaidAt: now, feePaidCents: session.amount_total || 0, feeSessionId: session.id, feePaymentIntent: paymentIntent, updatedAt: now } },
  )
  return true
}

/**
 * A client paid for the AI price analysis of their request (site analysis.checkout, `kind: client_analysis`):
 * marked `paid`, once. The site's run (triggered right after) writes the analysis.
 */
async function settleClientAnalysis(session) {
  const meta = session.metadata || {}
  if (!ObjectId.isValid(meta.requestId)) return false
  const db = await getDb()
  const requestId = new ObjectId(meta.requestId)
  const now = new Date()
  try {
    await db.collection('ledger').insertOne({ kind: 'client_analysis', requestId, deltaCents: 0, paidCents: session.amount_total || 0, stripeSessionId: session.id, at: now })
  } catch (err) {
    if (err && err.code === 11000) return false
    throw err
  }
  const paymentIntent = typeof session.payment_intent === 'string' ? session.payment_intent : (session.payment_intent && session.payment_intent.id) || ''
  await db.collection('requests').updateOne({ _id: requestId, 'analysis.status': { $in: [null, 'asked'] } }, { $set: { analysis: { status: 'paid', paidAt: now, paidCents: session.amount_total || 0, paymentIntent, tries: 0 }, updatedAt: now } })
  return true
}

/** Lets waiting requests reach the pro who just topped up or settled an overdue commission (best effort). */
async function triggerRematch() {
  const site = (process.env.SITE_URL || '').replace(/\/$/, '')
  if (!site || !process.env.ADMIN_KEY) return
  try {
    await fetch(`${site}/api/site/api/admin/requests/rematch`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.ADMIN_KEY}`, 'Content-Type': 'application/json' },
      body: '{}',
    })
  } catch (err) {
    console.error('rematch trigger failed', err)
  }
}

exports.main = async function main(event) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  const apiKey = process.env.STRIPE_SECRET_KEY
  if (!secret || !apiKey) return { statusCode: 503, body: 'not configured' }

  const headers = (event.http && event.http.headers) || {}
  const stripe = new Stripe(apiKey)
  let stripeEvent
  try {
    stripeEvent = stripe.webhooks.constructEvent(readRawBody(event), headers['stripe-signature'], secret)
  } catch (err) {
    console.error('Stripe signature check failed', err && err.message)
    return { statusCode: 400, body: 'bad signature' }
  }

  try {
    if (stripeEvent.type === 'checkout.session.completed' || stripeEvent.type === 'checkout.session.async_payment_succeeded') {
      const session = stripeEvent.data.object
      // The Stripe account is shared with other projects: their sessions reach this endpoint too.
      if (session.payment_status === 'paid' && (session.metadata || {}).app === 'youseed') {
        const kind = (session.metadata || {}).kind
        const settle = kind === 'commission' ? settleCommission : kind === 'client_fee' ? settleClientFee : kind === 'client_analysis' ? settleClientAnalysis : creditWallet
        if (await settle(session)) await triggerRematch()
      }
    }
    return { statusCode: 200, body: { received: true } }
  } catch (err) {
    console.error(err)
    return { statusCode: 500, body: 'error' } // Stripe retries
  }
}
