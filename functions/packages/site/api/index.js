const { getDb } = require('./db')
const { ClientError, respond } = require('./shared')
const requests = require('./requests')
const partners = require('./partners')
const prospects = require('./prospects')
const admin = require('./admin')

const PUBLIC_ROUTES = {
  'POST /requests': (db, input, headers) => requests.submit(db, input, headers),
  'POST /pros/signup': (db, input, headers) => partners.signup(db, input, headers),
  'POST /pros/login': (db, input, headers) => partners.login(db, input, headers),
  'POST /pros/session': (db, input, headers) => partners.session(db, input, headers),
  'POST /unsubscribe': (db, input) => prospects.unsubscribe(db, input),
  'POST /sendgrid/events': (db, input) => prospects.sendgridEvents(db, input),
}

// Signed-in pro (session token from the e-mail link).
const PRO_ROUTES = {
  'GET /pros/me': (db, input, headers) => partners.me(db, input, headers),
  'POST /pros/settings': (db, input, headers) => partners.settings(db, input, headers),
  'POST /pros/dispute': (db, input, headers) => partners.dispute(db, input, headers),
  'POST /pros/checkout': (db, input, headers) => partners.checkout(db, input, headers),
  'POST /pros/logout': (db, input, headers) => partners.logout(db, input, headers),
}

// Automation: reachable with ADMIN_KEY or an agent key.
const AGENT_ROUTES = {
  'GET /admin/overview': (db) => admin.overview(db),
  'GET /admin/insights': (db) => prospects.insights(db),
  'GET /admin/requests': (db, input) => requests.list(db, input),
  'POST /admin/requests/ingest': (db, input) => requests.ingestTender(db, input),
  'POST /admin/requests/rematch': (db) => requests.rematch(db),
  'GET /admin/prospects': (db, input) => prospects.list(db, input),
  'POST /admin/prospects/ingest': (db, input) => prospects.ingest(db, input),
  'POST /admin/prospects/send-due': (db) => prospects.sendDue(db),
  'POST /admin/prospects/replied': (db, input) => prospects.markReplied(db, input),
  'POST /admin/suppressions': (db, input) => prospects.suppress(db, input),
  'GET /admin/partners': (db) => partners.adminList(db),
}

// Dashboard only (ADMIN_KEY): money and access.
const ADMIN_ROUTES = {
  'POST /admin/partners/update': (db, input) => partners.adminUpdate(db, input),
  'POST /admin/requests/spam': (db, input) => requests.markSpam(db, input),
  'GET /admin/disputes': (db) => admin.listDisputes(db),
  'POST /admin/disputes/decide': (db, input) => admin.decideDispute(db, input),
  'GET /admin/keys': (db) => admin.listKeys(db),
  'POST /admin/keys/create': (db, input) => admin.createKey(db, input),
  'POST /admin/keys/revoke': (db, input) => admin.revokeKey(db, input),
}

exports.main = async function main(event) {
  const http = event.http || {}
  const headers = http.headers || {}
  const method = String(http.method || 'GET').toUpperCase()
  const path = '/' + String(http.path || '').replace(/^\/+|\/+$/g, '')
  const key = `${method} ${path}`

  try {
    const db = await getDb()
    if (PUBLIC_ROUTES[key]) return await PUBLIC_ROUTES[key](db, event, headers)
    if (PRO_ROUTES[key]) return await PRO_ROUTES[key](db, event, headers)
    if (AGENT_ROUTES[key]) {
      await admin.requireAgent(db, headers)
      return await AGENT_ROUTES[key](db, event)
    }
    if (ADMIN_ROUTES[key]) {
      admin.requireAdmin(headers)
      return await ADMIN_ROUTES[key](db, event)
    }
    return respond(404, { ok: false, code: 'not_found' })
  } catch (err) {
    if (err instanceof ClientError) return respond(err.statusCode, { ok: false, code: err.code })
    console.error(err)
    return respond(500, { ok: false, code: 'server_error' })
  }
}
