const sgMail = require('@sendgrid/mail')
const { SECTORS, REGIONS } = require('./catalog')
const { siteUrl } = require('./shared')

// ── Transport ───────────────────────────────────────────────────────────────

async function send({ to, subject, text, html, replyTo, headers, category, fromEmail, fromName }) {
  const apiKey = process.env.SENDGRID_API_KEY
  const from = process.env.SENDGRID_FROM
  if (!apiKey || !from) throw new Error('SendGrid environment variables are not configured.')
  sgMail.setApiKey(apiKey)
  await sgMail.send({
    to,
    from: { email: fromEmail || from, name: fromName || 'YouSeed' },
    replyTo: replyTo || process.env.SENDGRID_REPLY_TO || from,
    subject,
    text,
    html,
    headers,
    categories: category ? [category] : undefined,
  })
}

// ── Branded layout ──────────────────────────────────────────────────────────

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
}

/**
 * blocks: strings (paragraphs) or { rows: [[label, value]] } or { button: [label, url] } or { small: text }.
 * The text version is derived from the same blocks so both always say the same thing.
 */
function compose({ title, blocks, footer }) {
  const htmlBlocks = blocks
    .map((b) => {
      if (typeof b === 'string') return `<p style="margin:0 0 14px;font-size:16px;line-height:1.55;color:#170F3B">${esc(b).replace(/\n/g, '<br>')}</p>`
      if (b.rows)
        return `<table role="presentation" style="width:100%;border-collapse:collapse;margin:4px 0 18px;background:#F4F2FF;border-radius:14px">${b.rows
          .filter(([, v]) => v)
          .map(
            ([k, v]) =>
              `<tr><td style="padding:9px 14px;font-size:13px;color:#4A4370;width:34%;vertical-align:top">${esc(k)}</td><td style="padding:9px 14px;font-size:15px;color:#170F3B">${esc(v).replace(/\n/g, '<br>')}</td></tr>`,
          )
          .join('')}</table>`
      if (b.button)
        return `<p style="margin:22px 0"><a href="${esc(b.button[1])}" style="display:inline-block;background:#FFCB3D;color:#170F3B;font-weight:700;text-decoration:none;padding:13px 24px;border-radius:999px;font-size:15px">${esc(b.button[0])}</a></p>`
      if (b.small) return `<p style="margin:16px 0 0;font-size:13px;line-height:1.5;color:#7B7699">${esc(b.small).replace(/\n/g, '<br>')}</p>`
      return ''
    })
    .join('')

  const html = `<!doctype html><html><body style="margin:0;background:#F4F2FF;font-family:'Hanken Grotesk',Arial,sans-serif">
<table role="presentation" style="width:100%;background:#F4F2FF;padding:28px 12px"><tr><td align="center">
<table role="presentation" style="width:100%;max-width:560px;background:#FFFFFF;border-radius:22px;overflow:hidden">
<tr><td style="background:#4B2EE3;padding:20px 28px;color:#FFFFFF;font-size:20px;font-weight:700;letter-spacing:-0.02em">youseed</td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 18px;font-size:23px;line-height:1.25;color:#170F3B">${esc(title)}</h1>
${htmlBlocks}
</td></tr></table>
<p style="max-width:560px;margin:16px auto 0;font-size:12px;line-height:1.5;color:#7B7699">${esc(footer || legalLine()).replace(/\n/g, '<br>')}</p>
</td></tr></table></body></html>`

  const text = [
    title,
    '',
    ...blocks.map((b) => {
      if (typeof b === 'string') return `${b}\n`
      if (b.rows) return b.rows.filter(([, v]) => v).map(([k, v]) => `${k} : ${v}`).join('\n') + '\n'
      if (b.button) return `${b.button[0]} : ${b.button[1]}\n`
      if (b.small) return `${b.small}\n`
      return ''
    }),
    '—',
    footer || legalLine(),
  ].join('\n')

  return { html, text }
}

function legalLine() {
  return process.env.COMPANY_LEGAL || 'YouSeed — Belgique'
}

function sectorName(slug, locale) {
  return (SECTORS[slug] && SECTORS[slug].name[locale]) || slug
}

function regionName(slug, locale) {
  return (REGIONS[slug] && REGIONS[slug].name[locale]) || slug
}

