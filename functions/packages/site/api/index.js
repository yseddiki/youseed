const { getDb } = require('./db')
const { ClientError, respond } = require('./shared')
const requests = require('./requests')
const partners = require('./partners')
const analysis = require('./analysis')
const prospects = require('./prospects')
const admin = require('./admin')
const crm = require('./crm')
const nurture = require('./nurture')
const callsheet = require('./callsheet')
const threads = require('./threads')
const garden = require('./garden')
const photos = require('./photos')
const social = require('./social')
const bookings = require('./bookings')
const funnel = require('./funnel')

const PUBLIC_ROUTES = {
  'POST /requests': (db, input, headers) => requests.submit(db, input, headers),
  // Anonymous counters of the request form's steps (/demande): where visitors leave.
  'POST /funnel': (db, input) => funnel.hit(db, input),
  'POST /client/analysis/checkout': (db, input, headers) => analysis.checkout(db, input, headers),
  'GET /coverage': (db, input, headers) => partners.coverage(db, input, headers),
  'POST /requests/checkout': (db, input, headers) => requests.checkout(db, input, headers),
  'POST /contact': (db, input, headers) => crm.contactForm(db, input, headers),
  'POST /pros/signup': (db, input, headers) => partners.signup(db, input, headers),
  'POST /pros/login': (db, input, headers) => partners.login(db, input, headers),
  'POST /pros/session': (db, input, headers) => partners.session(db, input, headers),
  'POST /unsubscribe': (db, input) => prospects.unsubscribe(db, input),
  'GET /pros/prefill': (db, input, headers) => prospects.prefill(db, input, headers),
  // Read by the monitoring workflow: is the site alive, are e-mails leaving?
  'GET /health': (db) => admin.health(db),
  // The client's private page: the secret link sent by e-mail (`t`) is the credential.
  'GET /client/request': (db, input) => threads.clientView(db, input),
  'POST /client/login': (db, input, headers) => requests.clientLogin(db, input, headers),
  'POST /client/messages': (db, input) => threads.clientMessage(db, input),
  'POST /client/quote': (db, input) => threads.clientQuote(db, input),
  // After declining a quote: the client asks for another pro in that pro's place.
  'POST /client/replace': (db, input) => threads.clientReplace(db, input),
  // After the job: the client's mark for the pro they chose.
  'POST /client/review': (db, input) => threads.clientReview(db, input),
  // The few reviews the admin chose to show on the home page, with the client's yes, anonymous.
  'GET /reviews': (db) => threads.featuredReviews(db),
  'POST /client/visit': (db, input) => threads.clientVisit(db, input),
  // Photos of the job, added by the client and seen by the pros who hold the request.
  'POST /client/photo': (db, input) => photos.add(db, input),
  'POST /client/photo/remove': (db, input) => photos.remove(db, input),
  'GET /client/photo': (db, input) => photos.clientPhoto(db, input),
  'POST /sendgrid/events': (db, input) => prospects.sendgridEvents(db, input),
  // Images of the posts prepared for our networks: the signed address is the credential (Metricool copies them).
  'GET /social/card': (db, input) => social.card(db, input),
  // « Le jardin de la semaine » on the home page: the same aggregated figures as the Monday post.
  'GET /network': (db) => social.network(db),
  // A call with Youssef, 12:00–14:00 Brussels time on working days (/appel). The link `t` is the credential.
  'GET /booking/slots': (db) => bookings.slots(db),
  'POST /booking': (db, input, headers) => bookings.book(db, input, headers),
  'GET /booking': (db, input) => bookings.view(db, input),
  'POST /booking/cancel': (db, input) => bookings.cancel(db, input),
}

