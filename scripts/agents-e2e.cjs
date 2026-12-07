/*
 * End-to-end check of everything the agents call, against a real MongoDB and
 * with SendGrid replaced by an in-memory outbox (no e-mail leaves).
 *
 *   docker run -d --rm -p 27017:27017 mongo:7
 *   (cd functions/packages/site/api && npm install)
 *   node scripts/agents-e2e.cjs
 *
 * It uses its own database (youseed_e2e_<time>) and drops it at the end.
 */
const path = require('node:path')
const api = path.join(__dirname, '..', 'functions', 'packages', 'site', 'api')

process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017'
process.env.MONGODB_DB = `youseed_e2e_${Date.now()}`
process.env.ADMIN_KEY = 'e2e-admin-key-0123456789abcdef'
process.env.SENDGRID_API_KEY = 'SG.e2e'
process.env.SENDGRID_FROM = 'youssef.seddiki@youseed.eu'
process.env.OWNER_EMAIL = 'youssef.seddiki@youseed.eu'
process.env.SITE_URL = 'https://youseed.eu'
process.env.SENDGRID_EVENTS_TOKEN = 'e2e-events-token'
process.env.PROSPECT_DAILY_CAP = '3'
process.env.COMPANY_LEGAL = 'YouSeed — test'

// SendGrid stub: every message lands here instead of leaving.
const outbox = []
const sgPath = require.resolve('@sendgrid/mail', { paths: [api] })
require.cache[sgPath] = { id: sgPath, filename: sgPath, loaded: true, exports: { setApiKey() {}, send: async (m) => void outbox.push(m) } }

const { main } = require(path.join(api, 'index.js'))
const { getDb } = require(path.join(api, 'db.js'))

