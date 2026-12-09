/*
 * The site with test accounts, on your machine: the real functions, an in-memory database (scripts/local-db.cjs) and
 * no e-mail leaving — each e-mail is appended to local-outbox.log, links included (activation, client page).
 * Nothing touches the production database, SendGrid or Stripe; no real key is needed.
 *
 *   (cd functions/packages/site/api && npm install)
 *   npm run build
 *   npm run local          # API on :8787 and the built site on http://localhost:4173
 *
 * A test pro: sign up on /pros, then open the « Activez votre compte » link from local-outbox.log.
 * A test client: post a request on /demande, then open the /ma-demande link from local-outbox.log.
 * Admin: /admin with the key local-admin-key-0123456789abcdef (valid only here).
 */
const http = require('node:http'), path = require('node:path'), fs = require('node:fs')
const api = path.join(__dirname, '..', 'functions', 'packages', 'site', 'api')
const OUTBOX = path.join(__dirname, '..', 'local-outbox.log')
Object.assign(process.env, { MONGODB_URI: 'mongodb://fake', ADMIN_KEY: 'local-admin-key-0123456789abcdef', SENDGRID_API_KEY: 'SG.local', SENDGRID_FROM: 'youssef.seddiki@youseed.eu', OWNER_EMAIL: 'owner@example.test', SITE_URL: 'http://localhost:4173', COMPANY_LEGAL: 'YouSeed — test local', SENDGRID_EVENTS_TOKEN: 'x' })
const { db } = require('./local-db.cjs')
const dbPath = require.resolve(path.join(api, 'db.js'))
require.cache[dbPath] = { id: dbPath, filename: dbPath, loaded: true, exports: { getDb: async () => db } }
const outbox = []
const sgPath = require.resolve('@sendgrid/mail', { paths: [api] })
require.cache[sgPath] = { id: sgPath, filename: sgPath, loaded: true, exports: { setApiKey() {}, setSubstitutionWrappers() {}, send: async (m) => { const list = Array.isArray(m) ? m : [m]; for (const x of list) { outbox.push(x); fs.appendFileSync(OUTBOX, JSON.stringify({ to: x.to, subject: x.subject, text: x.text }) + '\n') } return [{ statusCode: 202, headers: {} }] } } }
const { main } = require(path.join(api, 'index.js'))
http.createServer(async (req, res) => {
  let raw = ''; req.on('data', (c) => (raw += c)); await new Promise((r) => req.on('end', r))
  const u = new URL(req.url, 'http://x'); const route = u.pathname.replace('/api/site/api', '')
  let body = {}; try { body = raw ? JSON.parse(raw) : {} } catch {}
  const q = Object.fromEntries(u.searchParams)
  try {
    const out = await main({ ...q, ...body, http: { method: req.method, path: route, headers: { ...req.headers, 'x-forwarded-for': '10.0.0.' + Math.floor(Math.random() * 250) }, queryString: u.search.slice(1) } })
    res.writeHead(out.statusCode || 200, { 'content-type': 'application/json', ...(out.headers || {}) })
    res.end(typeof out.body === 'string' ? out.body : JSON.stringify(out.body))
  } catch (e) { console.error(route, e); res.writeHead(500); res.end(JSON.stringify({ error: String(e) })) }
}).listen(8787, () => console.log('api on 8787'))
// The built site (dist/) with /api sent to the functions above.
require('./local-static.cjs').serve(path.join(__dirname, '..', 'dist'), 4173, 8787)