function euros(cents, locale = 'fr') {
  return new Intl.NumberFormat(locale === 'nl' ? 'nl-BE' : 'fr-BE', { style: 'currency', currency: 'EUR' }).format(cents / 100)
}

// ── Copy ────────────────────────────────────────────────────────────────────

const L = {
  fr: {
    sector: 'Secteur', region: 'Région', city: 'Commune', timing: 'Délai', budget: 'Budget', services: 'Besoins',
    type: 'Demandeur', name: 'Nom', email: 'E-mail', phone: 'Téléphone', org: 'Organisation', deadline: 'Date limite', source: 'Source',
    timings: { urgent: 'Urgent (moins de 2 semaines)', month: 'Dans le mois', quarter: 'Dans les 3 mois', later: 'Pas pressé' },
    types: { particulier: 'Particulier', entreprise: 'Entreprise', public: 'Commune / service public', association: 'Association / club' },
  },
  nl: {
    sector: 'Sector', region: 'Regio', city: 'Gemeente', timing: 'Termijn', budget: 'Budget', services: 'Noden',
    type: 'Aanvrager', name: 'Naam', email: 'E-mail', phone: 'Telefoon', org: 'Organisatie', deadline: 'Uiterste datum', source: 'Bron',
    timings: { urgent: 'Dringend (minder dan 2 weken)', month: 'Binnen de maand', quarter: 'Binnen 3 maanden', later: 'Geen haast' },
    types: { particulier: 'Particulier', entreprise: 'Bedrijf', public: 'Gemeente / openbare dienst', association: 'Vereniging / club' },
  },
  en: {
    sector: 'Sector', region: 'Region', city: 'Town', timing: 'Timing', budget: 'Budget', services: 'Needs',
    type: 'Requester', name: 'Name', email: 'Email', phone: 'Phone', org: 'Organisation', deadline: 'Deadline', source: 'Source',
    timings: { urgent: 'Urgent (under 2 weeks)', month: 'Within a month', quarter: 'Within 3 months', later: 'No rush' },
    types: { particulier: 'Individual', entreprise: 'Company', public: 'Municipality / public body', association: 'Non-profit / club' },
  },
}

function requestRows(r, locale, { withContact }) {
  const l = L[locale]
  const rows = [
    [l.sector, sectorName(r.sector, locale)],
    [l.services, (r.services || []).join(', ')],
    [l.region, `${regionName(r.region, locale)}${r.postalCode ? ` — ${r.postalCode}` : ''}`],
    [l.timing, r.timing ? l.timings[r.timing] : ''],
    [l.budget, r.budget],
    [l.type, r.requesterType ? l.types[r.requesterType] : ''],
  ]
  if (r.source === 'tender') rows.push([l.deadline, r.deadline], [l.source, r.sourceUrl])
  if (withContact && r.source !== 'tender') {
    rows.push([l.name, r.name], [l.org, r.organisation], [l.email, r.email], [l.phone, r.phone])
  }
  return rows
}

