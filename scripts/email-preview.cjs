/*
 * Every kind of e-mail of the site, written to HTML files with made-up data: nothing is sent, no database.
 *
 *   node scripts/email-preview.cjs [dossier]        # par défaut : email-preview/
 *
 * Images load from SITE_URL (by default http://localhost:4173, i.e. `npm run local`), so open the files while the
 * built site is served, or set SITE_URL=https://youseed.eu once the images are deployed.
 */
const path = require('node:path'), fs = require('node:fs')
const api = path.join(__dirname, '..', 'functions', 'packages', 'site', 'api')
const out = path.resolve(process.argv[2] || path.join(__dirname, '..', 'email-preview'))
Object.assign(process.env, { SENDGRID_API_KEY: 'SG.preview', SENDGRID_FROM: 'bonjour@youseed.eu', OWNER_EMAIL: 'owner@example.test', SITE_URL: process.env.SITE_URL || 'http://localhost:4173' })

const sent = []
const sgPath = require.resolve('@sendgrid/mail', { paths: [api] })
require.cache[sgPath] = { id: sgPath, filename: sgPath, loaded: true, exports: { setApiKey() {}, send: async (m) => { sent.push(m); return [{ statusCode: 202 }] } } }
const dbPath = require.resolve(path.join(api, 'db.js'))
require.cache[dbPath] = { id: dbPath, filename: dbPath, loaded: true, exports: { getDb: async () => { throw new Error('no database in preview') } } }
console.error = () => {}
const mail = require(path.join(api, 'mail.js'))

const request = { _id: 'r1', token: 'demo', name: 'Camille', email: 'camille@example.test', locale: 'fr', requesterType: 'particulier', sector: 'plomberie', region: 'bruxelles', postalCode: '1050', services: ['Fuite', 'Robinetterie'], timing: 'month', budget: '300 – 600 €', title: 'Fuite sous l’évier', description: 'L’évier de la cuisine fuit au niveau du siphon depuis deux jours. Appartement au 2e étage, accès facile.' }
const partner = { email: 'pro@example.test', company: 'Atelier Exemple', city: 'Ixelles', locale: 'fr', contactName: 'Sam', phone: '+32 470 00 00 00', website: 'https://example.test', vat: 'BE0123456789' }
const match = { acceptedAt: new Date(), paidWith: 'wallet', priceCents: 2500, commissionBp: 500, poolSize: 3, deal: { amountCents: 42000, commissionCents: 2100, commissionDueAt: new Date(Date.now() + 3 * 864e5) } }

const cases = {
  '01_demande_recue': () => mail.requesterUpdate(request, [], { first: true }),
  '02_pros_trouves': () => mail.requesterUpdate(request, [partner, { company: 'Plomberie Démo', city: 'Uccle' }], { first: true }),
  '03_pas_encore_de_pro': () => mail.requesterNoPro(request, { until: Date.now() + 12 * 864e5, reaching: true }),
  '04_devis_au_client': () => mail.threadToClient(request, partner, { text: 'Bonjour, je peux passer jeudi. Le devis comprend le remplacement du siphon et le joint.', amountCents: 42000 }),
  '05_message_au_client': () => mail.threadToClient(request, partner, { text: 'Bonjour, avez-vous une photo du siphon ?' }),
  '06_accord_client': () => mail.dealToClient(request, partner, match, { contacts: true }),
  '07_nouvelle_demande_pro': () => mail.partnerLead(partner, request, match),
  '08_demande_a_prendre': () => mail.partnerOpportunity(partner, request, { priceCents: 2500, hours: 24 }),
  '09_message_au_pro': () => mail.threadToPro(partner, request, { text: 'Merci, voici quelques précisions : le siphon est en PVC.' }),
  '10_devis_accepte_pro': () => mail.quoteDecisionToPro(partner, request, match, { accepted: true }),
  '11_lien_connexion_pro': () => mail.partnerLink(partner, 'tok', { welcome: false }),
  '12_solde_bas': () => mail.partnerLowBalance(partner),
  '13_prospection_pro': () => mail.prospectOutreach({ email: 'info@example.test', company: 'Exemple SRL', sector: 'plomberie', region: 'bruxelles', country: 'BE', locale: 'fr', unsubToken: 'demo-unsub-token' }, { step: 0, demand: 0 }),
}

;(async () => {
  fs.mkdirSync(out, { recursive: true })
  for (const [name, run] of Object.entries(cases)) {
    sent.length = 0
    try {
      await run()
    } catch (err) {
      process.stdout.write(`${name}: ${err.message}\n`)
      continue
    }
    const m = sent[0]
    if (!m) continue
    fs.writeFileSync(path.join(out, `${name}.html`), m.html)
    fs.writeFileSync(path.join(out, `${name}.txt`), `Objet : ${m.subject}\n\n${m.text}`)
    process.stdout.write(`${name}: ${m.subject}\n`)
  }
})()