// Signed-in pro (session token from the e-mail link).
const PRO_ROUTES = {
  'GET /pros/me': (db, input, headers) => partners.me(db, input, headers),
  'POST /pros/settings': (db, input, headers) => partners.settings(db, input, headers),
  'POST /pros/dispute': (db, input, headers) => partners.dispute(db, input, headers),
  'GET /pros/market': (db, input, headers) => partners.market(db, input, headers),
  'POST /pros/take': (db, input, headers) => partners.take(db, input, headers),
  'POST /pros/checkout': (db, input, headers) => partners.checkout(db, input, headers),
  'POST /pros/logout': (db, input, headers) => partners.logout(db, input, headers),
  // A prospect who said yes gets a prepared account; this is where they complete and activate it.
  'POST /pros/activate': (db, input, headers) => partners.activateRef(db, input, headers),
  'POST /pros/profile': (db, input, headers) => partners.profile(db, input, headers),
  // Conversation with the client, quote, and the commission once a quote is accepted.
  'POST /pros/messages': async (db, input, headers) => threads.proMessage(db, await partners.requirePro(db, headers), input),
  'GET /pros/photo': async (db, input, headers) => photos.proPhoto(db, await partners.requirePro(db, headers), input),
  // A visit on site before the quote: asked by the pro, agreed by the client, paid by the pro.
  'POST /pros/visit': async (db, input, headers) => threads.proVisit(db, await partners.requirePro(db, headers), input),
  'POST /pros/quote/smart': async (db, input, headers) => threads.proSmartQuote(db, await partners.requirePro(db, headers), input),
  'POST /pros/quote': async (db, input, headers) => threads.proQuote(db, await partners.requirePro(db, headers), input),
  'POST /pros/commission/checkout': async (db, input, headers) => threads.commissionCheckout(db, await partners.requirePro(db, headers), input),
}

// Automation: reachable with ADMIN_KEY or an agent key.
const AGENT_ROUTES = {
  'GET /admin/overview': (db, input) => admin.overview(db, input),
  'GET /admin/insights': (db, input) => prospects.insights(db, input),
  'GET /admin/requests': (db, input) => requests.list(db, input),
  'GET /admin/funnel': (db, input) => funnel.report(db, input),
  'POST /admin/requests/ingest': (db, input) => requests.ingestTender(db, input),
  'POST /admin/requests/rematch': (db) => requests.rematch(db),
  'GET /admin/analyses': (db) => analysis.pending(db),
  'POST /admin/analyses/submit': (db, input) => analysis.submit(db, input),
  'GET /admin/prospects': (db, input) => prospects.list(db, input),
  'POST /admin/prospects/ingest': (db, input) => prospects.ingest(db, input),
  'GET /admin/prospects/sources': (db, input) => prospects.sources(db, input),
  'POST /admin/prospects/send-due': (db) => prospects.sendDue(db),
  'POST /admin/prospects/replied': (db, input) => prospects.markReplied(db, input),
  'POST /admin/suppressions': (db, input) => prospects.suppress(db, input),
  'GET /admin/partners': (db) => partners.adminList(db),
  'POST /admin/partners/invite': (db, input, actor) => partners.invite(db, input, actor),
  'POST /admin/nurture/send-due': (db) => nurture.sendDue(db),
  // The morning call sheet: who Youssef phones for the requests still waiting for a pro (once a day, to him only).
  'POST /admin/calls/digest': (db) => callsheet.digest(db),
  'POST /admin/report': (db, input, actor) => crm.report(db, input, actor),
  // CRM: reading, notes, tasks, and e-mails that an agent can only draft unless
  // the admin switched replies to automatic (see crm.agentHold).
  'GET /admin/crm/summary': (db) => crm.summary(db),
  'GET /admin/crm/board': (db, input) => crm.board(db, input),
  'GET /admin/crm/contacts': (db, input) => crm.contacts(db, input),
  'GET /admin/crm/contact': (db, input) => crm.contact(db, input),
  'POST /admin/crm/contacts': (db, input, actor) => crm.saveContact(db, input, actor),
  'POST /admin/crm/merge': (db, input, actor) => crm.merge(db, input, actor),
  'POST /admin/crm/notes': (db, input, actor) => crm.addNote(db, input, actor),
  'GET /admin/crm/tasks': (db, input) => crm.listTasks(db, input),
  'POST /admin/crm/tasks': (db, input, actor) => crm.addTask(db, input, actor),
  'POST /admin/crm/tasks/done': (db, input) => crm.completeTask(db, input),
  'GET /admin/crm/emails': (db, input) => crm.listEmails(db, input),
  'POST /admin/crm/emails': (db, input, actor) => crm.composeEmail(db, input, actor),
  'GET /admin/crm/settings': (db) => crm.readSettings(db),
  // Social networks: aggregated figures by country and the images of the post (docs/agents/reseaux.md).
  'POST /admin/social/weekly': (db) => social.weekly(db),
  'POST /admin/social/spotlight': (db, input) => social.spotlight(db, input),
  // Booked calls with Youssef: read by the admin and by the reply agents (they send the /appel link).
  'GET /admin/bookings': (db, input) => bookings.adminList(db, input),
}

