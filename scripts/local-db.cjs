// In-memory stand-in for the MongoDB driver, for local tests only (scripts/local-api.cjs): no real data, nothing kept
// after the process stops. Built on mingo (queries, updates, aggregation). Covers what the functions use; it is not
// MongoDB — the real check stays scripts/agents-e2e.cjs against a real server.
const path = require('node:path')
const { ObjectId } = require(require.resolve('mongodb', { paths: [path.join(__dirname, '..', 'functions', 'packages', 'site', 'api')] }))
const mingo = require('mingo')
const TAG = '\u0001'
const isOid = (v) => v && typeof v === 'object' && v._bsontype === 'ObjectId'
function enc(v) {
  if (isOid(v)) return TAG + v.toHexString()
  if (v instanceof Date || v instanceof RegExp || Buffer.isBuffer(v) || v == null || typeof v !== 'object') return v
  if (v._bsontype === 'Binary') return Buffer.from(v.buffer)
  if (Array.isArray(v)) return v.map(enc)
  const o = {}; for (const k of Object.keys(v)) if (v[k] !== undefined) o[k] = enc(v[k]); return o
}
function dec(v) {
  if (typeof v === 'string' && v.length === 25 && v[0] === TAG) return new ObjectId(v.slice(1))
  if (v instanceof Date || v instanceof RegExp || Buffer.isBuffer(v) || v == null || typeof v !== 'object') return v
  if (Array.isArray(v)) return v.map(dec)
  const o = {}; for (const k of Object.keys(v)) o[k] = dec(v[k]); return o
}
const clone = (d) => dec(enc(d))
const store = {}
const coll = (n) => (store[n] ||= [])
const opts = { collectionResolver: (n) => coll(n), useStrictMode: false }
class Cursor {
  constructor(get) { this.get = get; this._sort = null; this._skip = 0; this._limit = 0; this._proj = null }
  sort(s) { this._sort = s; return this } skip(n) { this._skip = n; return this } limit(n) { this._limit = n; return this }
  project(p) { this._proj = p; return this }
  async toArray() { let c = this.get(this._proj); if (this._sort) c = c.sort(this._sort); if (this._skip) c = c.skip(this._skip); if (this._limit) c = c.limit(this._limit); return c.all().map(dec) }
  async next() { return (await this.toArray())[0] || null }
  [Symbol.asyncIterator]() { let i = 0, arr; return { next: async () => { arr ||= await this.toArray(); return i < arr.length ? { value: arr[i++], done: false } : { done: true } } } }
}
function applyUpdate(doc, update, isInsert) {
  if (Array.isArray(update)) { const out = mingo.aggregate([doc], update, opts)[0]; for (const k of Object.keys(doc)) delete doc[k]; Object.assign(doc, out); return }
  const u = { ...update }; const soi = u.$setOnInsert; delete u.$setOnInsert
  if (isInsert && soi) u.$set = { ...(u.$set || {}), ...soi }
  if (Object.keys(u).length) mingo.update(doc, enc(u), undefined, undefined, { cloneMode: 'deep', queryOptions: opts })
}
function seedFromFilter(filter) { const d = {}; for (const [k, v] of Object.entries(filter || {})) if (!k.startsWith('$') && (v == null || typeof v !== 'object' || isOid(v) || v instanceof Date)) setPath(d, k, v); return d }
function setPath(o, p, v) { const ks = p.split('.'); let c = o; for (const k of ks.slice(0, -1)) c = c[k] ||= {}; c[ks.at(-1)] = v }
class Collection {
  constructor(n) { this.n = n } get docs() { return coll(this.n) }
  q(f) { return new mingo.Query(enc(f || {}), opts) }
  find(f, o = {}) { const c = new Cursor((p) => mingo.find(this.docs, enc(f || {}), p || o.projection, opts)); if (o.sort) c.sort(o.sort); if (o.limit) c.limit(o.limit); if (o.skip) c.skip(o.skip); return c }
  async findOne(f, o = {}) { return (await this.find(f, o).limit(1).toArray())[0] || null }
  async countDocuments(f) { return mingo.find(this.docs, enc(f || {}), undefined, opts).all().length }
  async estimatedDocumentCount() { return this.docs.length }
  async distinct(k, f) { return [...new Set((await this.find(f).toArray()).flatMap((d) => [].concat(k.split('.').reduce((a, x) => a?.[x], d))).filter((x) => x !== undefined).map((x) => JSON.stringify(enc(x))))].map((s) => dec(JSON.parse(s))) }
  aggregate(p) { const self = this; return { toArray: async () => mingo.aggregate(self.docs, enc(p), opts).map(dec), [Symbol.asyncIterator]() { let a, i = 0; return { next: async () => { a ||= mingo.aggregate(self.docs, enc(p), opts).map(dec); return i < a.length ? { value: a[i++], done: false } : { done: true } } } } } }
  checkUnique(doc, except) { const uniq = { partners: ['email'], prospects: ['domain'], matches: ['requestId|partnerId'], suppressions: ['email'], crm_contacts: ['email'], agent_keys: ['hash'], pro_tokens: ['hash'], callees: ['domain'] }[this.n] || []
    for (const key of uniq) { const ks = key.split('|'); if (ks.some((k) => doc[k] == null)) continue; if (this.docs.some((d) => d !== except && ks.every((k) => JSON.stringify(d[k]) === JSON.stringify(doc[k])))) { const e = new Error('E11000 duplicate key'); e.code = 11000; throw e } } }
  async insertOne(d) { if (!d._id) d._id = new ObjectId(); const e = enc(d); this.checkUnique(e); this.docs.push(e); return { acknowledged: true, insertedId: d._id } }
  async insertMany(ds) { for (const d of ds) await this.insertOne(d); return { insertedCount: ds.length } }
  match(f) { const q = this.q(f); return this.docs.filter((d) => q.test(d)) }
  async updateOne(f, u, o = {}) { const [d] = o.sort ? mingo.find(this.match(f), {}, undefined, opts).sort(o.sort).all() : this.match(f)
    if (d) { const before = JSON.stringify(d); const copy = JSON.parse(JSON.stringify(enc(dec(d)))); applyUpdate(d, u, false); try { this.checkUnique(d, d) } catch (e) { Object.assign(d, copy); throw e } return { matchedCount: 1, modifiedCount: before === JSON.stringify(d) ? 0 : 1, upsertedId: null } }
    if (o.upsert) { const nd = enc(seedFromFilter(f)); applyUpdate(nd, u, true); if (!nd._id) nd._id = enc(new ObjectId()); this.checkUnique(nd); this.docs.push(nd); return { matchedCount: 0, modifiedCount: 0, upsertedId: dec(nd._id), upsertedCount: 1 } }
    return { matchedCount: 0, modifiedCount: 0, upsertedId: null } }
  async updateMany(f, u) { const ds = this.match(f); for (const d of ds) applyUpdate(d, u, false); return { matchedCount: ds.length, modifiedCount: ds.length } }
  async replaceOne(f, r, o = {}) { const [d] = this.match(f); if (d) { const id = d._id; for (const k of Object.keys(d)) delete d[k]; Object.assign(d, enc(r), { _id: id }); return { matchedCount: 1 } } if (o.upsert) { await this.insertOne(r); return { upsertedCount: 1 } } return { matchedCount: 0 } }
  async findOneAndUpdate(f, u, o = {}) { let [d] = o.sort ? mingo.find(this.match(f), {}, undefined, opts).sort(o.sort).all() : this.match(f); let before = d && dec(d)
    if (d) applyUpdate(d, u, false); else if (o.upsert) { d = enc(seedFromFilter(f)); applyUpdate(d, u, true); if (!d._id) d._id = enc(new ObjectId()); this.docs.push(d) } else return o.includeResultMetadata ? { value: null } : null
    const out = o.returnDocument === 'after' ? dec(d) : before || null; return o.includeResultMetadata ? { value: out } : out }
  async findOneAndDelete(f) { const [d] = this.match(f); if (!d) return null; this.docs.splice(this.docs.indexOf(d), 1); return dec(d) }
  async deleteOne(f) { const [d] = this.match(f); if (d) this.docs.splice(this.docs.indexOf(d), 1); return { deletedCount: d ? 1 : 0 } }
  async deleteMany(f) { const ds = this.match(f); store[this.n] = this.docs.filter((d) => !ds.includes(d)); return { deletedCount: ds.length } }
  async createIndex() { return 'ok' } async dropIndex() { return 'ok' } async drop() { store[this.n] = [] }
}
const db = { collection: (n) => new Collection(n), dropDatabase: async () => { for (const k of Object.keys(store)) delete store[k] }, _store: store }
module.exports = { db, dec }
