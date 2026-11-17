const { MongoClient } = require('mongodb')

// Cached across warm invocations of the same container: a fresh connection on
// every request would exhaust the cluster's connection limit.
let dbPromise = null

async function connect() {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('MONGODB_URI is not configured.')
  const client = new MongoClient(uri, { maxPoolSize: 5, serverSelectionTimeoutMS: 5000 })
  await client.connect()
  const db = client.db(process.env.MONGODB_DB || 'youseed')
  await ensureIndexes(db)
  return db
}

async function ensureIndexes(db) {
  await Promise.all([
    db.collection('requests').createIndex({ createdAt: -1 }),
    db.collection('requests').createIndex({ sector: 1, region: 1, status: 1 }),
    db.collection('requests').createIndex({ sourceUrl: 1 }, { unique: true, partialFilterExpression: { sourceUrl: { $type: 'string' } } }),
    db.collection('partners').createIndex({ email: 1 }, { unique: true }),
    db.collection('partners').createIndex({ domain: 1 }),
    db.collection('partners').createIndex({ status: 1, sectors: 1, regions: 1 }),
    db.collection('matches').createIndex({ requestId: 1, partnerId: 1 }, { unique: true }),
    db.collection('matches').createIndex({ partnerId: 1, createdAt: -1 }),
    db.collection('ledger').createIndex({ partnerId: 1, at: -1 }),
    db.collection('ledger').createIndex({ stripeSessionId: 1 }, { unique: true, partialFilterExpression: { stripeSessionId: { $type: 'string' } } }),
    db.collection('pro_tokens').createIndex({ hash: 1 }, { unique: true }),
    db.collection('pro_tokens').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection('prospects').createIndex({ domain: 1 }, { unique: true }),
    db.collection('prospects').createIndex({ status: 1, nextSendAt: 1 }),
    db.collection('prospects').createIndex({ unsubToken: 1 }, { unique: true }),
    db.collection('suppressions').createIndex({ email: 1 }, { unique: true }),
    db.collection('suppressions').createIndex({ domain: 1 }),
    db.collection('agent_keys').createIndex({ hash: 1 }, { unique: true }),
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
