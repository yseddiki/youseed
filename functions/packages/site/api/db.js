const { MongoClient } = require('mongodb')

// Cached across warm invocations of the same container: a fresh connection on
// every request would exhaust the cluster's connection limit.
let dbPromise = null

/** Optional private CA. Unset on DigitalOcean: the managed cluster's certificate validates without it. */
function caOption() {
  return process.env.MONGODB_CA_CERT ? { ca: process.env.MONGODB_CA_CERT } : {}
}

async function connect() {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('MONGODB_URI is not configured.')
  const client = new MongoClient(uri, { maxPoolSize: 5, serverSelectionTimeoutMS: 5000, ...caOption() })
  await client.connect()
  const db = client.db(process.env.MONGODB_DB || 'youseed')
  await ensureIndexes(db)
  return db
}

async function ensureIndexes(db) {
  // The first version indexed two array fields together (sectors and regions),
  // which MongoDB refuses on insert (« cannot index parallel arrays ») — every
  // pro signup failed. Remove it wherever it was created.
  await db.collection('partners').dropIndex('status_1_sectors_1_regions_1').catch(() => {})
  await Promise.all([
    db.collection('requests').createIndex({ createdAt: -1 }),
    db.collection('requests').createIndex({ sector: 1, region: 1, status: 1 }),
    db.collection('requests').createIndex({ sourceUrl: 1 }, { unique: true, partialFilterExpression: { sourceUrl: { $type: 'string' } } }),
    db.collection('partners').createIndex({ email: 1 }, { unique: true }),
    db.collection('partners').createIndex({ domain: 1 }),
    // One array field per index: the region is filtered on the few pros a sector has.
    db.collection('partners').createIndex({ status: 1, sectors: 1 }),
    db.collection('matches').createIndex({ requestId: 1, partnerId: 1 }, { unique: true }),
    db.collection('matches').createIndex({ partnerId: 1, createdAt: -1 }),
    db.collection('ledger').createIndex({ partnerId: 1, at: -1 }),
    db.collection('ledger').createIndex({ stripeSessionId: 1 }, { unique: true, partialFilterExpression: { stripeSessionId: { $type: 'string' } } }),
    db.collection('pro_tokens').createIndex({ hash: 1 }, { unique: true }),
    db.collection('pro_tokens').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection('prospects').createIndex({ domain: 1 }, { unique: true }),
    db.collection('prospects').createIndex({ status: 1, nextSendAt: 1 }),
    db.collection('prospects').createIndex({ unsubToken: 1 }, { unique: true }),
    db.collection('callees').createIndex({ domain: 1 }, { unique: true }),
    db.collection('callees').createIndex({ sector: 1, region: 1 }),
    db.collection('suppressions').createIndex({ email: 1 }, { unique: true }),
    db.collection('suppressions').createIndex({ domain: 1 }),
    db.collection('agent_keys').createIndex({ hash: 1 }, { unique: true }),
    // Conversations between a pro and a client, and the client's private link.
    db.collection('messages').createIndex({ matchId: 1, at: 1 }),
    db.collection('requests').createIndex({ clientToken: 1 }, { unique: true, partialFilterExpression: { clientToken: { $type: 'string' } } }),
    db.collection('matches').createIndex({ partnerId: 1, 'deal.commissionStatus': 1 }),
    // CRM: journal of every e-mail sent, notes, tasks, contacts that exist only in the CRM.
    db.collection('emails').createIndex({ to: 1, createdAt: -1 }),
    db.collection('emails').createIndex({ status: 1, createdAt: -1 }),
    db.collection('crm_notes').createIndex({ email: 1, at: -1 }),
    db.collection('crm_tasks').createIndex({ doneAt: 1, dueAt: 1 }),
    db.collection('crm_tasks').createIndex({ email: 1 }),
    db.collection('crm_contacts').createIndex({ email: 1 }, { unique: true }),
    // Calls with Youssef: one person per slot.
    db.collection('bookings').createIndex({ start: 1 }, { unique: true, partialFilterExpression: { status: 'booked' } }),
    db.collection('bookings').createIndex({ tokenHash: 1 }),
    db.collection('bookings').createIndex({ email: 1, start: -1 }),
    db.collection('throttle').createIndex({ createdAt: 1 }, { expireAfterSeconds: 900 }),
  ])
}

function getDb() {
  if (!dbPromise) {
    dbPromise = connect().catch((err) => {
      // Let the next invocation retry instead of caching the failure forever.
      dbPromise = null
      throw err
    })
  }
  return dbPromise
}

module.exports = { getDb }