// Request received, pros already found (or not yet).
function requesterUpdate(request, partners, { first }) {
  const locale = request.locale
  const list = partners.map((p) => `• ${p.company}${p.city ? ` (${p.city})` : ''}${p.phone ? ` — ${p.phone}` : ''}${p.website ? ` — ${p.website}` : ''}`).join('\n')
  const T = {
    fr: {
      subject: partners.length ? `${partners.length} pro${partners.length > 1 ? 's' : ''} pour ta demande — ${sectorName(request.sector, 'fr')}` : 'Demande bien reçue — on cherche tes pros',
      title: partners.length ? (first ? 'C’est parti : tes pros arrivent' : 'Un pro de plus pour ta demande') : 'Demande bien reçue',
      found: `Bonjour ${request.name},\n\nVoici ${partners.length > 1 ? 'les professionnels' : 'le professionnel'} qui ont reçu ta demande. Ils vont te contacter directement, en général sous 24 h :`,
      none: `Bonjour ${request.name},\n\nTa demande est enregistrée. Nous cherchons en ce moment les meilleurs pros de ta région : tu recevras un e-mail dès qu’un professionnel la reçoit.`,
      tip: 'Compare les devis calmement : tu ne t’engages à rien, et le service est gratuit pour toi.',
      recap: 'Ta demande',
    },
    nl: {
      subject: partners.length ? `${partners.length} vakman${partners.length > 1 ? 'nen' : ''} voor je aanvraag — ${sectorName(request.sector, 'nl')}` : 'Aanvraag ontvangen — we zoeken je vakmannen',
      title: partners.length ? (first ? 'We zijn vertrokken: je vakmannen komen eraan' : 'Nog een vakman voor je aanvraag') : 'Aanvraag ontvangen',
      found: `Hallo ${request.name},\n\nDeze vakmensen hebben je aanvraag ontvangen. Ze nemen rechtstreeks contact met je op, meestal binnen 24 uur:`,
      none: `Hallo ${request.name},\n\nJe aanvraag is geregistreerd. We zoeken nu de beste vakmensen in je regio: je krijgt een e-mail zodra een vakman ze ontvangt.`,
      tip: 'Vergelijk de offertes rustig: je zit nergens aan vast en de dienst is gratis voor jou.',
      recap: 'Je aanvraag',
    },
    en: {
      subject: partners.length ? `${partners.length} pro${partners.length > 1 ? 's' : ''} for your request — ${sectorName(request.sector, 'en')}` : 'Request received — we’re finding your pros',
      title: partners.length ? (first ? 'You’re all set: your pros are on their way' : 'One more pro for your request') : 'Request received',
      found: `Hi ${request.name},\n\nThese professionals have received your request. They’ll contact you directly, usually within 24 hours:`,
      none: `Hi ${request.name},\n\nYour request is saved. We’re now finding the best pros in your area: you’ll get an email as soon as one receives it.`,
      tip: 'Compare quotes at your own pace: there’s no commitment, and the service is free for you.',
      recap: 'Your request',
    },
  }[locale]
  const blocks = partners.length ? [T.found, list, T.tip] : [T.none]
  blocks.push({ small: `${T.recap} : ${request.description}` })
  const { html, text } = compose({ title: T.title, blocks })
  return send({ to: request.email, subject: T.subject, html, text, category: 'requester' })
}

function partnerLead(partner, request, match) {
  const locale = partner.locale
  const price = match.paidWith === 'free' ? null : euros(match.priceCents, locale)
  const T = {
    fr: {
      subject: `Nouvelle demande : ${request.title || sectorName(request.sector, 'fr')} — ${regionName(request.region, 'fr')}`,
      title: request.source === 'tender' ? 'Nouvel appel d’offres pour vous' : 'Nouvelle demande pour vous',
      intro: request.source === 'tender'
        ? 'Un pouvoir public a publié ce marché dans votre secteur et votre région. Le dossier complet est sur la page officielle.'
        : `Ce client attend votre appel. Contactez-le vite : il a été mis en relation avec ${match.poolSize > 1 ? `${match.poolSize} pros au maximum` : 'vous seul pour l’instant'}.`,
      cost: price ? `Contact débité : ${price} HTVA.` : 'Contact offert (bienvenue chez YouSeed).',
      dispute: 'Coordonnées fausses ou demande hors sujet ? Signalez-la depuis votre espace pro sous 7 jours : le contact est recrédité.',
      cta: 'Ouvrir mon espace pro',
    },
    nl: {
      subject: `Nieuwe aanvraag: ${request.title || sectorName(request.sector, 'nl')} — ${regionName(request.region, 'nl')}`,
      title: request.source === 'tender' ? 'Nieuwe overheidsopdracht voor u' : 'Nieuwe aanvraag voor u',
      intro: request.source === 'tender'
        ? 'Een overheid heeft deze opdracht gepubliceerd in uw sector en regio. Het volledige dossier staat op de officiële pagina.'
        : `Deze klant wacht op uw telefoontje. Neem snel contact op: hij werd in contact gebracht met ${match.poolSize > 1 ? `maximaal ${match.poolSize} vakmensen` : 'voorlopig alleen u'}.`,
      cost: price ? `Aangerekend contact: ${price} excl. btw.` : 'Gratis contact (welkom bij YouSeed).',
      dispute: 'Valse gegevens of aanvraag naast de kwestie? Meld het binnen 7 dagen in uw pro-ruimte: het contact wordt teruggestort.',
      cta: 'Mijn pro-ruimte openen',
    },
    en: {
      subject: `New request: ${request.title || sectorName(request.sector, 'en')} — ${regionName(request.region, 'en')}`,
      title: request.source === 'tender' ? 'New public tender for you' : 'New request for you',
      intro: request.source === 'tender'
        ? 'A public body published this tender in your sector and region. The full file is on the official page.'
        : `This client is waiting for your call. Reach out fast: they were matched with ${match.poolSize > 1 ? `up to ${match.poolSize} pros` : 'only you so far'}.`,
      cost: price ? `Contact charged: ${price} excl. VAT.` : 'Free contact (welcome to YouSeed).',
      dispute: 'Fake details or off-topic request? Flag it in your pro area within 7 days and the contact is credited back.',
      cta: 'Open my pro area',
    },
  }[locale]
  const { html, text } = compose({
    title: T.title,
    blocks: [T.intro, { rows: requestRows(request, locale, { withContact: true }) }, request.description, { button: [T.cta, siteUrl('/espace-pro')] }, { small: `${T.cost}\n${T.dispute}` }],
  })
  return send({ to: partner.email, subject: T.subject, html, text, replyTo: request.email || undefined, category: 'lead' })
}