let failures = 0
function check(label, ok, detail) {
  if (!ok) failures += 1
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${label}${ok || detail === undefined ? '' : ` → ${JSON.stringify(detail)}`}`)
}

let ip = 0
async function call(method, route, { key, body = {}, headers = {} } = {}) {
  const res = await main({
    ...body,
    http: { method, path: route, headers: { ...(key ? { authorization: `Bearer ${key}` } : {}), 'x-forwarded-for': `10.0.0.${(ip += 1)}`, ...headers } },
  })
  return { status: res.statusCode, ...res.body }
}
const mailsTo = (to) => outbox.filter((m) => m.to === to)
const textOf = (m) => `${m.subject}\n${m.text}\n${m.html || ''}`

async function run() {
  const db = await getDb()
  const ADMIN = process.env.ADMIN_KEY

  console.log('\n1. Clés et droits')
  const created = await call('POST', '/admin/keys/create', { key: ADMIN, body: { label: 'agent-prospection' } })
  const AGENT = created.key
  check('l’admin crée une clé agent', created.ok && AGENT.startsWith('ysk_'), created)
  check('sans clé : refusé', (await call('GET', '/admin/insights')).status === 401)
  check('clé inventée : refusée', (await call('GET', '/admin/insights', { key: 'ysk_nope' })).status === 401)
  for (const [method, route] of [['POST', '/admin/partners/update'], ['POST', '/admin/keys/create'], ['POST', '/admin/crm/settings'], ['POST', '/admin/crm/emails/send'], ['POST', '/admin/deals/update'], ['GET', '/admin/thread']]) {
    check(`un agent n’a pas accès à ${route}`, (await call(method, route, { key: AGENT })).status === 401)
  }

  console.log('\n2. Agent de prospection (pros)')
  const insights = await call('GET', '/admin/insights', { key: AGENT })
  const sectors = [...new Set(insights.cells.map((c) => c.sector))]
  check('insights : une cellule par secteur × province', insights.ok && insights.cells.length === sectors.length * 11, insights.cells && insights.cells.length)
  check('insights : les 10 marchés y sont', sectors.length === 10, sectors)
  check('insights : un marché vide a un gap positif', insights.cells.every((c) => c.gap > 0))

  const ingest = await call('POST', '/admin/prospects/ingest', {
    key: AGENT,
    body: {
      items: [
        { company: 'Toits Dupont', email: 'info@toits-dupont.be', website: 'https://toits-dupont.be', sector: 'toiture', region: 'liege', city: 'Liège', source: 'https://toits-dupont.be/contact' },
        { company: 'Net & Clair', email: 'contact@netclair.be', sector: 'nettoyage', region: 'bruxelles', source: 'https://netclair.be' },
        { company: 'Boulangerie Martin', email: 'info@boulangerie-martin.be', sector: 'traiteur', region: 'bruxelles' },
        { company: 'Zon BV', email: 'offerte@zonbv.be', sector: 'panneaux-solaires', region: 'antwerpen' },
        { company: 'Jean Privé', email: 'jean.dupont@toiture-jd.be', sector: 'toiture', region: 'namur' },
        { company: 'Gmail', email: 'boulangerie.x@gmail.com', sector: 'traiteur', region: 'namur' },
        { company: 'Mauvais secteur', email: 'info@autre.be', sector: 'cybersecurite', region: 'namur' },
        { company: 'Toits Dupont bis', email: 'contact@toits-dupont.be', sector: 'toiture', region: 'liege' },
      ],
    },
  })
  const results = Object.fromEntries(ingest.results.map((r) => [r.email, r.result]))
  check('adresses génériques ajoutées (4)', ingest.results.filter((r) => r.result === 'added').length === 4, results)
  check('adresse nominative refusée', results['jean.dupont@toiture-jd.be'] === 'rejected:not_generic_address', results)
  check('adresse Gmail nominative refusée', results['boulangerie.x@gmail.com'] === 'rejected:not_generic_address', results)
  check('secteur inconnu refusé', results['info@autre.be'] === 'rejected:invalid_choice', results)
  check('même entreprise : doublon', results['contact@toits-dupont.be'] === 'duplicate', results)

  // Téléphone seul : pour la liste d’appels, jamais d’e-mail.
  const calls = await call('POST', '/admin/prospects/ingest', {
    key: AGENT,
    body: {
      items: [
        { company: 'Serrurerie Brux SRL', phone: '+32 2 123 45 67', website: 'https://www.serrurerie-brux.be', sector: 'serrurerie', region: 'bruxelles', source: 'https://www.serrurerie-brux.be/contact' },
        { company: 'Serrure Surtaxe SRL', phone: '0903 12 345', website: 'https://surtaxe.be', sector: 'serrurerie', region: 'bruxelles' },
        { company: 'Sans Site SRL', phone: '+32 2 765 43 21', sector: 'plomberie', region: 'bruxelles' },
        { company: 'Toits Dupont', phone: '+32 4 222 33 44', website: 'https://toits-dupont.be', sector: 'toiture', region: 'liege' },
      ],
    },
  })
  const byCo = Object.fromEntries(calls.results.map((r) => [r.company, r.result]))
  check('téléphone seul : ajouté pour la liste d’appels', byCo['Serrurerie Brux SRL'] === 'added_call_only', byCo)
  check('numéro surtaxé refusé', byCo['Serrure Surtaxe SRL'] === 'rejected:premium_number', byCo)
  check('téléphone seul sans site refusé', byCo['Sans Site SRL'] === 'rejected:website_required', byCo)
  check('téléphone d’un prospect connu : complète la fiche', byCo['Toits Dupont'] === 'duplicate' && (await db.collection('prospects').findOne({ domain: 'toits-dupont.be' })).phone === '+32 4 222 33 44', byCo)
  check('téléphone seul : rien dans la file d’envoi', !(await db.collection('prospects').findOne({ domain: 'serrurerie-brux.be' })))

  const known = await call('GET', '/admin/crm/contacts', { key: AGENT, body: { q: 'toits-dupont' } })
  check('le CRM retrouve le prospect', known.ok && known.contacts.length === 1, known)

  await db.collection('prospects').updateMany({}, { $set: { nextSendAt: new Date(Date.now() - 1000) } })
  const weekend = [0, 6].includes(new Date().getDay())
  const first = await call('POST', '/admin/prospects/send-due', { key: AGENT })
  if (weekend) {
    check('week-end : aucun envoi', first.sent === 0 && first.skipped === 'weekend', first)
    console.log('       (week-end : la suite des envois de prospection n’est pas testée aujourd’hui)')
  } else {
    check('envoi plafonné à PROSPECT_DAILY_CAP (3)', first.sent === 3, first)
    check('second appel le même jour : plafond atteint', (await call('POST', '/admin/prospects/send-due', { key: AGENT })).skipped === 'daily_cap')
    const m = mailsTo('info@toits-dupont.be')[0]
    check('e-mail de prospection parti', Boolean(m), outbox.map((x) => x.to))
    check('lien d’inscription pré-rempli (secteur, région)', /\/pros\?s=toiture&r=liege/.test(textOf(m)))
    check('lien de désinscription présent', /desinscription\?t=/.test(textOf(m)))
    check('objet de moins de 40 caractères', m.subject.length < 40, m.subject)
    check('en-tête List-Unsubscribe', Boolean(m.headers && m.headers['List-Unsubscribe']), m.headers)

    // Follow-up: due after five days, then never again.
    process.env.PROSPECT_DAILY_CAP = '50'
    await db.collection('prospects').updateMany({ status: 'contacted' }, { $set: { nextSendAt: new Date(Date.now() - 1000) } })
    await call('POST', '/admin/prospects/send-due', { key: AGENT })
    check('relance : deuxième e-mail', mailsTo('info@toits-dupont.be').length === 2, mailsTo('info@toits-dupont.be').length)
    await db.collection('prospects').updateMany({}, { $set: { lastSentAt: new Date(Date.now() - 9 * 24 * 3600 * 1000) } })
    const third = await call('POST', '/admin/prospects/send-due', { key: AGENT })
    check('jamais de troisième e-mail', third.sent === 0 && mailsTo('info@toits-dupont.be').length === 2, third)
  }
  const free = await call('POST', '/admin/crm/emails', { key: AGENT, body: { to: 'info@toits-dupont.be', subject: 'Encore nous', body: 'Un troisième message.' } })
  check('le CRM refuse d’écrire à un prospect qui n’a pas répondu', free.status === 400, free)

  console.log('\n3. Désinscription, rebonds, liste d’opposition')
  const zon = await db.collection('prospects').findOne({ email: 'offerte@zonbv.be' })
  await call('POST', '/unsubscribe', { body: { t: zon.unsubToken } })
  check('désinscription en un clic', (await db.collection('prospects').findOne({ _id: zon._id })).status === 'unsubscribed')
  const again = await call('POST', '/admin/prospects/ingest', { key: AGENT, body: { company: 'Zon BV', email: 'info@zonbv.be', sector: 'panneaux-solaires', region: 'antwerpen' } })
  check('un désinscrit ne revient pas (tout le domaine)', again.results[0].result === 'rejected:suppressed', again.results)
  const events = await call('POST', '/sendgrid/events', { body: { token: 'e2e-events-token', events: [{ event: 'bounce', email: 'contact@netclair.be' }] } })
  check('rebond SendGrid → liste d’opposition', events.suppressed === 1 && (await db.collection('prospects').findOne({ email: 'contact@netclair.be' })).status === 'bounced', events)
  check('webhook SendGrid sans jeton : refusé', (await call('POST', '/sendgrid/events', { body: { events: [] } })).status === 401)
  await call('POST', '/admin/suppressions', { key: AGENT, body: { email: 'info@stop.be', wholeDomain: true } })
  check('opposition manuelle par l’agent', Boolean(await db.collection('suppressions').findOne({ email: 'info@stop.be' })))

  console.log('\n4. Le fournisseur s’inscrit par le lien et reçoit les demandes de son marché')
  const signup = (over) => ({ company: 'Toits Dupont', contactName: 'Marc Dupont', vat: 'BE0798906846', email: 'info@toits-dupont.be', phone: '+32 4 123 45 67', site: 'https://toits-dupont.be', city: 'Liège', sectors: ['toiture'], regions: ['liege'], locale: 'fr', terms: true, ...over })
  check('numéro BCE invalide refusé', (await call('POST', '/pros/signup', { body: signup({ vat: 'BE0123456789' }) })).status === 400)
  check('inscription acceptée', (await call('POST', '/pros/signup', { body: signup() })).ok)
  check('le prospect passe en « converti »', (await db.collection('prospects').findOne({ email: 'info@toits-dupont.be' })).status === 'converted')
  const welcome = mailsTo('info@toits-dupont.be').pop()
  const token = (/[?&]t=([\w-]+)/.exec(textOf(welcome)) || [])[1]
  check('lien d’activation envoyé', Boolean(token), welcome && welcome.subject)
  const journal = await db.collection('emails').findOne({ to: 'info@toits-dupont.be' }, { sort: { createdAt: -1 } })
  check('le lien de connexion n’est pas gardé dans le journal', !journal.body, journal.body)
  const session = await call('POST', '/pros/session', { body: { token } })
  check('activation → compte actif, 2 contacts offerts', session.ok && (await db.collection('partners').findOne({ email: 'info@toits-dupont.be' })).freeLeads === 2, session)
  // A second pro, another market, same province.
  await call('POST', '/pros/signup', { body: signup({ company: 'Jardins Verts', email: 'info@jardinsverts.be', site: '', sectors: ['jardin'], vat: 'BE0403170701' }) })
  const t2 = (/[?&]t=([\w-]+)/.exec(textOf(mailsTo('info@jardinsverts.be').pop())) || [])[1]
  await call('POST', '/pros/session', { body: { token: t2 } })

  const before = outbox.length
  const request = await call('POST', '/requests', {
    body: { sector: 'toiture', services: ['reparation', 'toiture-verte'], description: 'Fuite près de la cheminée, toit en tuiles de 120 m². Appelez-moi au 0470 12 34 56.', region: 'liege', postalCode: '4000', timing: 'urgent', requesterType: 'particulier', name: 'Anne Client', email: 'anne.client@example.com', phone: '0470 12 34 56', consent: true, locale: 'fr', details: { forme: 'pente' } },
  })
  check('demande acceptée', request.ok, request)
  const lead = outbox.slice(before).find((m) => m.to === 'info@toits-dupont.be')
  check('le couvreur reçoit la demande', Boolean(lead), outbox.slice(before).map((m) => m.to))
  check('le jardinier ne la reçoit pas (autre marché)', !outbox.slice(before).some((m) => m.to === 'info@jardinsverts.be'))
  const leadText = lead ? textOf(lead) : ''
  check('ni téléphone ni e-mail du client dans l’e-mail au pro', !/0470|12 34 56|anne\.client/.test(leadText) && (!lead || !/anne\.client/.test(JSON.stringify(lead.replyTo || ''))))
  check('le sous-marché figure dans l’e-mail', /toiture-verte|Toiture verte/i.test(leadText), leadText.slice(0, 400))
  check('contact offert débité', (await db.collection('partners').findOne({ email: 'info@toits-dupont.be' })).freeLeads === 1)

  console.log('\n5. Agent de prospection des clients (syndics, entreprises)')
  const clients = await call('POST', '/admin/prospects/ingest', {
    key: AGENT,
    body: { items: [{ audience: 'client', segment: 'syndic', company: 'Syndic Meuse', email: 'info@syndic-meuse.be', sector: 'toiture', region: 'liege' }, { audience: 'client', segment: 'inconnu', company: 'X', email: 'info@x-client.be', sector: 'toiture', region: 'liege' }] },
  })
  check('client pro ajouté', clients.results[0].result === 'added', clients.results)
  check('segment inconnu refusé', clients.results[1].result === 'rejected:invalid_choice', clients.results)
  const list = await call('GET', '/admin/prospects', { key: AGENT, body: { audience: 'client' } })
  check('liste des prospects clients', list.prospects.length === 1 && list.prospects[0].segment === 'syndic', list.prospects)
  const board = await call('GET', '/admin/crm/board', { key: AGENT, body: { audience: 'client' } })
  check('pipeline du CRM lisible', board.ok, board)

  console.log('\n6. Agent des marchés publics')
  const tender = { sector: 'nettoyage', region: 'liege', title: 'Nettoyage des bâtiments communaux', description: 'Marché de services, 3 ans.', buyer: 'Ville de Liège', deadline: '2027-01-15', url: 'https://www.publicprocurement.be/avis/123' }
  const t1 = await call('POST', '/admin/requests/ingest', { key: AGENT, body: tender })
  check('avis ajouté', t1.ok && !t1.duplicate, t1)
  check('même URL : doublon', (await call('POST', '/admin/requests/ingest', { key: AGENT, body: tender })).duplicate === true)
  check('URL non https refusée', (await call('POST', '/admin/requests/ingest', { key: AGENT, body: { ...tender, url: 'http://x.be' } })).status === 400)
  check('liste des demandes', (await call('GET', '/admin/requests', { key: AGENT })).ok)
  check('relance des demandes en attente', (await call('POST', '/admin/requests/rematch', { key: AGENT })).ok)

  console.log('\n7. Agent de réponses')
  await call('POST', '/admin/prospects/replied', { key: AGENT, body: { email: 'info@boulangerie-martin.be' } })
  check('réponse reçue → séquence arrêtée', (await db.collection('prospects').findOne({ email: 'info@boulangerie-martin.be' })).status === 'replied')
  check('note « message reçu »', (await call('POST', '/admin/crm/notes', { key: AGENT, body: { email: 'info@boulangerie-martin.be', kind: 'inbound', text: 'Intéressés, combien ça coûte ?' } })).ok)
  const draft = await call('POST', '/admin/crm/emails', { key: AGENT, body: { to: 'info@boulangerie-martin.be', subject: 'Re: YouSeed', body: 'Bonjour, voici comment ça marche.', send: true } })
  check('par défaut : la réponse de l’agent reste un brouillon', draft.status === 'draft' && draft.held === 'approval_required', draft)
  await call('POST', '/admin/crm/settings', { key: ADMIN, body: { agentReplies: 'auto' } })
  const auto = await call('POST', '/admin/crm/emails', { key: AGENT, body: { to: 'info@boulangerie-martin.be', subject: 'Re: YouSeed', body: 'Bonjour, voici comment ça marche.', send: true } })
  check('réglage « automatique » : la réponse part', auto.status === 'sent' && mailsTo('info@boulangerie-martin.be').some((m) => m.subject === 'Re: YouSeed'), auto)
  const twice = await call('POST', '/admin/crm/emails', { key: AGENT, body: { to: 'info@boulangerie-martin.be', subject: 'Re: encore', body: 'Deuxième réponse le même jour.', send: true } })
  check('une seule réponse automatique par 24 h', twice.status === 'draft' && twice.held === 'one_reply_per_day', twice)
  const cold = await call('POST', '/admin/crm/emails', { key: AGENT, body: { to: 'info@syndic-meuse.be', subject: 'Bonjour', body: 'Message libre à quelqu’un qui n’a pas répondu.', send: true } })
  check('même en automatique : rien vers qui n’a pas écrit', cold.status === 400 || cold.status === 'draft', cold)
  const stopped = await call('POST', '/admin/crm/emails', { key: AGENT, body: { to: 'info@stop.be', subject: 'Bonjour', body: 'Vers la liste d’opposition.', send: true } })
  check('rien vers la liste d’opposition', stopped.status === 400, stopped)
  const task = await call('POST', '/admin/crm/tasks', { key: AGENT, body: { email: 'info@boulangerie-martin.be', title: 'Rappeler la boulangerie' } })
  check('tâche créée puis terminée', task.ok && (await call('POST', '/admin/crm/tasks/done', { key: AGENT, body: { id: task.id } })).ok, task)
  check('journal des e-mails', (await call('GET', '/admin/crm/emails', { key: AGENT })).ok)
  check('fiche contact', (await call('GET', '/admin/crm/contact', { key: AGENT, body: { email: 'info@boulangerie-martin.be' } })).ok)
  check('réglages lisibles par l’agent', (await call('GET', '/admin/crm/settings', { key: AGENT })).ok)

  console.log('\n8. Suivi des pros, rapport')
  check('rappels aux pros', (await call('POST', '/admin/nurture/send-due', { key: AGENT })).ok)
  check('vue d’ensemble', (await call('GET', '/admin/overview', { key: AGENT })).ok)
  check('résumé du CRM', (await call('GET', '/admin/crm/summary', { key: AGENT })).ok)
  check('liste des pros', (await call('GET', '/admin/partners', { key: AGENT })).ok)
  const report = await call('POST', '/admin/report', { key: AGENT, body: { subject: 'Rapport de la semaine', body: 'Tout va bien.\n\nTrois actions.' } })
  check('rapport envoyé au propriétaire seulement', report.ok && outbox[outbox.length - 1].to === process.env.OWNER_EMAIL, report)

  console.log('\n9. Réseaux sociaux (chiffres agrégés)')
  const weekly = await call('POST', '/admin/social/weekly', { key: AGENT })
  check('carrousel de la semaine préparé, ou semaine calme', weekly.ok && (weekly.post ? weekly.carousel.length >= 2 : weekly.reason === 'quiet_week'), weekly)
  const shown = JSON.stringify(weekly)
  check('aucun nom de pro ni e-mail dans la réponse', !/@|Dupont|Martin/i.test(shown), shown.slice(0, 300))
  check('jardin de la semaine renvoyé', weekly.garden && typeof weekly.garden.seeds === 'number', weekly.garden)
  const net = await call('GET', '/network')
  check('chiffres publics de l’accueil, sans clé', net.ok && net.garden && !/@/.test(JSON.stringify(net)), net)
  const spot = await call('POST', '/admin/social/spotlight', { key: AGENT, body: { country: 'be' } })
  check('pays mis en avant', spot.ok && spot.post && spot.country.code === 'be', spot)
  const card = Object.fromEntries(new URL(spot.image).searchParams)
  const image = await main({ ...card, http: { method: 'GET', path: '/social/card', headers: {} } })
  check('image servie en PNG', image.statusCode === 200 && image.headers['Content-Type'] === 'image/png' && Buffer.from(image.body, 'base64').subarray(1, 4).toString() === 'PNG', image.statusCode)
  const forged = await main({ ...card, sig: 'x'.repeat(22), http: { method: 'GET', path: '/social/card', headers: {} } })
  check('signature fausse : 404', forged.statusCode === 404, forged.statusCode)

  await db.dropDatabase()
  console.log(`\n${failures ? `${failures} ÉCHEC(S)` : 'Tout passe'} — ${outbox.length} e-mails simulés, aucun envoyé.`)
  process.exit(failures ? 1 : 0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