// Dashboard only (ADMIN_KEY): money, access, and approving what agents wrote.
const ADMIN_ROUTES = {
  'POST /admin/crm/emails/send': (db, input) => crm.sendDraft(db, input),
  'POST /admin/crm/emails/discard': (db, input) => crm.discardDraft(db, input),
  'POST /admin/crm/settings': (db, input) => crm.saveSettings(db, input),
  // Deals: conversations are private, and waiving or settling a commission is a money decision.
  'GET /admin/deals': (db) => threads.adminDeals(db),
  'GET /admin/thread': (db, input) => threads.adminThread(db, input),
  // The garden one by one: plants (requests) and nourrisseurs (active pros), with conversations and contacts.
  'GET /admin/garden/plants': (db, input) => garden.plants(db, input),
  'GET /admin/garden/plant': (db, input) => garden.plant(db, input),
  'GET /admin/garden/growers': (db, input) => garden.growers(db, input),
  'GET /admin/garden/grower': (db, input) => garden.grower(db, input),
  'POST /admin/deals/update': (db, input) => threads.adminDealUpdate(db, input),
  // Choosing which review the site shows is an editorial decision: admin only.
  'POST /admin/reviews/feature': (db, input) => threads.adminFeatureReview(db, input),
  'POST /admin/partners/update': (db, input) => partners.adminUpdate(db, input),
  'POST /admin/requests/spam': (db, input) => requests.markSpam(db, input),
  'GET /admin/disputes': (db) => admin.listDisputes(db),
  // Who to write to or call for the waiting requests: phone numbers, so not for the agents.
  'GET /admin/calls/sheet': (db) => callsheet.contacts(db),
  'POST /admin/calls/contacted': (db, input) => callsheet.markContacted(db, input),
  'POST /admin/disputes/decide': (db, input) => admin.decideDispute(db, input),
  // Calls: cancelling one writes to the contact, and opening or closing a day is a setting.
  'POST /admin/bookings/cancel': (db, input) => bookings.adminCancel(db, input),
  'POST /admin/bookings/days': (db, input) => bookings.adminDays(db, input),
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
      // `actor.by` is 'admin' or 'agent:<label>': it signs notes, tasks and e-mails.
      const actor = await admin.requireAgent(db, headers)
      return await AGENT_ROUTES[key](db, event, actor)
    }
    if (ADMIN_ROUTES[key]) {
      const actor = admin.requireAdmin(headers)
      return await ADMIN_ROUTES[key](db, event, actor)
    }
    return respond(404, { ok: false, code: 'not_found' })
  } catch (err) {
    if (err instanceof ClientError) return respond(err.statusCode, { ok: false, code: err.code })
    console.error(err)
    return respond(500, { ok: false, code: 'server_error' })
  }
}