function partnerLink(partner, token, { welcome }) {
  const locale = partner.locale
  const url = siteUrl(`/espace-pro?t=${encodeURIComponent(token)}`)
  const T = {
    fr: {
      subject: welcome ? 'Activez votre compte YouSeed' : 'Votre lien de connexion YouSeed',
      title: welcome ? `Bienvenue, ${partner.company}` : 'Connexion à votre espace pro',
      body: welcome
        ? 'Un clic pour confirmer votre adresse et activer votre compte. Vos 2 premiers contacts sont offerts : dès qu’une demande correspond à vos secteurs et régions, vous la recevez par e-mail.'
        : 'Voici votre lien de connexion. Il est valable 30 minutes et ne fonctionne qu’une fois.',
      cta: welcome ? 'Activer mon compte' : 'Me connecter',
      small: 'Vous n’êtes pas à l’origine de cette demande ? Ignorez cet e-mail.',
    },
    nl: {
      subject: welcome ? 'Activeer uw YouSeed-account' : 'Uw YouSeed-inloglink',
      title: welcome ? `Welkom, ${partner.company}` : 'Inloggen in uw pro-ruimte',
      body: welcome
        ? 'Eén klik om uw adres te bevestigen en uw account te activeren. Uw eerste 2 contacten zijn gratis: zodra een aanvraag bij uw sectoren en regio’s past, ontvangt u ze per e-mail.'
        : 'Hier is uw inloglink. Hij is 30 minuten geldig en werkt maar één keer.',
      cta: welcome ? 'Mijn account activeren' : 'Inloggen',
      small: 'Hebt u dit niet aangevraagd? Negeer deze e-mail.',
    },
    en: {
      subject: welcome ? 'Activate your YouSeed account' : 'Your YouSeed sign-in link',
      title: welcome ? `Welcome, ${partner.company}` : 'Sign in to your pro area',
      body: welcome
        ? 'One click to confirm your address and activate your account. Your first 2 contacts are free: as soon as a request matches your sectors and regions, you get it by email.'
        : 'Here is your sign-in link. It is valid for 30 minutes and works once.',
      cta: welcome ? 'Activate my account' : 'Sign in',
      small: 'Didn’t ask for this? Ignore this email.',
    },
  }[locale]
  const { html, text } = compose({ title: T.title, blocks: [T.body, { button: [T.cta, url] }, { small: T.small }] })
  return send({ to: partner.email, subject: T.subject, html, text, category: 'pro-auth' })
}

function partnerLowBalance(partner) {
  const locale = partner.locale
  const T = {
    fr: { subject: 'Votre solde YouSeed est épuisé', title: 'Des demandes vous attendent', body: 'Votre solde ne couvre plus le prochain contact. Les nouvelles demandes de vos secteurs partent donc chez d’autres pros. Rechargez en deux minutes pour les recevoir à nouveau.', cta: 'Recharger mon solde' },
    nl: { subject: 'Uw YouSeed-saldo is op', title: 'Er wachten aanvragen op u', body: 'Uw saldo dekt het volgende contact niet meer. Nieuwe aanvragen in uw sectoren gaan dus naar andere vakmensen. Laad in twee minuten op om ze weer te ontvangen.', cta: 'Saldo opladen' },
    en: { subject: 'Your YouSeed balance is empty', title: 'Requests are waiting for you', body: 'Your balance no longer covers the next contact, so new requests in your sectors go to other pros. Top up in two minutes to receive them again.', cta: 'Top up my balance' },
  }[locale]
  const { html, text } = compose({ title: T.title, blocks: [T.body, { button: [T.cta, siteUrl('/espace-pro')] }] })
  return send({ to: partner.email, subject: T.subject, html, text, category: 'pro-billing' })
}

/**
 * B2B prospection e-mail. Sent only to generic company addresses, always with
 * sender identity and a one-click unsubscribe (Belgian Code of Economic Law,
 * art. XII.13 and Royal Decree of 4 April 2003).
 */
function prospectOutreach(prospect, { step, demand }) {
  const locale = prospect.locale
  const sector = SECTORS[prospect.sector] ? SECTORS[prospect.sector].trade[locale] : prospect.sector
  const short = SECTORS[prospect.sector] ? SECTORS[prospect.sector].short[locale] : prospect.sector
  const region = regionName(prospect.region, locale)
  const unsubscribe = siteUrl(`/desinscription?t=${encodeURIComponent(prospect.unsubToken)}`)
  // RFC 8058 one-click: mail clients POST straight to the API, no page involved.
  const oneClick = siteUrl(`/api/site/api/unsubscribe?t=${encodeURIComponent(prospect.unsubToken)}`)
  const signup = siteUrl(`/pros?s=${encodeURIComponent(prospect.sector)}&r=${encodeURIComponent(prospect.region)}&ref=${encodeURIComponent(prospect.unsubToken.slice(0, 12))}`)
  const T = {
    fr: {
      subject: step === 0 ? `Demandes ${short} à ${region}` : `Relance : ${short} à ${region}`,
      title: step === 0 ? `Des demandes en ${sector} près de chez vous` : 'Je me permets de relancer',
      hello: `Bonjour l’équipe ${prospect.company},`,
      body0: `YouSeed reçoit des demandes de particuliers, d’entreprises et de communes qui cherchent un professionnel en ${sector}. ${demand > 0 ? `Ce mois-ci, ${demand} demande${demand > 1 ? 's' : ''} sont arrivées pour la région ${region}.` : `Nous ouvrons la région ${region} et cherchons quelques pros de confiance.`}`,
      body1: 'Le principe : vous recevez les demandes qui correspondent à vos services et à votre zone, avec les coordonnées du client. Pas d’abonnement : vous ne payez que les contacts reçus, et les 2 premiers sont offerts.',
      bodyF: `Je reviens vers vous au sujet des demandes en ${sector} à ${region}. L’inscription prend deux minutes et vos 2 premiers contacts sont offerts.`,
      cta: 'Recevoir les demandes',
      sign: 'Youssef — fondateur de YouSeed',
      unsub: `Vous recevez ce message parce que l’adresse ${prospect.email} est publiée sur le site de votre entreprise. Ne plus recevoir nos e-mails : ${unsubscribe}`,
    },
    nl: {
      subject: step === 0 ? `Aanvragen ${short} in ${region}` : `Opvolging: ${short} in ${region}`,
      title: step === 0 ? `Aanvragen voor ${sector} in uw buurt` : 'Even een herinnering',
      hello: `Beste team van ${prospect.company},`,
      body0: `YouSeed ontvangt aanvragen van particulieren, bedrijven en gemeenten die een vakman zoeken voor ${sector}. ${demand > 0 ? `Deze maand kwamen er ${demand} aanvra${demand > 1 ? 'gen' : 'ag'} binnen voor ${region}.` : `We openen de regio ${region} en zoeken enkele betrouwbare vakmensen.`}`,
      body1: 'Het principe: u ontvangt de aanvragen die bij uw diensten en zone passen, met de gegevens van de klant. Geen abonnement: u betaalt alleen de ontvangen contacten, en de eerste 2 zijn gratis.',
      bodyF: `Ik kom terug op de aanvragen voor ${sector} in ${region}. Inschrijven duurt twee minuten en uw eerste 2 contacten zijn gratis.`,
      cta: 'Aanvragen ontvangen',
      sign: 'Youssef — oprichter van YouSeed',
      unsub: `U ontvangt dit bericht omdat het adres ${prospect.email} op de website van uw bedrijf staat. Geen e-mails meer ontvangen: ${unsubscribe}`,
    },
    en: {
      subject: step === 0 ? `${short} requests in ${region}` : `Follow-up: ${short} in ${region}`,
      title: step === 0 ? `Requests for ${sector} near you` : 'A quick follow-up',
      hello: `Hello ${prospect.company} team,`,
      body0: `YouSeed receives requests from individuals, companies and municipalities looking for a ${sector} professional. ${demand > 0 ? `This month, ${demand} request${demand > 1 ? 's' : ''} came in for ${region}.` : `We’re opening ${region} and looking for a few trusted pros.`}`,
      body1: 'How it works: you receive the requests that match your services and area, with the client’s details. No subscription: you only pay for contacts received, and the first 2 are free.',
      bodyF: `Following up about ${sector} requests in ${region}. Signing up takes two minutes and your first 2 contacts are free.`,
      cta: 'Get the requests',
      sign: 'Youssef — founder of YouSeed',
      unsub: `You’re receiving this because ${prospect.email} is published on your company website. Stop receiving our emails: ${unsubscribe}`,
    },
  }[locale]
  const blocks = step === 0 ? [T.hello, T.body0, T.body1] : [T.hello, T.bodyF]
  blocks.push({ button: [T.cta, signup] }, T.sign)
  const { html, text } = compose({ title: T.title, blocks, footer: `${legalLine()}\n${T.unsub}` })
  return sendProspection(prospect, T.subject, html, text, oneClick)
}

/**
 * Prospection goes out from a person (Youssef), ideally on a separate sending
 * domain so a bad day never hurts the transactional mail of youseed.be.
 */
function sendProspection(prospect, subject, html, text, oneClick) {
  return send({
    to: prospect.email,
    subject,
    html,
    text,
    category: `prospection-${prospect.audience || 'pro'}`,
    fromEmail: process.env.PROSPECT_FROM || undefined,
    fromName: process.env.PROSPECT_FROM_NAME || 'Youssef — YouSeed',
    replyTo: process.env.PROSPECT_REPLY_TO || process.env.PROSPECT_FROM || undefined,
    headers: {
      'List-Unsubscribe': `<${oneClick}>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    },
  })
}

/**
 * Demand-side prospection: property managers (syndics) and companies, invited
 * to post a request. Same safeguards as pro prospection (generic address only,
 * identity, one-click unsubscribe, two e-mails max).
 */
function clientOutreach(prospect, { step }) {
  const locale = prospect.locale
  const region = regionName(prospect.region, locale)
  const short = SECTORS[prospect.sector] ? SECTORS[prospect.sector].short[locale] : prospect.sector
  const token = encodeURIComponent(prospect.unsubToken)
  const unsubscribe = siteUrl(`/desinscription?t=${token}`)
  const oneClick = siteUrl(`/api/site/api/unsubscribe?t=${token}`)
  const ask = siteUrl(`/demande?s=${encodeURIComponent(prospect.sector)}&type=entreprise&ref=${token.slice(0, 12)}`)
  const syndic = prospect.segment === 'syndic'
  const T = {
    fr: {
      subject: step === 0 ? (syndic ? `Devis ${short} pour vos copropriétés` : `Devis ${short} — ${prospect.company}`) : `Relance : devis ${short}`,
      title: syndic ? 'Trois devis pour vos immeubles, sans chercher' : 'Trois devis sérieux, sans chercher',
      hello: `Bonjour l’équipe ${prospect.company},`,
      body0: syndic
        ? `Toiture, bornes de recharge, pompe à chaleur : quand une assemblée générale demande des devis, trouver trois entreprises disponibles prend des semaines. YouSeed le fait pour vous : vous décrivez le chantier une fois, trois professionnels de la région de ${region} vous recontactent, en général sous 24 heures.`
        : `Vos voitures de société passent à l’électrique, votre bâtiment doit consommer moins ? YouSeed transmet votre projet à trois professionnels de la région de ${region}, qui vous recontactent en général sous 24 heures.`,
      body1: 'C’est gratuit pour vous, sans engagement : ce sont les professionnels qui paient le service.',
      bodyF: syndic ? 'Je me permets de revenir vers vous : le prochain chantier de l’une de vos copropriétés peut être décrit en deux minutes, et trois devis suivent.' : 'Je me permets de revenir vers vous : décrire votre projet prend deux minutes, et trois devis suivent.',
      cta: 'Décrire un chantier',
      sign: 'Youssef — fondateur de YouSeed',
      unsub: `Vous recevez ce message parce que l’adresse ${prospect.email} est publiée sur le site de votre entreprise. Ne plus recevoir nos e-mails : ${unsubscribe}`,
    },
    nl: {
      subject: step === 0 ? (syndic ? `Offertes ${short} voor uw VME’s` : `Offertes ${short} — ${prospect.company}`) : `Opvolging: offertes ${short}`,
      title: syndic ? 'Drie offertes voor uw gebouwen, zonder zoeken' : 'Drie degelijke offertes, zonder zoeken',
      hello: `Beste team van ${prospect.company},`,
      body0: syndic
        ? `Dak, laadpalen, warmtepomp: als een algemene vergadering offertes vraagt, duurt het weken om drie beschikbare bedrijven te vinden. YouSeed doet het voor u: u beschrijft de werf één keer, drie vakmensen uit de regio ${region} nemen contact op, meestal binnen 24 uur.`
        : `Uw bedrijfswagens worden elektrisch, uw gebouw moet zuiniger? YouSeed bezorgt uw project aan drie vakmensen uit de regio ${region}, die meestal binnen 24 uur contact opnemen.`,
      body1: 'Gratis en vrijblijvend voor u: de vakmensen betalen de dienst.',
      bodyF: syndic ? 'Ik kom even terug: de volgende werf van een van uw gebouwen beschrijft u in twee minuten, en drie offertes volgen.' : 'Ik kom even terug: uw project beschrijven duurt twee minuten, en drie offertes volgen.',
      cta: 'Een werf beschrijven',
      sign: 'Youssef — oprichter van YouSeed',
      unsub: `U ontvangt dit bericht omdat het adres ${prospect.email} op de website van uw bedrijf staat. Geen e-mails meer ontvangen: ${unsubscribe}`,
    },
    en: {
      subject: step === 0 ? (syndic ? `${short} quotes for your buildings` : `${short} quotes — ${prospect.company}`) : `Follow-up: ${short} quotes`,
      title: syndic ? 'Three quotes for your buildings, no searching' : 'Three solid quotes, no searching',
      hello: `Hello ${prospect.company} team,`,
      body0: syndic
        ? `Roofing, EV chargers, heat pumps: when a general meeting asks for quotes, finding three available companies takes weeks. YouSeed does it for you: describe the job once and three professionals from the ${region} area get back to you, usually within 24 hours.`
        : `Company cars going electric, a building that must use less energy? YouSeed sends your project to three professionals in the ${region} area, who usually get back to you within 24 hours.`,
      body1: 'Free for you, no commitment: the professionals pay for the service.',
      bodyF: syndic ? 'Following up: the next job in one of your buildings takes two minutes to describe, and three quotes follow.' : 'Following up: describing your project takes two minutes, and three quotes follow.',
      cta: 'Describe a job',
      sign: 'Youssef — founder of YouSeed',
      unsub: `You’re receiving this because ${prospect.email} is published on your company website. Stop receiving our emails: ${unsubscribe}`,
    },
  }[locale]
  const blocks = step === 0 ? [T.hello, T.body0, T.body1] : [T.hello, T.bodyF]
  blocks.push({ button: [T.cta, ask] }, T.sign)
  const { html, text } = compose({ title: T.title, blocks, footer: `${legalLine()}\n${T.unsub}` })
  return sendProspection(prospect, T.subject, html, text, oneClick)
}

module.exports = { send, compose, requesterUpdate, partnerLead, partnerLink, partnerLowBalance, prospectOutreach, clientOutreach, sectorName, regionName, euros }
