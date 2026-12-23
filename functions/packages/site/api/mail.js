const sgMail = require('@sendgrid/mail')
const { SECTORS, REGIONS, COMMISSION_BP, COMMISSION_SUCCESS_BP, OUTREACH_LANG, PROSPECTING, serviceNames, answerRows, timingName, photoTip } = require('./catalog')
const { siteUrl, maskContacts } = require('./shared')
const { getDb } = require('./db')

// ── Transport ───────────────────────────────────────────────────────────────
//
// Every e-mail of the platform and of its agents leaves from one account
// (SENDGRID_FROM, Youssef's @youseed.eu address) and is written to the `emails`
// collection: that journal is what the CRM shows on each contact's timeline.

/** The journal must never block or break a send. */
async function journal(run) {
  try {
    return await run(await getDb())
  } catch (err) {
    console.error('e-mail journal failed', err && err.message)
    return null
  }
}

let copyCache = { at: 0, value: '' }

/**
 * Address that receives a blind copy of what we send to prospects, pros and
 * clients (set in the admin, « Réglages »), or ''. Read at most once a minute.
 */
async function copyAddress(db) {
  if (Date.now() - copyCache.at < 60 * 1000) return copyCache.value
  const doc = await db.collection('settings').findOne({ _id: 'crm' })
  copyCache = { at: Date.now(), value: doc && typeof doc.mailCopyTo === 'string' ? doc.mailCopyTo : '' }
  return copyCache.value
}

/** The setting just changed: read it again on the next send. */
function forgetCopyAddress() {
  copyCache = { at: 0, value: '' }
}

/**
 * `keepBody`: store the text in the journal (prospection, personal and service
 * reminders). Never set it for sign-in e-mails: their body carries a login link.
 * `logId`: an existing journal row (a draft being sent) to update instead of adding one.
 */
async function send({ to, subject, text, html, replyTo, headers, category, fromEmail, fromName, by, keepBody, logId }) {
  const apiKey = process.env.SENDGRID_API_KEY
  const from = process.env.SENDGRID_FROM
  if (!apiKey || !from) throw new Error('SendGrid environment variables are not configured.')
  const sender = fromEmail || from
  const id =
    logId ||
    (await journal(async (db) => {
      const row = { to: String(to).toLowerCase(), from: sender, subject, category: category || 'service', body: keepBody ? text : '', by: by || 'system', status: 'sending', createdAt: new Date() }
      return (await db.collection('emails').insertOne(row)).insertedId
    }))
  const mark = (set) => (id ? journal((db) => db.collection('emails').updateOne({ _id: id }, { $set: set })) : null)
  // Youssef gets a copy of everything, except the notices already sent to him.
  // E-mails that may be kept (`keepBody`) are copied as they are, in blind copy.
  // The others carry a private link (sign-in, client page): he gets a separate
  // copy with the link masked, so a copy can never open somebody's account.
  const copyTo = category !== 'internal' ? (await journal(copyAddress)) || '' : ''
  const copy = keepBody ? copyTo : ''

  sgMail.setApiKey(apiKey)
  try {
    await sgMail.send({
      to,
      bcc: copy && copy !== String(to).toLowerCase() ? copy : undefined,
      from: { email: sender, name: fromName || 'YouSeed' },
      replyTo: replyTo || process.env.SENDGRID_REPLY_TO || from,
      subject,
      text,
      html,
      headers,
      categories: category ? [category] : undefined,
      // Comes back on every SendGrid event, so delivery status lands on the right journal row.
      customArgs: id ? { emailId: String(id) } : undefined,
    })
  } catch (err) {
    await mark({ status: 'failed', error: String((err && err.message) || err).slice(0, 300) })
    throw err
  }
  await mark({ status: 'sent', from: sender, sentAt: new Date() })

  if (copyTo && !keepBody && copyTo !== String(to).toLowerCase()) {
    const mask = (s) => String(s || '').replace(/([?&](?:amp;)?t=)[^\s"'<>&)]+/g, '$1(lien-masqué)')
    await sgMail
      .send({ to: copyTo, from: { email: sender, name: fromName || 'YouSeed' }, subject: `[Copie → ${to}] ${subject}`, text: mask(text), html: mask(html), categories: ['copy'] })
      .catch((err) => console.error('copy failed', err && err.message))
  }
}

/**
 * A page of the site, opened in the language the e-mail was written in: the
 * front end reads `?lang=` first, before the browser's own language.
 */
/**
 * A page of the site, opened in the reader's language. Beyond French, Dutch and
 * English, the languages of OUTREACH_LANG are understood by the pro page and
 * the unsubscribe page (src/i18n/extra); every other page falls back to English.
 */
function pageUrl(path, locale) {
  // `?lang=` goes before the anchor, or the browser reads it as part of the anchor.
  const [url, hash] = siteUrl(path).split('#')
  const lang = ['fr', 'nl', 'en', ...Object.values(OUTREACH_LANG)].includes(locale) ? `${url.includes('?') ? '&' : '?'}lang=${locale}` : ''
  return `${url}${lang}${hash ? `#${hash}` : ''}`
}

// ── Branded layout ──────────────────────────────────────────────────────────

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
}

// The plan world of the site (DESIGN.md), in what e-mail clients understand: tables, inline styles, PNG and JPEG
// only (no SVG, no WebP), Archivo where the client loads web fonts (Apple Mail), Arial elsewhere.
const E = {
  ink: '#0F1B2D', inkSoft: '#3B4A5F', inkFaint: '#56647A', blue: '#2340C8', pollen: '#FFD23F', leafText: '#0E6E46',
  air: '#F4F6F9', paper: '#FFFFFF', line: '#C2C7CE', lineSoft: '#E4EAF3',
  font: "Archivo,'Helvetica Neue',Helvetica,Arial,sans-serif",
}

/**
 * Where YouSeed lives besides the mailbox: the site and the two public pages (Instagram @youseed.eu, the Facebook
 * page « YouSeed · 3 devis de pros »). Shown under every branded e-mail, never under an internal notice.
 */
const SOCIAL = [
  ['youseed.eu', () => siteUrl('/')],
  ['Instagram', () => 'https://www.instagram.com/youseed.eu/'],
  ['Facebook', () => 'https://www.facebook.com/1548285778360262'],
]

/**
 * The pictures of the e-mails, hosted on the site (public/email, drawn by scripts/email-images.mjs; photos of the
 * trades from public/photos/metiers). Every one has its alt text, in the reader's language.
 */
const ART_ALT = {
  seme: { fr: 'Une graine plantée, trois racines vers trois pros', nl: 'Een zaadje geplant, drie wortels naar drie vakmensen', en: 'A seed planted, three roots towards three pros' },
  devis: { fr: 'Un devis reçu', nl: 'Een offerte ontvangen', en: 'A quote received' },
  message: { fr: 'Un message sur YouSeed', nl: 'Een bericht op YouSeed', en: 'A message on YouSeed' },
  accord: { fr: 'Le client et le pro se rejoignent', nl: 'Klant en vakman vinden elkaar', en: 'Client and pro come together' },
  cle: { fr: 'La clé de votre espace pro', nl: 'De sleutel van uw pro-ruimte', en: 'The key to your pro area' },
  solde: { fr: 'Votre solde de contacts', nl: 'Uw contactsaldo', en: 'Your contact balance' },
}
function art(name, locale) {
  const alt = ART_ALT[name]
  return { src: siteUrl(`/email/${name}.png`), alt: alt[locale] || alt.fr || alt.en, width: 504, height: 212 }
}
/** The photo of a trade (one per sector, 1152 × 720), or a drawing when the sector is unknown. */
function tradePhoto(slug, locale) {
  if (!SECTORS[slug]) return art('seme', locale)
  return { src: siteUrl(`/photos/metiers/${slug}.jpg`), alt: sectorName(slug, locale), width: 504, height: 315 }
}

/**
 * The small print under an e-mail. A line that ends with « label : https://… »
 * (the opt-out) becomes a real link on its label instead of a long raw address:
 * an outlined button in branded e-mails, a plain underlined link in personal
 * ones. The text version keeps the address as written.
 */
function footerHtml(footer, asButton) {
  return String(footer)
    .split('\n')
    .map((line) => {
      const m = /^(.*?)\s?:\s(https?:\/\/\S+)$/.exec(line)
      if (!m) return esc(line).replace(/(https?:\/\/[^\s<]+)/g, (u) => `<a href="${u}" style="color:${E.inkFaint};text-decoration:underline">${u.replace(/^https?:\/\//, '')}</a>`)
      const before = m[1].trim()
      const cut = Math.max(before.lastIndexOf('. '), before.lastIndexOf('! '), before.lastIndexOf('? '))
      const intro = cut >= 0 ? before.slice(0, cut + 1) : ''
      const label = cut >= 0 ? before.slice(cut + 2).trim() : before
      const link = asButton
        ? `<a href="${esc(m[2])}" style="display:inline-block;margin-top:8px;padding:7px 14px;border:1px solid ${E.line};border-radius:8px;background:${E.paper};color:${E.inkSoft};text-decoration:none;font-weight:600">${esc(label)}</a>`
        : `<a href="${esc(m[2])}" style="color:${E.inkSoft};text-decoration:underline">${esc(label)}</a>`
      return `${intro ? `${esc(intro)}<br>` : ''}${link}`
    })
    .join('<br>')
}

/**
 * blocks: strings (paragraphs) or { rows: [[label, value]] } or { button: [label, url] } or { small: text }
 * or { steps: [text, …] } (numbered, like the planting on the site).
 * `hero` ({ src, alt, width, height }, from art() or tradePhoto()): the picture at the top of the card.
 * `tag`: a short highlighter label above the title (« Gratuit pour toi »).
 * The text version is derived from the same blocks so both always say the same thing.
 */
function compose({ title, blocks, footer, hero, tag, social = true }) {
  const p = (body, style = '') => `<p style="margin:0 0 16px;font-family:${E.font};font-size:16px;line-height:1.6;color:${E.inkSoft};${style}">${body}</p>`
  const htmlBlocks = blocks
    .map((b) => {
      if (typeof b === 'string') return b ? p(esc(b).replace(/\n/g, '<br>')) : ''
      if (b.rows) {
        const rows = b.rows.filter(([, v]) => v)
        return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="width:100%;border-collapse:separate;margin:6px 0 22px;border:1px solid ${E.line};border-radius:8px">${rows
          .map(
            ([k, v], i) =>
              `<tr><td style="padding:10px 14px;${i ? `border-top:1px solid ${E.lineSoft};` : ''}font-family:${E.font};font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:${E.inkFaint};width:32%;vertical-align:top">${esc(k)}</td><td style="padding:10px 14px;${i ? `border-top:1px solid ${E.lineSoft};` : ''}border-left:1px solid ${E.lineSoft};font-family:${E.font};font-size:15px;line-height:1.45;color:${E.ink};vertical-align:top">${esc(v).replace(/\n/g, '<br>')}</td></tr>`,
          )
          .join('')}</table>`
      }
      if (b.steps)
        return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 20px">${b.steps
          .map(
            (s, i) =>
              `<tr><td style="padding:0 14px 12px 0;vertical-align:top"><div style="width:24px;height:24px;border:1.5px solid ${E.ink};border-radius:50%;text-align:center;font-family:${E.font};font-size:12px;font-weight:700;line-height:24px;color:${E.ink}">${i + 1}</div></td><td style="padding:2px 0 12px;font-family:${E.font};font-size:16px;line-height:1.5;color:${E.ink};vertical-align:top">${esc(s)}</td></tr>`,
          )
          .join('')}</table>`
      if (b.button)
        return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 8px"><tr><td style="background:${E.pollen};border:1.5px solid ${E.ink};border-radius:8px"><a href="${esc(b.button[1])}" style="display:inline-block;padding:14px 26px;font-family:${E.font};font-size:16px;font-weight:700;color:${E.ink};text-decoration:none">${esc(b.button[0])}&nbsp;&rarr;</a></td></tr></table>`
      if (b.small) return `<p style="margin:20px 0 0;padding-top:16px;border-top:1px solid ${E.lineSoft};font-family:${E.font};font-size:13px;line-height:1.55;color:${E.inkFaint}">${esc(b.small).replace(/\n/g, '<br>')}</p>`
      return ''
    })
    .join('')
  // The first lines show next to the subject in the inbox.
  const first = blocks.find((b) => typeof b === 'string' && b)
  const preheader = first ? first.replace(/\s+/g, ' ').slice(0, 140) : ''
  const picture = hero
    ? `<tr><td class="ys-pad" style="padding:28px 28px 0"><img src="${esc(hero.src)}" width="${hero.width || 504}" alt="${esc(hero.alt)}" style="display:block;width:100%;max-width:${hero.width || 504}px;height:auto;border:0;border-radius:10px;background:${E.air};font-family:${E.font};font-size:13px;color:${E.inkFaint}"></td></tr>`
    : ''

  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light">
<title>${esc(title)}</title>
<style>@font-face{font-family:Archivo;font-weight:100 900;font-stretch:62% 125%;src:url(${siteUrl('/fonts/archivo-latin.woff2')}) format('woff2')}
@media (max-width:600px){.ys-pad{padding-left:20px!important;padding-right:20px!important}.ys-h1{font-size:26px!important}}</style></head>
<body style="margin:0;padding:0;background:${E.air};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${E.air}">${esc(preheader)}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="width:100%;background:${E.air}"><tr><td align="center" style="padding:28px 12px 32px">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="560" style="width:100%;max-width:560px">
<tr><td style="padding:0 4px 16px"><a href="${siteUrl('/')}" style="text-decoration:none"><img src="${siteUrl('/email/logo.png')}" width="149" height="34" alt="youseed" style="display:block;border:0;font-family:${E.font};font-size:22px;font-weight:800;color:${E.ink}"></a></td></tr>
<tr><td style="background:${E.paper};border:1px solid ${E.line};border-radius:12px">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="width:100%">
${picture}
<tr><td class="ys-pad" style="padding:${hero ? 26 : 32}px 28px 30px">
${tag ? `<div style="display:inline-block;margin:0 0 12px;padding:5px 11px;background:${E.pollen};border:1.5px solid ${E.ink};border-radius:6px;font-family:${E.font};font-size:13px;font-weight:800;color:${E.ink}">${esc(tag)}</div>` : ''}
<h1 class="ys-h1" style="margin:0 0 18px;font-family:${E.font};font-stretch:118%;font-size:30px;line-height:1.15;font-weight:800;letter-spacing:-0.02em;color:${E.leafText}">${esc(title)}</h1>
${htmlBlocks}
</td></tr></table>
</td></tr>
${social ? `<tr><td style="padding:18px 4px 0;font-family:${E.font};font-size:13px;line-height:1.6;color:${E.inkFaint}">${SOCIAL.map(([label, url]) => `<a href="${esc(url())}" style="color:${E.blue};font-weight:700;text-decoration:none">${esc(label)}</a>`).join(`<span style="color:${E.line}">&nbsp;&nbsp;·&nbsp;&nbsp;</span>`)}</td></tr>` : ''}
<tr><td style="padding:${social ? 10 : 18}px 4px 0;font-family:${E.font};font-size:12px;line-height:1.6;color:${E.inkFaint}">${footerHtml(footer || legalLine(), true)}</td></tr>
</table>
</td></tr></table></body></html>`

  const text = [
    tag ? `[${tag}]` : '',
    title,
    '',
    ...blocks.map((b) => {
      if (typeof b === 'string') return b ? `${b}\n` : ''
      if (b.rows) return b.rows.filter(([, v]) => v).map(([k, v]) => `${k} : ${v}`).join('\n') + '\n'
      if (b.steps) return b.steps.map((s, i) => `${i + 1}. ${s}`).join('\n') + '\n'
      if (b.button) return `${b.button[0]} : ${b.button[1]}\n`
      if (b.small) return `${b.small}\n`
      return ''
    }),
    '—',
    ...(social ? [SOCIAL.map(([label, url]) => `${label} : ${url()}`).join('\n')] : []),
    footer || legalLine(),
  ]
    .filter((line, i) => i > 0 || line)
    .join('\n')

  return { html, text }
}

/**
 * The bottom of every e-mail, kept to one line: the name and the legal notice.
 * Company, enterprise number and address are on /mentions-legales, not here.
 */
function legalLine() {
  return `YouSeed — ${siteUrl('/mentions-legales')}`
}

/**
 * Who writes, in every e-mail sent to a prospect: the publisher's name and company number, the legal page
 * holding the rest. The Belgian Code of economic law (art. XII.13) wants the sender of an advertisement to be
 * clearly identifiable. The street address stays off e-mails (Youssef's choice, 2 December 2026) except where a
 * country's rule asks for it in every message (`postalAddress` in catalog.js: the United States, CAN-SPAM).
 */
const SENDER_IDENTITY = 'SEDDIKI.WORK — BE0798.906.846'
const POSTAL_ADDRESS = 'Boulevard Louis Mettewie 42/14, 1080 Brussels, Belgium'

/** The sender lines of an e-mail to a prospect of this region. */
function prospectLegal(region) {
  const country = REGIONS[region] && REGIONS[region].country
  const rule = (country && PROSPECTING[country]) || {}
  return `${legalLine()}\n${SENDER_IDENTITY}${rule.postalAddress ? `, ${POSTAL_ADDRESS}` : ''}`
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

/** The project as a pro may see it before a deal: never the client's name, phone or e-mail. */
function requestRows(r, locale) {
  const l = L[locale]
  const rows = [
    [l.sector, sectorName(r.sector, locale)],
    [l.services, serviceNames(r.sector, r.services, locale).join(', ')],
    // The client's answers to the trade's questions: what the price depends on.
    ...answerRows(r.sector, r.details, locale),
    [l.region, `${regionName(r.region, locale)}${r.postalCode ? ` — ${r.postalCode}` : ''}`],
    [l.timing, r.timing ? timingName(r.sector, r.timing, locale) || l.timings[r.timing] : ''],
    [l.budget, r.budget],
    [l.type, r.requesterType ? l.types[r.requesterType] : ''],
  ]
  if (r.source === 'tender') rows.push([l.deadline, r.deadline], [l.source, r.sourceUrl])
  return rows
}

/** « 5 % » — the commission rate as written in an e-mail. */
function commissionRate(locale, bp = COMMISSION_BP) {
  const rate = new Intl.NumberFormat(locale === 'nl' ? 'nl-BE' : locale === 'en' ? 'en-GB' : 'fr-BE', { maximumFractionDigits: 2 }).format(bp / 100)
  return locale === 'en' ? `${rate}%` : `${rate} %`
}

/** The client's private page: the request, the pros' messages and their quotes. The link is the key. */
function clientPage(request) {
  return request.clientToken ? pageUrl(`/ma-demande?t=${encodeURIComponent(request.clientToken)}`, request.locale) : siteUrl('/')
}

function longDate(value, locale) {
  return new Intl.DateTimeFormat(locale === 'nl' ? 'nl-BE' : locale === 'en' ? 'en-GB' : 'fr-BE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Brussels' }).format(new Date(value))
}

// Request received, pros already found (or not yet). The client never gets a
// pro's phone or e-mail here: they talk on the private page.
/**
 * How a requester is addressed. A private person is on first-name terms
 * (« tu », « je »); a company, a property manager, a municipality or an
 * association is addressed formally (« vous », « u ») — see BRAND.md, § voice.
 * English has one form.
 */
function voice(request) {
  const locale = request.locale
  return request.requesterType && request.requesterType !== 'particulier' && (locale === 'fr' || locale === 'nl') ? `${locale}Pro` : locale
}

function requesterUpdate(request, partners, { first }) {
  const locale = request.locale
  const list = partners.map((p) => `• ${p.company}${p.city ? ` (${p.city})` : ''}`).join('\n')
  const many = partners.length > 1
  const T = {
    fr: {
      subject: partners.length ? `${partners.length} pro${many ? 's' : ''} pour ta demande — ${sectorName(request.sector, 'fr')}` : 'Demande bien reçue — on cherche tes pros',
      title: partners.length ? (first ? 'C’est parti : tes pros arrivent' : 'Un pro de plus pour ta demande') : 'C’est semé.',
      found: `Bonjour ${request.name},\n\n${many ? 'Ces professionnels ont' : 'Ce professionnel a'} reçu ta demande. Les messages et les devis arrivent sur ta page privée :`,
      none: `Bonjour ${request.name},\n\nTa demande est enregistrée : tu recevras un e-mail dès qu’un professionnel la reçoit. Si personne n’est disponible dans les 48 heures, nous te le dirons franchement.`,
      tip: 'Ton téléphone et ton e-mail restent cachés : tu ne les donnes qu’au professionnel dont tu acceptes le devis. Compare calmement, le service est gratuit pour toi.',
      tipPaid: 'Ton téléphone et ton e-mail restent cachés : tu ne les donnes qu’au professionnel dont tu acceptes le devis. Compare calmement : rien d’autre à payer que le 1 € déjà réglé.',
      cta: 'Ouvrir ma page',
      keep: 'Garde cet e-mail : ce lien est ta clé pour suivre ta demande.',
      recap: 'Ta demande',
      free: 'Gratuit pour toi',
      photo: (what) => `Quelques photos aident un pro à donner son prix sans se déplacer. À montrer : ${what} Tu les ajoutes sur ta page.`,
      steps: (n) => ['Ta graine est plantée.', 'Ta demande part vers les pros de ce métier dans ta région.', `Jusqu’à ${n} pros te répondent sur ta page privée.`],
    },
    nl: {
      subject: partners.length ? `${partners.length} vakman${many ? 'nen' : ''} voor je aanvraag — ${sectorName(request.sector, 'nl')}` : 'Aanvraag ontvangen — we zoeken je vakmannen',
      title: partners.length ? (first ? 'We zijn vertrokken: je vakmannen komen eraan' : 'Nog een vakman voor je aanvraag') : 'Gezaaid.',
      found: `Hallo ${request.name},\n\n${many ? 'Deze vakmensen hebben' : 'Deze vakman heeft'} je aanvraag ontvangen. Berichten en offertes komen op je privépagina:`,
      none: `Hallo ${request.name},\n\nJe aanvraag is geregistreerd: je krijgt een e-mail zodra een vakman ze ontvangt. Is er binnen 48 uur niemand beschikbaar, dan zeggen we je dat eerlijk.`,
      tip: 'Je telefoonnummer en e-mailadres blijven verborgen: je geeft ze alleen aan de vakman van wie je de offerte aanvaardt. Vergelijk rustig, de dienst is gratis voor jou.',
      tipPaid: 'Je telefoonnummer en e-mailadres blijven verborgen: je geeft ze alleen aan de vakman van wie je de offerte aanvaardt. Vergelijk rustig: niets anders te betalen dan de 1 € die je al betaalde.',
      cta: 'Mijn pagina openen',
      keep: 'Bewaar deze e-mail: deze link is je sleutel om je aanvraag te volgen.',
      recap: 'Je aanvraag',
      free: 'Gratis voor jou',
      photo: (what) => `Met enkele foto’s kan een vakman een prijs geven zonder langs te komen. Wat je best toont: ${what} Je voegt ze toe op je pagina.`,
      steps: (n) => ['Je zaadje is geplant.', 'Je aanvraag gaat naar de vakmensen van dit vak in je regio.', `Tot ${n} vakmensen antwoorden je op je privépagina.`],
    },
    frPro: {
      subject: partners.length ? `${partners.length} pro${many ? 's' : ''} pour votre demande — ${sectorName(request.sector, 'fr')}` : 'Demande bien reçue — nous cherchons vos pros',
      title: partners.length ? (first ? 'C’est parti : vos pros arrivent' : 'Un pro de plus pour votre demande') : 'C’est semé.',
      found: `Bonjour ${request.name},\n\n${many ? 'Ces professionnels ont' : 'Ce professionnel a'} reçu votre demande. Les messages et les devis arrivent sur votre page privée :`,
      none: `Bonjour ${request.name},\n\nVotre demande est enregistrée : vous recevrez un e-mail dès qu’un professionnel la reçoit. Si personne n’est disponible dans les 48 heures, nous vous le dirons franchement.`,
      tip: 'Votre téléphone et votre e-mail restent cachés : vous ne les donnez qu’au professionnel dont vous acceptez le devis. Comparez à votre rythme, le service est gratuit pour vous.',
      tipPaid: 'Votre téléphone et votre e-mail restent cachés : vous ne les donnez qu’au professionnel dont vous acceptez le devis. Comparez à votre rythme : rien d’autre à payer que le 1 € déjà réglé.',
      cta: 'Ouvrir ma page',
      keep: 'Gardez cet e-mail : ce lien est votre clé pour suivre votre demande.',
      recap: 'Votre demande',
      free: 'Gratuit pour vous',
      photo: (what) => `Quelques photos aident un pro à donner son prix sans se déplacer. À montrer : ${what} Vous les ajoutez sur votre page.`,
      steps: (n) => ['Votre graine est plantée.', 'Votre demande part vers les pros de ce métier dans votre région.', `Jusqu’à ${n} pros vous répondent sur votre page privée.`],
    },
    nlPro: {
      subject: partners.length ? `${partners.length} vakman${many ? 'nen' : ''} voor uw aanvraag — ${sectorName(request.sector, 'nl')}` : 'Aanvraag ontvangen — we zoeken uw vakmannen',
      title: partners.length ? (first ? 'We zijn vertrokken: uw vakmannen komen eraan' : 'Nog een vakman voor uw aanvraag') : 'Gezaaid.',
      found: `Dag ${request.name},\n\n${many ? 'Deze vakmensen hebben' : 'Deze vakman heeft'} uw aanvraag ontvangen. Berichten en offertes komen op uw privépagina:`,
      none: `Dag ${request.name},\n\nUw aanvraag is geregistreerd: u krijgt een e-mail zodra een vakman ze ontvangt. Is er binnen 48 uur niemand beschikbaar, dan zeggen we u dat eerlijk.`,
      tip: 'Uw telefoonnummer en e-mailadres blijven verborgen: u geeft ze alleen aan de vakman van wie u de offerte aanvaardt. Vergelijk rustig, de dienst is gratis voor u.',
      tipPaid: 'Uw telefoonnummer en e-mailadres blijven verborgen: u geeft ze alleen aan de vakman van wie u de offerte aanvaardt. Vergelijk rustig: niets anders te betalen dan de 1 € die u al betaalde.',
      cta: 'Mijn pagina openen',
      keep: 'Bewaar deze e-mail: deze link is uw sleutel om uw aanvraag te volgen.',
      recap: 'Uw aanvraag',
      free: 'Gratis voor u',
      photo: (what) => `Met enkele foto’s kan een vakman een prijs geven zonder langs te komen. Wat u best toont: ${what} U voegt ze toe op uw pagina.`,
      steps: (n) => ['Uw zaadje is geplant.', 'Uw aanvraag gaat naar de vakmensen van dit vak in uw regio.', `Tot ${n} vakmensen antwoorden u op uw privépagina.`],
    },
    en: {
      subject: partners.length ? `${partners.length} pro${many ? 's' : ''} for your request — ${sectorName(request.sector, 'en')}` : 'Request received — we’re finding your pros',
      title: partners.length ? (first ? 'You’re all set: your pros are on their way' : 'One more pro for your request') : 'Planted.',
      found: `Hi ${request.name},\n\n${many ? 'These professionals have' : 'This professional has'} received your request. Messages and quotes arrive on your private page:`,
      none: `Hi ${request.name},\n\nYour request is saved: you’ll get an email as soon as one receives it. If nobody is available within 48 hours, we will tell you plainly.`,
      tip: 'Your phone number and email stay hidden: you only share them with the professional whose quote you accept. Compare at your own pace, the service is free for you.',
      tipPaid: 'Your phone number and email stay hidden: you only share them with the professional whose quote you accept. Compare at your own pace: nothing else to pay beyond the €1 already paid.',
      cta: 'Open my page',
      keep: 'Keep this email: the link is your key to follow your request.',
      recap: 'Your request',
      free: 'Free for you',
      photo: (what) => `A few photos help a pro give a price without coming over. What to show: ${what} You add them on your page.`,
      steps: (n) => ['Your seed is planted.', 'Your request goes to the pros of this trade in your area.', `Up to ${n} pros reply on your private page.`],
    },
  }[voice(request)]
  const tip = request.feeCents && request.feePaidAt ? T.tipPaid : T.tip
  // Confirmation on a durable medium of the consent to start at once and of the acknowledgement (Directive 2011/83, art. 8.7).
  const when = request.waiverAt ? longDate(request.waiverAt, ['fr', 'nl', 'en'].includes(locale) ? locale : 'fr') : ''
  const paidAmount = request.feeCents ? euros(request.feeCents, locale) : ''
  const confirm = request.feePaidAt
    ? {
        fr: `Confirmation : le ${when}, tu as payé ${paidAmount} et demandé que ta demande soit publiée auprès des pros dès le paiement, en reconnaissant perdre ton droit de rétractation de 14 jours une fois qu’elle l’est.`,
        frPro: `Confirmation : le ${when}, vous avez payé ${paidAmount} et demandé que la demande soit publiée auprès des pros dès le paiement, en reconnaissant perdre le droit de rétractation de 14 jours une fois qu’elle l’est.`,
        nl: `Bevestiging: op ${when} betaalde je ${paidAmount} en vroeg je dat je aanvraag meteen na de betaling bij de vakmensen verschijnt, met de erkenning dat je je herroepingsrecht van 14 dagen verliest zodra dat gebeurd is.`,
        nlPro: `Bevestiging: op ${when} betaalde u ${paidAmount} en vroeg u dat de aanvraag meteen na de betaling bij de vakmensen verschijnt, met de erkenning dat het herroepingsrecht van 14 dagen vervalt zodra dat gebeurd is.`,
        en: `Confirmation: on ${when} you paid ${paidAmount} and asked for your request to be published to pros as soon as you paid, acknowledging that you lose your 14-day right of withdrawal once it is.`,
      }[voice(request)]
    : ''
  // « Jusqu'à » three pros, ten with the plante express (matching.poolOf).
  const pool = { fr: request.express ? 'dix' : 'trois', nl: request.express ? 'tien' : 'drie', en: request.express ? 'ten' : 'three' }[['nl', 'en'].includes(locale) ? locale : 'fr']
  // The one thing that brings a price sooner than a longer form: the right photos for this trade.
  const photos = first ? photoTip(request.sector, ['nl', 'en'].includes(locale) ? locale : 'fr') : null
  const blocks = partners.length ? [T.found, list, tip] : [T.none, { steps: T.steps(pool) }, ...(photos ? [T.photo(photos)] : [])]
  blocks.push({ button: [T.cta, clientPage(request)] }, { small: `${confirm ? `${confirm}\n` : ''}${T.keep}\n${T.recap} : ${request.description}` })
  const free = !request.feeCents && !request.feePaidAt
  const { html, text } = compose({ title: T.title, blocks, hero: art('seme', locale), tag: first && free ? T.free : '' })
  // The body carries the private link: not kept in the journal.
  return send({ to: request.email, subject: T.subject, html, text, category: 'requester' })
}

/**
 * A new request for a pro. It carries the project, never the client's contact
 * details — those come with the acceptance of a quote (quoteDecisionToPro) —
 * and no reply-to pointing at the client.
 */
function partnerLead(partner, request, match) {
  const locale = partner.locale
  const tender = request.source === 'tender'
  const success = match.paidWith === 'success'
  const price = match.paidWith === 'wallet' && match.priceCents > 0 ? euros(match.priceCents, locale) : null
  // The Christmas offer: a seasonal request (tree, lights) costs nothing until the end of the year.
  const offered = match.paidWith === 'wallet' && !match.priceCents
  const rate = commissionRate(locale, match.commissionBp)
  const T = {
    fr: {
      subject: `Nouvelle demande : ${request.title || sectorName(request.sector, 'fr')} — ${regionName(request.region, 'fr')}`,
      title: tender ? 'Nouvel appel d’offres pour vous' : 'Nouvelle demande pour vous',
      intro: tender
        ? 'Un pouvoir public a publié ce marché dans votre secteur et votre région. Le dossier complet est sur la page officielle.'
        : `Ce client attend votre message. Écrivez-lui et envoyez votre devis depuis votre espace pro : sa demande est partie chez ${match.poolSize > 1 ? `${match.poolSize} pros au maximum` : 'vous seul pour l’instant'}.`,
      hidden: `Son téléphone et son e-mail vous sont communiqués dès qu’il accepte votre devis sur YouSeed. Commission : ${rate} du montant HTVA du devis accepté.`,
      cost: success ? 'Formule au succès : aucun contact à payer.' : price ? `Contact débité : ${price} HTVA.` : offered ? 'Contact offert : les demandes de Noël sont gratuites jusqu’au 31 décembre.' : 'Contact offert (bienvenue chez YouSeed).',
      dispute: tender ? '' : 'Demande hors sujet ou client qui ne répond pas ? Signalez-la depuis votre espace pro sous 7 jours : le contact est recrédité.',
      cta: tender ? 'Ouvrir mon espace pro' : 'Répondre au client',
    },
    nl: {
      subject: `Nieuwe aanvraag: ${request.title || sectorName(request.sector, 'nl')} — ${regionName(request.region, 'nl')}`,
      title: tender ? 'Nieuwe overheidsopdracht voor u' : 'Nieuwe aanvraag voor u',
      intro: tender
        ? 'Een overheid heeft deze opdracht gepubliceerd in uw sector en regio. Het volledige dossier staat op de officiële pagina.'
        : `Deze klant wacht op uw bericht. Schrijf en bezorg uw offerte via uw pro-ruimte: de aanvraag ging naar ${match.poolSize > 1 ? `maximaal ${match.poolSize} vakmensen` : 'voorlopig alleen u'}.`,
      hidden: `Telefoonnummer en e-mailadres van de klant krijgt u zodra uw offerte op YouSeed aanvaard is. Commissie: ${rate} van het bedrag excl. btw van de aanvaarde offerte.`,
      cost: success ? 'Succesformule: geen contact te betalen.' : price ? `Aangerekend contact: ${price} excl. btw.` : offered ? 'Gratis contact: kerstaanvragen zijn gratis tot 31 december.' : 'Gratis contact (welkom bij YouSeed).',
      dispute: tender ? '' : 'Aanvraag naast de kwestie of klant die niet antwoordt? Meld het binnen 7 dagen in uw pro-ruimte: het contact wordt teruggestort.',
      cta: tender ? 'Mijn pro-ruimte openen' : 'De klant antwoorden',
    },
    en: {
      subject: `New request: ${request.title || sectorName(request.sector, 'en')} — ${regionName(request.region, 'en')}`,
      title: tender ? 'New public tender for you' : 'New request for you',
      intro: tender
        ? 'A public body published this tender in your sector and region. The full file is on the official page.'
        : `This client is waiting for your message. Write to them and send your quote from your pro area: the request went to ${match.poolSize > 1 ? `up to ${match.poolSize} pros` : 'only you so far'}.`,
      hidden: `You get the client’s phone and email as soon as they accept your quote on YouSeed. Commission: ${rate} of the accepted quote’s amount excl. VAT.`,
      cost: success ? 'Success plan: no contact to pay.' : price ? `Contact charged: ${price} excl. VAT.` : offered ? 'Free contact: Christmas requests are free until 31 December.' : 'Free contact (welcome to YouSeed).',
      dispute: tender ? '' : 'Off-topic request or a client who never answers? Flag it in your pro area within 7 days and the contact is credited back.',
      cta: tender ? 'Open my pro area' : 'Reply to the client',
    },
  }[locale]
  const small = [tender ? '' : T.hidden, T.cost, T.dispute].filter(Boolean).join('\n')
  const { html, text } = compose({
    hero: tradePhoto(request.sector, locale),
    title: T.title,
    blocks: [T.intro, { rows: requestRows(request, locale) }, request.description, { button: [T.cta, pageUrl('/espace-pro', locale)] }, { small }],
  })
  return send({ to: partner.email, subject: T.subject, html, text, category: 'lead' })
}

/**
 * A new request in the pro's list (matching.announce): nothing is charged yet. The pro takes it from their pro
 * area; whatever places are left after `hours` are given automatically to pros who accept that. No client name,
 * no contact details, the description masked like in the list.
 */
function partnerOpportunity(partner, request, { priceCents, hours, express, success }) {
  const locale = ['fr', 'nl', 'en'].includes(partner.locale) ? partner.locale : 'fr'
  const price = priceCents ? euros(priceCents, locale) : null
  const T = {
    fr: {
      subject: `À prendre : ${request.title || sectorName(request.sector, 'fr')} — ${regionName(request.region, 'fr')}`,
      title: 'Une nouvelle demande dans votre zone',
      intro: `Un client vient de déposer cette demande. Trois pros au plus la prennent : le premier qui la prend depuis son espace pro écrit au client avant les autres. Sans preneur dans les ${hours} heures, les places libres sont attribuées automatiquement.`,
      cost: price ? `Prix du contact si vous la prenez : ${price} HTVA.` : success ? 'Formule au succès : aucun contact à payer si vous la prenez.' : 'Si vous la prenez, elle utilise un de vos contacts offerts.',
      cta: 'Voir et prendre la demande',
    },
    nl: {
      subject: `Te nemen: ${request.title || sectorName(request.sector, 'nl')} — ${regionName(request.region, 'nl')}`,
      title: 'Een nieuwe aanvraag in uw regio',
      intro: `Een klant heeft net deze aanvraag ingediend. Hoogstens drie vakmensen nemen ze: wie ze eerst neemt in de pro-ruimte, schrijft de klant als eerste. Neemt niemand ze binnen ${hours} uur, dan worden de vrije plaatsen automatisch toegewezen.`,
      cost: price ? `Prijs van het contact als u ze neemt: ${price} excl. btw.` : success ? 'Succesformule: geen contact te betalen als u ze neemt.' : 'Neemt u ze, dan gebruikt ze een van uw gratis contacten.',
      cta: 'De aanvraag bekijken en nemen',
    },
    en: {
      subject: `Up for grabs: ${request.title || sectorName(request.sector, 'en')} — ${regionName(request.region, 'en')}`,
      title: 'A new request in your area',
      intro: `A client has just posted this request. Three pros at most take it: whoever takes it first from their pro area writes to the client first. If nobody takes it within ${hours} hours, the free places are given automatically.`,
      cost: price ? `Contact price if you take it: ${price} excl. VAT.` : success ? 'Success plan: no contact to pay if you take it.' : 'If you take it, it uses one of your free contacts.',
      cta: 'See and take the request',
    },
  }[locale]
  const { html, text } = compose({
    hero: tradePhoto(request.sector, locale),
    title: T.title,
    blocks: [T.intro, { rows: requestRows(request, locale) }, maskContacts(request.description || '').text, { button: [T.cta, pageUrl('/espace-pro#market', locale)] }, { small: T.cost }],
  })
  return send({ to: partner.email, subject: `${express ? 'Express · ' : ''}${T.subject}`, html, text, category: 'opportunity' })
}

/**
 * A prospect said yes: their account is prepared, one link to check it and
 * switch it on. The body carries a sign-in link, so it is never kept in the
 * journal (no `keepBody`); Youssef's copy has the link masked.
 */
function partnerInvite(partner, token, { by }) {
  const locale = partner.locale
  const url = pageUrl(`/espace-pro?t=${encodeURIComponent(token)}`, locale)
  const T = {
    fr: {
      subject: 'Votre compte YouSeed est prêt',
      title: `Votre compte est prêt, ${partner.company}`,
      body: `Merci pour votre réponse. Votre compte est prêt, avec ce que votre site indique : société, secteur, zone. Un clic sur le bouton l’active, sans rien remplir. Vos 2 premiers contacts sont offerts ; ensuite, chaque contact reçu est facturé au prix de son secteur, et une commission de ${commissionRate('fr')} s’applique au devis qu’un client accepte sur YouSeed. En activant le compte, vous acceptez ces conditions.`,
      cta: 'Activer mon compte',
      small: 'Lien valable 7 jours. Tant que vous n’avez pas cliqué, le compte reste inactif et rien n’est dû.',
    },
    nl: {
      subject: 'Uw YouSeed-account staat klaar',
      title: `Uw account staat klaar, ${partner.company}`,
      body: `Bedankt voor uw antwoord. Uw account staat klaar, met wat op uw website staat: bedrijf, sector, regio. Eén klik op de knop activeert het, zonder iets in te vullen. Uw eerste 2 contacten zijn gratis; daarna wordt elk ontvangen contact aangerekend tegen de prijs van zijn sector, en geldt een commissie van ${commissionRate('nl')} op de offerte die een klant via YouSeed aanvaardt. Door het account te activeren, aanvaardt u deze voorwaarden.`,
      cta: 'Mijn account activeren',
      small: 'Link 7 dagen geldig. Zolang u niet klikt, blijft het account inactief en bent u niets verschuldigd.',
    },
    en: {
      subject: 'Your YouSeed account is ready',
      title: `Your account is ready, ${partner.company}`,
      body: `Thank you for your reply. Your account is ready, with what your website says: company, sector, area. One click on the button switches it on, nothing to fill in. Your first 2 contacts are free; after that, each contact received is charged at its sector’s price, and a ${commissionRate('en')} commission applies to the quote a client accepts on YouSeed. By activating the account, you accept these terms.`,
      cta: 'Activate my account',
      small: 'Link valid for 7 days. Until you click, the account stays inactive and nothing is owed.',
    },
  }[locale]
  const { html, text } = compose({ title: T.title, blocks: [T.body, { button: [T.cta, url] }, { small: T.small }], hero: art('cle', partner.locale) })
  return send({ to: partner.email, subject: T.subject, html, text, category: 'pro-invite', by })
}

function partnerLink(partner, token, { welcome }) {
  const locale = partner.locale
  const url = pageUrl(`/espace-pro?t=${encodeURIComponent(token)}`, locale)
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
  const { html, text } = compose({ title: T.title, blocks: [T.body, { button: [T.cta, url] }, { small: T.small }], hero: art('cle', partner.locale) })
  return send({ to: partner.email, subject: T.subject, html, text, category: 'pro-auth' })
}

function partnerLowBalance(partner) {
  const locale = partner.locale
  const T = {
    fr: { subject: 'Votre solde YouSeed est épuisé', title: 'Des demandes vous attendent', body: 'Votre solde ne couvre plus le prochain contact. Les nouvelles demandes de vos secteurs partent donc chez d’autres pros. Rechargez en deux minutes pour les recevoir à nouveau.', cta: 'Recharger mon solde' },
    nl: { subject: 'Uw YouSeed-saldo is op', title: 'Er wachten aanvragen op u', body: 'Uw saldo dekt het volgende contact niet meer. Nieuwe aanvragen in uw sectoren gaan dus naar andere vakmensen. Laad in twee minuten op om ze weer te ontvangen.', cta: 'Saldo opladen' },
    en: { subject: 'Your YouSeed balance is empty', title: 'Requests are waiting for you', body: 'Your balance no longer covers the next contact, so new requests in your sectors go to other pros. Top up in two minutes to receive them again.', cta: 'Top up my balance' },
  }[locale]
  const { html, text } = compose({ title: T.title, blocks: [T.body, { button: [T.cta, pageUrl('/espace-pro', locale)] }], hero: art('solde', partner.locale) })
  return send({ to: partner.email, subject: T.subject, html, text, category: 'pro-billing' })
}

/**
 * Trades in the languages we only write the first e-mail in (the site itself
 * is in French, Dutch and English). `trade` reads after « field: », `short`
 * goes in the subject. Written by Claude, not yet reread by a native speaker.
 */
const OUTREACH_TRADES = {
  sv: {
    'pompe-a-chaleur': ['värmepumpar och energirenovering', 'värmepumpar'],
    'bornes-de-recharge': ['laddstationer för elbilar', 'laddstationer'],
    toiture: ['takarbeten', 'takarbeten'],
    'panneaux-solaires': ['solceller och batterier', 'solceller'],
    chassis: ['fönster och dörrar', 'fönster och dörrar'],
    'isolation-facade': ['isolering och fasadarbeten', 'isolering och fasad'],
    nettoyage: ['kontors- och fastighetsstädning', 'städning'],
    jardin: ['trädgårds- och grönyteskötsel', 'trädgård'],
    traiteur: ['catering och företagsfrukostar', 'catering'],
    'developpement-web': ['webbplatser och webbutveckling', 'webbplatser'],
  },
  fi: {
    'pompe-a-chaleur': ['lämpöpumput ja energiaremontit', 'lämpöpumput'],
    'bornes-de-recharge': ['sähköautojen latauspisteet', 'latauspisteet'],
    toiture: ['kattotyöt', 'kattotyöt'],
    'panneaux-solaires': ['aurinkopaneelit ja akut', 'aurinkopaneelit'],
    chassis: ['ikkunat ja ovet', 'ikkunat ja ovet'],
    'isolation-facade': ['eristys- ja julkisivutyöt', 'eristys ja julkisivu'],
    nettoyage: ['toimisto- ja kiinteistösiivous', 'siivous'],
    jardin: ['piha- ja viheralueiden hoito', 'piha ja viheralueet'],
    traiteur: ['catering ja yritysaamiaiset', 'catering'],
    'developpement-web': ['verkkosivut ja web-kehitys', 'verkkosivut'],
  },
  lv: {
    'pompe-a-chaleur': ['siltumsūkņi un energoefektīva renovācija', 'siltumsūkņi'],
    'bornes-de-recharge': ['elektromobiļu uzlādes stacijas', 'uzlādes stacijas'],
    toiture: ['jumta darbi', 'jumta darbi'],
    'panneaux-solaires': ['saules paneļi un akumulatori', 'saules paneļi'],
    chassis: ['logi un durvis', 'logi un durvis'],
    'isolation-facade': ['siltināšana un fasādes darbi', 'siltināšana un fasāde'],
    nettoyage: ['biroju un ēku uzkopšana', 'uzkopšana'],
    jardin: ['dārzu un zaļo zonu kopšana', 'dārzs un apzaļumošana'],
    traiteur: ['ēdināšana un uzņēmumu brokastis', 'ēdināšana'],
    'developpement-web': ['tīmekļa vietņu izstrāde', 'tīmekļa vietnes'],
  },
  lt: {
    'pompe-a-chaleur': ['šilumos siurbliai ir energinė renovacija', 'šilumos siurbliai'],
    'bornes-de-recharge': ['elektromobilių įkrovimo stotelės', 'įkrovimo stotelės'],
    toiture: ['stogų darbai', 'stogų darbai'],
    'panneaux-solaires': ['saulės elektrinės ir baterijos', 'saulės elektrinės'],
    chassis: ['langai ir durys', 'langai ir durys'],
    'isolation-facade': ['šiltinimas ir fasadų darbai', 'šiltinimas ir fasadai'],
    nettoyage: ['biurų ir pastatų valymas', 'valymas'],
    jardin: ['sodų ir želdynų priežiūra', 'sodas ir želdynai'],
    traiteur: ['maitinimo paslaugos ir įmonių pusryčiai', 'maitinimas'],
    'developpement-web': ['svetainių kūrimas', 'svetainės'],
  },
  hu: {
    'pompe-a-chaleur': ['hőszivattyúk és energetikai felújítás', 'hőszivattyú'],
    'bornes-de-recharge': ['elektromosautó-töltők', 'elektromosautó-töltő'],
    toiture: ['tetőfedés', 'tetőfedés'],
    'panneaux-solaires': ['napelemek és akkumulátorok', 'napelem'],
    chassis: ['ablakok és ajtók', 'nyílászárók'],
    'isolation-facade': ['szigetelés és homlokzati munkák', 'szigetelés és homlokzat'],
    nettoyage: ['iroda- és épülettakarítás', 'takarítás'],
    jardin: ['kertépítés és zöldterület-gondozás', 'kert és zöldterület'],
    traiteur: ['catering és céges reggeli', 'catering'],
    'developpement-web': ['weboldalak és webfejlesztés', 'weboldal'],
  },
  sk: {
    'pompe-a-chaleur': ['tepelné čerpadlá a energetická obnova', 'tepelné čerpadlá'],
    'bornes-de-recharge': ['nabíjacie stanice pre elektromobily', 'nabíjacie stanice'],
    toiture: ['strešné práce', 'strešné práce'],
    'panneaux-solaires': ['solárne panely a batérie', 'solárne panely'],
    chassis: ['okná a dvere', 'okná a dvere'],
    'isolation-facade': ['zateplenie a fasádne práce', 'zateplenie a fasáda'],
    nettoyage: ['upratovanie kancelárií a budov', 'upratovanie'],
    jardin: ['údržba záhrad a zelene', 'záhrada a zeleň'],
    traiteur: ['catering a firemné raňajky', 'catering'],
    'developpement-web': ['webové stránky a webový vývoj', 'webové stránky'],
  },
  hr: {
    'pompe-a-chaleur': ['dizalice topline i energetska obnova', 'dizalice topline'],
    'bornes-de-recharge': ['punionice za električna vozila', 'punionice'],
    toiture: ['krovopokrivački radovi', 'krovopokrivački radovi'],
    'panneaux-solaires': ['solarni paneli i baterije', 'solarni paneli'],
    chassis: ['prozori i vrata', 'prozori i vrata'],
    'isolation-facade': ['izolacija i fasaderski radovi', 'izolacija i fasada'],
    nettoyage: ['čišćenje ureda i zgrada', 'čišćenje'],
    jardin: ['uređenje vrtova i zelenih površina', 'vrt i zelene površine'],
    traiteur: ['catering i poslovni doručci', 'catering'],
    'developpement-web': ['web stranice i web razvoj', 'web stranice'],
  },
  sl: {
    'pompe-a-chaleur': ['toplotne črpalke in energetska prenova', 'toplotne črpalke'],
    'bornes-de-recharge': ['polnilnice za električna vozila', 'polnilnice'],
    toiture: ['krovska dela', 'krovska dela'],
    'panneaux-solaires': ['sončne elektrarne in baterije', 'sončne elektrarne'],
    chassis: ['okna in vrata', 'okna in vrata'],
    'isolation-facade': ['izolacija in fasaderska dela', 'izolacija in fasada'],
    nettoyage: ['čiščenje pisarn in stavb', 'čiščenje'],
    jardin: ['urejanje vrtov in zelenih površin', 'vrt in zelene površine'],
    traiteur: ['catering in poslovni zajtrki', 'catering'],
    'developpement-web': ['spletne strani in spletni razvoj', 'spletne strani'],
  },
}

/** The language a prospect is first written to in: the country's own where we have it, else the region's site language. */
function outreachLang(prospect) {
  const own = OUTREACH_LANG[prospect.country || (REGIONS[prospect.region] || {}).country]
  return own && OUTREACH_TRADES[own] ? own : prospect.locale
}

/**
 * What a client of this trade typically describes, for the pros' e-mail (FR, NL, EN). It says how the site works,
 * never that such a request is waiting: only `waiting` (a real request in the cell) may say that.
 */
const PRO_JOBS = {
  serrurerie: { fr: 'une porte claquée, un cylindre à changer, une serrure à remettre en état après une effraction', nl: 'een dichtgevallen deur, een cilinder die vervangen moet worden, een slot dat na een inbraak hersteld moet worden', en: 'a door slammed shut, a cylinder to replace, a lock to repair after a break-in' },
  plomberie: { fr: 'une fuite, un débouchage, un chauffe-eau à remplacer', nl: 'een lek, een ontstopping, een boiler die vervangen moet worden', en: 'a leak, a blocked drain, a water heater to replace' },
  electricite: { fr: 'une panne, un tableau électrique, une mise en conformité', nl: 'een stroomstoring, een zekeringkast, een installatie die gekeurd moet worden', en: 'a power failure, a fuse box, an installation to bring up to standard' },
  chauffagiste: { fr: 'une chaudière en panne, un entretien, un remplacement', nl: 'een ketel in panne, een onderhoud, een vervanging', en: 'a boiler breakdown, a service, a replacement' },
  demenagement: { fr: 'un déménagement complet, un monte-meubles, des bureaux à transférer', nl: 'een volledige verhuizing, een verhuislift, een kantoor dat verhuist', en: 'a full move, a furniture lift, an office to relocate' },
  toiture: { fr: 'une fuite, un toit plat, des gouttières', nl: 'een lek, een plat dak, dakgoten', en: 'a leak, a flat roof, gutters' },
}

/**
 * B2B prospection e-mail. Sent only to generic company addresses, always with
 * sender identity and a one-click unsubscribe (Belgian Code of Economic Law,
 * art. XII.13 and Royal Decree of 4 April 2003; the other countries and their
 * texts are listed under « Ouvrir un pays » in docs/strategie.md).
 *
 * Written in the country's language where we have it. In the languages with
 * cases, the trade and the region stand on their own (« field: … », in
 * brackets) so that a name is never declined wrongly. The links open the pro
 * page and the unsubscribe page in that same language (src/i18n/extra).
 */
function prospectOutreach(prospect, { step, demand, waiting = 0 }) {
  const locale = prospect.locale
  const lang = outreachLang(prospect)
  const own = OUTREACH_TRADES[lang] && OUTREACH_TRADES[lang][prospect.sector]
  const sector = own ? own[0] : SECTORS[prospect.sector] ? SECTORS[prospect.sector].trade[locale] : prospect.sector
  const short = own ? own[1] : SECTORS[prospect.sector] ? SECTORS[prospect.sector].short[locale] : prospect.sector
  const region = regionName(prospect.region, locale)
  // What is behind the links speaks the e-mail's language.
  const unsubscribe = pageUrl(`/desinscription?t=${encodeURIComponent(prospect.unsubToken)}`, lang)
  // RFC 8058 one-click: mail clients POST straight to the API, no page involved.
  const oneClick = siteUrl(`/api/site/api/unsubscribe?t=${encodeURIComponent(prospect.unsubToken)}`)
  const signup = pageUrl(`/pros?s=${encodeURIComponent(prospect.sector)}&r=${encodeURIComponent(prospect.region)}&ref=${encodeURIComponent(prospect.unsubToken.slice(0, 12))}`, lang)
  const rate = `${COMMISSION_BP / 100}`.replace('.', ',')
  // The « au succès » formula, offered next to the usual one: no contact fee, a higher commission.
  const jobs = PRO_JOBS[prospect.sector]
  const success = lang === 'en' ? `${COMMISSION_SUCCESS_BP / 100}%` : `${COMMISSION_SUCCESS_BP / 100}\u00a0%`
  const T = {
    fr: {
      subject: step === 0 ? `Demandes ${short} à ${region}` : `Relance : ${short} à ${region}`,
      title: step === 0 ? `Des demandes en ${sector} près de chez vous` : 'Je me permets de relancer',
      hello: `Bonjour l’équipe ${prospect.company},`,
      body0: `YouSeed reçoit des demandes de particuliers, d’entreprises et de communes qui cherchent un professionnel en ${sector}. ${demand > 0 ? `Ce mois-ci, ${demand} demande${demand > 1 ? 's' : ''} sont arrivées pour la région ${region}.` : `Nous ouvrons la région ${region} et cherchons quelques pros de confiance.`}${jobs ? ` Le client décrit son besoin (${jobs.fr}…), et jusqu’à trois pros de sa région lui répondent : pas une foule.` : ''}`,
      body1: `Le site vient d’être refait : la page pros montre en une minute ce que vous recevez et ce que vous payez. Le principe : vous recevez les demandes qui correspondent à vos services et à votre zone, vous échangez avec le client et lui envoyez votre devis sur YouSeed. Pas d’abonnement : vous payez le contact reçu (les 2 premiers sont offerts) et une commission de ${commissionRate('fr')} seulement si le client accepte votre devis. Ou, si vous préférez, la formule au succès : aucun contact à payer, ${success} seulement quand un client accepte votre devis.`,
      bodyF: `Je reviens vers vous au sujet des demandes en ${sector} à ${region}. Le site vient d’être refait : la page pros montre en une minute ce que vous recevez et ce que vous payez. Votre compte est déjà préparé : un clic l’active, et vos 2 premiers contacts sont offerts.`,
      cta: 'Recevoir les demandes',
      sign: 'Youssef — Project Lead chez YouSeed',
      unsub: `Vous recevez ce message parce que l’adresse ${prospect.email} est publiée sur le site de votre entreprise. Ne plus recevoir nos e-mails : ${unsubscribe}`,
    },
    nl: {
      subject: step === 0 ? `Aanvragen ${short} in ${region}` : `Opvolging: ${short} in ${region}`,
      title: step === 0 ? `Aanvragen voor ${sector} in uw buurt` : 'Even een herinnering',
      hello: `Beste team van ${prospect.company},`,
      body0: `YouSeed ontvangt aanvragen van particulieren, bedrijven en gemeenten die een vakman zoeken voor ${sector}. ${demand > 0 ? `Deze maand kwamen er ${demand} aanvra${demand > 1 ? 'gen' : 'ag'} binnen voor ${region}.` : `We openen de regio ${region} en zoeken enkele betrouwbare vakmensen.`}${jobs ? ` De klant beschrijft wat hij nodig heeft (${jobs.nl}…), en tot drie vakmensen uit zijn regio antwoorden: geen hele menigte.` : ''}`,
      body1: `De site is net vernieuwd: de pagina voor vakmensen toont in één minuut wat u ontvangt en wat u betaalt. Het principe: u ontvangt de aanvragen die bij uw diensten en zone passen, u overlegt met de klant en bezorgt uw offerte via YouSeed. Geen abonnement: u betaalt het ontvangen contact (de eerste 2 zijn gratis) en een commissie van ${commissionRate('nl')} alleen als de klant uw offerte aanvaardt. Of, als u dat verkiest, de succesformule: geen contact te betalen, alleen ${success} wanneer een klant uw offerte aanvaardt.`,
      bodyF: `Ik kom terug op de aanvragen voor ${sector} in ${region}. De site is net vernieuwd: de pagina voor vakmensen toont in één minuut wat u ontvangt en wat u betaalt. Uw account staat al klaar: één klik activeert het, en uw eerste 2 contacten zijn gratis.`,
      cta: 'Aanvragen ontvangen',
      sign: 'Youssef — Project Lead bij YouSeed',
      unsub: `U ontvangt dit bericht omdat het adres ${prospect.email} op de website van uw bedrijf staat. Geen e-mails meer ontvangen: ${unsubscribe}`,
    },
    en: {
      subject: step === 0 ? `${short} requests in ${region}` : `Follow-up: ${short} in ${region}`,
      title: step === 0 ? `Requests for ${sector} near you` : 'A quick follow-up',
      hello: `Hello ${prospect.company} team,`,
      body0: `YouSeed receives requests from individuals, companies and municipalities looking for a ${sector} professional. ${demand > 0 ? `This month, ${demand} request${demand > 1 ? 's' : ''} came in for ${region}.` : `We’re opening ${region} and looking for a few trusted pros.`}${jobs ? ` The client describes the job (${jobs.en}…), and up to three pros from their area answer: not a crowd.` : ''}`,
      body1: `The site has just been rebuilt: the pros page shows in one minute what you get and what you pay. How it works: you receive the requests that match your services and area, talk to the client and send your quote on YouSeed. No subscription: you pay for each contact received (the first 2 are free) and a ${commissionRate('en')} commission only if the client accepts your quote. Or, if you prefer, the success plan: no contact to pay, only ${success} when a client accepts your quote.`,
      bodyF: `Following up about ${sector} requests in ${region}. The site has just been rebuilt: the pros page shows in one minute what you get and what you pay. Your account is already prepared: one click switches it on, and your first 2 contacts are free.`,
      cta: 'Get the requests',
      sign: 'Youssef — Project Lead at YouSeed',
      unsub: `You’re receiving this because ${prospect.email} is published on your company website. Stop receiving our emails: ${unsubscribe}`,
    },
    sv: {
      subject: step === 0 ? `Förfrågningar: ${short} – ${region}` : `Uppföljning: ${short} – ${region}`,
      title: step === 0 ? `Förfrågningar nära er: ${sector}` : 'En kort uppföljning',
      hello: `Hej ${prospect.company},`,
      body0: `YouSeed tar emot förfrågningar från privatpersoner, företag och kommuner som söker ett företag att anlita (område: ${sector}). ${demand > 0 ? `Antal förfrågningar den här månaden i regionen (${region}): ${demand}.` : `Vi öppnar en ny region (${region}) och söker några pålitliga företag.`}`,
      body1: `Så fungerar det: ni får de förfrågningar som matchar era tjänster och ert område, ni pratar med kunden och skickar er offert via YouSeed. Inget abonnemang: ni betalar för varje kontakt ni får (de 2 första är gratis) och en provision på ${rate} % endast om kunden accepterar er offert. Eller, om ni föredrar det, framgångsmodellen: inga kontakter att betala, bara ${success} när en kund accepterar er offert.`,
      bodyF: `Jag återkommer om förfrågningarna (${sector}, ${region}). Ert konto är redan förberett: ett klick aktiverar det, och era 2 första kontakter är gratis.`,
      cta: 'Ta emot förfrågningar',
      sign: 'Youssef — Project Lead, YouSeed',
      unsub: `Ni får det här meddelandet eftersom adressen ${prospect.email} är publicerad på ert företags webbplats. Sluta få våra e-postmeddelanden: ${unsubscribe}`,
    },
    fi: {
      subject: step === 0 ? `Tarjouspyyntöjä: ${short} – ${region}` : `Muistutus: ${short} – ${region}`,
      title: step === 0 ? `Tarjouspyyntöjä lähellänne: ${sector}` : 'Lyhyt muistutus',
      hello: `Hei ${prospect.company},`,
      body0: `YouSeed vastaanottaa tarjouspyyntöjä yksityishenkilöiltä, yrityksiltä ja kunnilta, jotka etsivät ammattilaista (ala: ${sector}). ${demand > 0 ? `Tarjouspyyntöjä tässä kuussa alueella (${region}): ${demand}.` : `Olemme avaamassa uutta aluetta (${region}) ja etsimme muutamaa luotettavaa yritystä.`}`,
      body1: `Näin se toimii: saatte palveluihinne ja toiminta-alueeseenne sopivat tarjouspyynnöt, keskustelette asiakkaan kanssa ja lähetätte tarjouksenne YouSeedissä. Ei kuukausimaksua: maksatte jokaisesta saamastanne yhteydenotosta (2 ensimmäistä ovat ilmaisia) ja ${rate} %:n välityspalkkion vain, jos asiakas hyväksyy tarjouksenne. Tai halutessanne onnistumismalli: ei maksua yhteydenotoista, vain ${success}, kun asiakas hyväksyy tarjouksenne.`,
      bodyF: `Palaan vielä tarjouspyyntöihin (${sector}, ${region}). Tilinne on jo valmiina: yksi napsautus aktivoi sen, ja 2 ensimmäistä yhteydenottoa ovat ilmaisia.`,
      cta: 'Vastaanota tarjouspyyntöjä',
      sign: 'Youssef — Project Lead, YouSeed',
      unsub: `Saatte tämän viestin, koska osoite ${prospect.email} on julkaistu yrityksenne verkkosivuilla. Lopeta viestiemme vastaanottaminen: ${unsubscribe}`,
    },
    lv: {
      subject: step === 0 ? `Pieprasījumi: ${short} – ${region}` : `Atgādinājums: ${short} – ${region}`,
      title: step === 0 ? `Pieprasījumi jūsu tuvumā: ${sector}` : 'Īss atgādinājums',
      hello: `Labdien, ${prospect.company} komanda!`,
      body0: `YouSeed saņem pieprasījumus no privātpersonām, uzņēmumiem un pašvaldībām, kas meklē profesionāli (nozare: ${sector}). ${demand > 0 ? `Šomēnes saņemto pieprasījumu skaits reģionā (${region}): ${demand}.` : `Mēs atveram jaunu reģionu (${region}) un meklējam dažus uzticamus uzņēmumus.`}`,
      body1: `Kā tas darbojas: jūs saņemat pieprasījumus, kas atbilst jūsu pakalpojumiem un darbības zonai, sazināties ar klientu un nosūtāt piedāvājumu platformā YouSeed. Bez abonementa: jūs maksājat par katru saņemto kontaktu (pirmie 2 ir bez maksas) un ${rate} % komisiju tikai tad, ja klients pieņem jūsu piedāvājumu. Vai, ja vēlaties, panākumu modelis: par kontaktiem nav jāmaksā, tikai ${success}, kad klients pieņem jūsu piedāvājumu.`,
      bodyF: `Atgriežos pie pieprasījumiem (${sector}, ${region}). Jūsu konts jau ir sagatavots: viens klikšķis to aktivizē, un pirmie 2 kontakti ir bez maksas.`,
      cta: 'Saņemt pieprasījumus',
      sign: 'Youssef — Project Lead, YouSeed',
      unsub: `Jūs saņemat šo ziņu, jo adrese ${prospect.email} ir publicēta jūsu uzņēmuma tīmekļa vietnē. Vairs nesaņemt mūsu e-pastus: ${unsubscribe}`,
    },
    lt: {
      subject: step === 0 ? `Užklausos: ${short} – ${region}` : `Priminimas: ${short} – ${region}`,
      title: step === 0 ? `Užklausos netoli jūsų: ${sector}` : 'Trumpas priminimas',
      hello: `Laba diena, ${prospect.company} komanda,`,
      body0: `YouSeed gauna užklausas iš privačių asmenų, įmonių ir savivaldybių, ieškančių specialisto (sritis: ${sector}). ${demand > 0 ? `Šį mėnesį gautų užklausų skaičius regione (${region}): ${demand}.` : `Atveriame naują regioną (${region}) ir ieškome kelių patikimų įmonių.`}`,
      body1: `Kaip tai veikia: gaunate užklausas, atitinkančias jūsų paslaugas ir veiklos zoną, bendraujate su klientu ir siunčiate pasiūlymą per YouSeed. Jokio abonemento: mokate už kiekvieną gautą kontaktą (pirmieji 2 nemokami) ir ${rate} % komisinį mokestį tik tuo atveju, jei klientas priima jūsų pasiūlymą. Arba, jei pageidaujate, sėkmės modelis: už kontaktus mokėti nereikia, tik ${success}, kai klientas priima jūsų pasiūlymą.`,
      bodyF: `Grįžtu dėl užklausų (${sector}, ${region}). Jūsų paskyra jau paruošta: vienas paspaudimas ją aktyvuoja, o pirmieji 2 kontaktai nemokami.`,
      cta: 'Gauti užklausas',
      sign: 'Youssef — Project Lead, YouSeed',
      unsub: `Šį laišką gaunate, nes adresas ${prospect.email} paskelbtas jūsų įmonės svetainėje. Nebegauti mūsų laiškų: ${unsubscribe}`,
    },
    hu: {
      subject: step === 0 ? `Ajánlatkérések: ${short} – ${region}` : `Emlékeztető: ${short} – ${region}`,
      title: step === 0 ? `Ajánlatkérések az Önök közelében: ${sector}` : 'Rövid emlékeztető',
      hello: `Tisztelt ${prospect.company} csapata!`,
      body0: `A YouSeed magánszemélyektől, vállalatoktól és önkormányzatoktól kap ajánlatkéréseket, akik szakembert keresnek (terület: ${sector}). ${demand > 0 ? `Ebben a hónapban beérkezett ajánlatkérések száma a régióban (${region}): ${demand}.` : `Most nyitunk egy új régiót (${region}), és néhány megbízható vállalkozást keresünk.`}`,
      body1: `Így működik: Önök megkapják a szolgáltatásaiknak és működési területüknek megfelelő ajánlatkéréseket, egyeztetnek az ügyféllel, és a YouSeeden küldik el az árajánlatukat. Nincs előfizetés: minden kapott kapcsolatfelvételért fizetnek (az első 2 ingyenes), ${rate}%-os jutalékot pedig csak akkor, ha az ügyfél elfogadja az árajánlatukat. Vagy ha úgy kívánják, a sikerdíjas modell: a kapcsolatokért nem kell fizetni, csak ${success}, ha az ügyfél elfogadja az ajánlatukat.`,
      bodyF: `Visszatérek az ajánlatkérésekre (${sector}, ${region}). A fiókjukat már előkészítettük: egy kattintással aktiválható, és az első 2 kapcsolatfelvétel ingyenes.`,
      cta: 'Ajánlatkérések fogadása',
      sign: 'Youssef — Project Lead, YouSeed',
      unsub: `Ezt az üzenetet azért kapják, mert a(z) ${prospect.email} cím szerepel a cégük honlapján. Leiratkozás az e-mailjeinkről: ${unsubscribe}`,
    },
    sk: {
      subject: step === 0 ? `Dopyty: ${short} – ${region}` : `Pripomienka: ${short} – ${region}`,
      title: step === 0 ? `Dopyty vo vašom okolí: ${sector}` : 'Krátka pripomienka',
      hello: `Dobrý deň, tím ${prospect.company},`,
      body0: `YouSeed dostáva dopyty od jednotlivcov, firiem a obcí, ktorí hľadajú odborníka (oblasť: ${sector}). ${demand > 0 ? `Počet dopytov tento mesiac v regióne (${region}): ${demand}.` : `Otvárame nový región (${region}) a hľadáme niekoľko spoľahlivých firiem.`}`,
      body1: `Ako to funguje: dostanete dopyty, ktoré zodpovedajú vašim službám a oblasti pôsobenia, dohodnete sa so zákazníkom a cenovú ponuku mu pošlete cez YouSeed. Žiadne predplatné: platíte za každý prijatý kontakt (prvé 2 sú zadarmo) a ${rate} % províziu iba vtedy, ak zákazník vašu ponuku prijme. Alebo, ak chcete, model za úspech: za kontakty neplatíte nič, iba ${success}, keď klient prijme vašu ponuku.`,
      bodyF: `Vraciam sa k dopytom (${sector}, ${region}). Váš účet je už pripravený: aktivujete ho jedným kliknutím a prvé 2 kontakty sú zadarmo.`,
      cta: 'Dostávať dopyty',
      sign: 'Youssef — Project Lead, YouSeed',
      unsub: `Túto správu ste dostali, pretože adresa ${prospect.email} je zverejnená na webovej stránke vašej firmy. Odhlásiť sa z našich e-mailov: ${unsubscribe}`,
    },
    hr: {
      subject: step === 0 ? `Upiti: ${short} – ${region}` : `Podsjetnik: ${short} – ${region}`,
      title: step === 0 ? `Upiti u vašoj blizini: ${sector}` : 'Kratak podsjetnik',
      hello: `Poštovani tim tvrtke ${prospect.company},`,
      body0: `YouSeed prima upite privatnih osoba, tvrtki i općina koje traže stručnjaka (područje: ${sector}). ${demand > 0 ? `Broj upita ovog mjeseca u regiji (${region}): ${demand}.` : `Otvaramo novu regiju (${region}) i tražimo nekoliko pouzdanih tvrtki.`}`,
      body1: `Kako funkcionira: primate upite koji odgovaraju vašim uslugama i području rada, dogovarate se s klijentom i šaljete mu ponudu putem YouSeeda. Bez pretplate: plaćate svaki primljeni kontakt (prva 2 su besplatna) i proviziju od ${rate} % samo ako klijent prihvati vašu ponudu. Ili, ako želite, model po uspjehu: kontakti se ne plaćaju, samo ${success} kada klijent prihvati vašu ponudu.`,
      bodyF: `Javljam se ponovno u vezi s upitima (${sector}, ${region}). Vaš je račun već pripremljen: aktivirate ga jednim klikom, a prva 2 kontakta su besplatna.`,
      cta: 'Primajte upite',
      sign: 'Youssef — Project Lead, YouSeed',
      unsub: `Ovu poruku primate jer je adresa ${prospect.email} objavljena na internetskoj stranici vaše tvrtke. Odjava s naših e-poruka: ${unsubscribe}`,
    },
    sl: {
      subject: step === 0 ? `Povpraševanja: ${short} – ${region}` : `Opomnik: ${short} – ${region}`,
      title: step === 0 ? `Povpraševanja v vaši bližini: ${sector}` : 'Kratek opomnik',
      hello: `Pozdravljeni, ekipa ${prospect.company},`,
      body0: `YouSeed prejema povpraševanja posameznikov, podjetij in občin, ki iščejo strokovnjaka (področje: ${sector}). ${demand > 0 ? `Število povpraševanj ta mesec v regiji (${region}): ${demand}.` : `Odpiramo novo regijo (${region}) in iščemo nekaj zanesljivih podjetij.`}`,
      body1: `Kako deluje: prejmete povpraševanja, ki ustrezajo vašim storitvam in območju, se pogovorite s stranko in ji ponudbo pošljete prek YouSeed. Brez naročnine: plačate za vsak prejeti kontakt (prva 2 sta brezplačna) in ${rate}-odstotno provizijo samo, če stranka sprejme vašo ponudbo. Ali, če želite, model po uspehu: stikov ne plačate, samo ${success}, ko stranka sprejme vašo ponudbo.`,
      bodyF: `Vračam se k povpraševanjem (${sector}, ${region}). Vaš račun je že pripravljen: aktivirate ga z enim klikom, prva 2 kontakta pa sta brezplačna.`,
      cta: 'Prejemajte povpraševanja',
      sign: 'Youssef — Project Lead, YouSeed',
      unsub: `To sporočilo ste prejeli, ker je naslov ${prospect.email} objavljen na spletni strani vašega podjetja. Odjava od naših e-poštnih sporočil: ${unsubscribe}`,
    },
  }[lang]
  // A real client is waiting in this very sector and region, and no pro covers it: say so — it is the best reason to answer.
  const W = {
    fr: {
      subject: `Un client attend un devis — ${short} à ${region}`,
      body0: `YouSeed reçoit des demandes de particuliers, d’entreprises et de communes qui cherchent un professionnel en ${sector}. En ce moment, ${waiting > 1 ? `${waiting} clients attendent` : 'un client attend'} un devis à ${region}, et aucun professionnel inscrit ne couvre encore cette zone.`,
    },
    nl: {
      subject: `Een klant wacht op een offerte — ${short} in ${region}`,
      body0: `YouSeed ontvangt aanvragen van particulieren, bedrijven en gemeenten die een vakman zoeken voor ${sector}. Op dit moment ${waiting > 1 ? `wachten ${waiting} klanten` : 'wacht een klant'} op een offerte in ${region}, en nog geen enkele ingeschreven vakman bedient die regio.`,
    },
    en: {
      subject: `A client is waiting for a quote — ${short} in ${region}`,
      body0: `YouSeed receives requests from individuals, companies and municipalities looking for a ${sector} professional. Right now, ${waiting > 1 ? `${waiting} clients are` : 'a client is'} waiting for a quote in ${region}, and no registered professional covers that area yet.`,
    },
  }[lang]
  if (step === 0 && waiting > 0 && W) Object.assign(T, W)
  const blocks = step === 0 ? [T.hello, T.body0, T.body1] : [T.hello, T.bodyF]
  blocks.push({ button: [T.cta, signup] }, T.sign)
  const { html, text } = compose({ title: T.title, blocks, footer: `${prospectLegal(prospect.region)}\n${T.unsub}` })
  return sendProspection(prospect, T.subject, html, text, oneClick)
}

/**
 * Prospection goes out from a person (Youssef), ideally on a separate sending
 * domain so a bad day never hurts the transactional mail of youseed.eu.
 */
function sendProspection(prospect, subject, html, text, oneClick) {
  return send({
    to: prospect.email,
    subject,
    html,
    text,
    category: `prospection-${prospect.audience || 'pro'}`,
    by: 'prospection',
    keepBody: true,
    fromEmail: process.env.PROSPECT_FROM || undefined,
    fromName: process.env.PROSPECT_FROM_NAME || 'Youssef — YouSeed',
    replyTo: process.env.PROSPECT_REPLY_TO || process.env.PROSPECT_FROM || undefined,
    headers: {
      'List-Unsubscribe': `<${oneClick}>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    },
  })
}

/** What an organisation may need, asked as a question: we never claim to know its situation. */
const CLIENT_NEEDS = {
  'pompe-a-chaleur': { fr: 'Votre bâtiment doit consommer moins, votre chaudière arrive en fin de vie ?', nl: 'Moet uw gebouw zuiniger worden, is uw ketel aan vervanging toe?', en: 'Does your building need to use less energy, or is your boiler due for replacement?' },
  'bornes-de-recharge': { fr: 'Vos voitures de société passent à l’électrique ?', nl: 'Worden uw bedrijfswagens elektrisch?', en: 'Company cars going electric?' },
  toiture: { fr: 'Une toiture à réparer ou à refaire ?', nl: 'Een dak dat hersteld of vernieuwd moet worden?', en: 'A roof to repair or replace?' },
  'panneaux-solaires': { fr: 'Vous pensez à des panneaux solaires pour votre bâtiment ?', nl: 'Denkt u aan zonnepanelen voor uw gebouw?', en: 'Thinking about solar panels for your building?' },
  chassis: { fr: 'Des châssis ou des portes à remplacer ?', nl: 'Ramen of deuren die vervangen moeten worden?', en: 'Windows or doors to replace?' },
  'isolation-facade': { fr: 'Une façade à isoler ou à rénover ?', nl: 'Een gevel die geïsoleerd of gerenoveerd moet worden?', en: 'A façade to insulate or renovate?' },
  nettoyage: { fr: 'Vous cherchez une entreprise de nettoyage pour vos locaux ?', nl: 'Zoekt u een schoonmaakbedrijf voor uw kantoren of gebouwen?', en: 'Looking for a cleaning company for your premises?' },
  jardin: { fr: 'Des espaces verts à entretenir autour de vos bâtiments ?', nl: 'Groen rond uw gebouwen dat onderhouden moet worden?', en: 'Green areas around your buildings to maintain?' },
  traiteur: { fr: 'Un lunch d’équipe, des petits-déjeuners au bureau, un événement ?', nl: 'Een teamlunch, ontbijt op kantoor, een evenement?', en: 'A team lunch, breakfast at the office, an event?' },
  'developpement-web': { fr: 'Un site à créer ou à refaire, une boutique en ligne à lancer ?', nl: 'Een website die gemaakt of vernieuwd moet worden, een webshop die van start gaat?', en: 'A website to build or redo, an online shop to launch?' },
}

/**
 * Invitation to an organisation that may need our pros (a syndic, a company) or whose own clients do (a
 * « prescripteur »). YouSeed does the search for them — and says what it can promise today: an answer within
 * 48 hours, even when it is « nobody yet ». Same safeguards as the pros' outreach.
 */
function clientOutreach(prospect, { step }) {
  const locale = prospect.locale
  const region = regionName(prospect.region, locale)
  const sector = SECTORS[prospect.sector]
  const short = sector ? sector.short[locale] : prospect.sector
  const remote = Boolean(sector && sector.remote)
  const need = (CLIENT_NEEDS[prospect.sector] || {})[locale] || ''
  const token = encodeURIComponent(prospect.unsubToken)
  const unsubscribe = pageUrl(`/desinscription?t=${token}`, locale)
  const oneClick = siteUrl(`/api/site/api/unsubscribe?t=${token}`)
  const segment = ['syndic', 'prescripteur'].includes(prospect.segment) ? prospect.segment : 'entreprise'
  // A prescriber passes the link on to its own clients, who may be private persons: no « entreprise » preset.
  const ask = pageUrl(`/demande?s=${encodeURIComponent(prospect.sector)}${segment === 'prescripteur' ? '' : '&type=entreprise'}&ref=${token.slice(0, 12)}`, locale)
  const T = {
    fr: (() => {
      const where = remote ? 'qui travaillent à distance' : `de la région de ${region}`
      const promise = (who) => `${who} une réponse de notre part sous 48 heures, même si c’est pour dire que nous n’avons encore personne dans la zone.`
      const hidden = 'Votre téléphone et votre e-mail restent masqués jusqu’à ce que vous choisissiez un devis.'
      return {
        subject: step > 0 ? `Relance : devis ${short}` : { syndic: `Devis ${short} pour vos copropriétés`, entreprise: `Devis ${short} — ${prospect.company}`, prescripteur: `Pour vos clients : des devis ${short} sans chercher` }[segment],
        title: { syndic: 'Des devis pour vos immeubles, sans chercher', entreprise: 'Des devis sérieux, sans chercher', prescripteur: 'Vos clients cherchent une entreprise ? Nous cherchons pour eux' }[segment],
        hello: `Bonjour l’équipe ${prospect.company},`,
        body0: {
          syndic: `Quand une assemblée générale demande des devis, trouver trois entreprises disponibles prend des semaines. YouSeed fait cette recherche pour vous : vous décrivez le chantier une fois (${short}, mais aussi les autres travaux de vos immeubles), nous cherchons jusqu’à trois professionnels ${where} et leurs devis arrivent sur une page privée. ${promise('Vous avez')} ${hidden}`,
          entreprise: `${need} YouSeed fait la recherche à votre place : vous décrivez le projet en deux minutes, nous cherchons jusqu’à trois professionnels ${where} et leurs devis arrivent sur une page privée. ${promise('Vous avez')} ${hidden}`,
          prescripteur: `Vos clients vous demandent sans doute si vous connaissez une bonne entreprise. YouSeed fait cette recherche pour eux : ils décrivent leur projet en deux minutes (${short}, ou un autre des métiers du site), nous cherchons jusqu’à trois professionnels de leur région et les devis arrivent sur une page privée. ${promise('Ils ont')}`,
        }[segment],
        body1: segment === 'prescripteur' ? 'C’est gratuit pour eux comme pour vous, sans engagement de votre part : ce sont les professionnels qui paient le service. Il suffit de transmettre le lien ci-dessous à vos clients. Une question ? Répondez simplement à cet e-mail.' : 'C’est gratuit pour vous, sans engagement : ce sont les professionnels qui paient le service. Une question ? Répondez simplement à cet e-mail.',
        bodyF: { syndic: 'Je me permets de revenir vers vous : le prochain chantier de l’une de vos copropriétés peut être décrit en deux minutes, et nous cherchons les entreprises pour vous.', entreprise: 'Je me permets de revenir vers vous : décrire votre projet prend deux minutes, et nous cherchons les entreprises pour vous.', prescripteur: 'Je me permets de revenir vers vous : si l’un de vos clients cherche une entreprise, ce lien lui évite la recherche.' }[segment],
        cta: segment === 'prescripteur' ? 'Le lien à transmettre' : segment === 'syndic' ? 'Décrire un chantier' : 'Décrire mon projet',
        sign: 'Youssef — Project Lead chez YouSeed',
        unsub: `Vous recevez ce message parce que l’adresse ${prospect.email} est publiée sur le site de votre entreprise. Ne plus recevoir nos e-mails : ${unsubscribe}`,
      }
    })(),
    nl: (() => {
      const where = remote ? 'die op afstand werken' : `uit de regio ${region}`
      const promise = (who) => `${who} binnen 48 uur een antwoord van ons, ook als dat is om te zeggen dat we in de zone nog niemand hebben.`
      const hidden = 'Uw telefoonnummer en e-mailadres blijven verborgen tot u een offerte kiest.'
      return {
        subject: step > 0 ? `Opvolging: offertes ${short}` : { syndic: `Offertes ${short} voor uw VME’s`, entreprise: `Offertes ${short} — ${prospect.company}`, prescripteur: `Voor uw klanten: offertes ${short} zonder zoeken` }[segment],
        title: { syndic: 'Offertes voor uw gebouwen, zonder zoeken', entreprise: 'Degelijke offertes, zonder zoeken', prescripteur: 'Zoeken uw klanten een bedrijf? Wij zoeken voor hen' }[segment],
        hello: `Beste team van ${prospect.company},`,
        body0: {
          syndic: `Als een algemene vergadering offertes vraagt, duurt het weken om drie beschikbare bedrijven te vinden. YouSeed zoekt ze voor u: u beschrijft de werf één keer (${short}, maar ook de andere werken aan uw gebouwen), wij zoeken tot drie vakmensen ${where} en hun offertes komen op een privépagina. ${promise('U krijgt')} ${hidden}`,
          entreprise: `${need} YouSeed zoekt in uw plaats: u beschrijft het project in twee minuten, wij zoeken tot drie vakmensen ${where} en hun offertes komen op een privépagina. ${promise('U krijgt')} ${hidden}`,
          prescripteur: `Uw klanten vragen u wellicht of u een goed bedrijf kent. YouSeed zoekt het voor hen: ze beschrijven hun project in twee minuten (${short}, of een van de andere vakgebieden op de site), wij zoeken tot drie vakmensen uit hun regio en de offertes komen op een privépagina. ${promise('Ze krijgen')}`,
        }[segment],
        body1: segment === 'prescripteur' ? 'Gratis voor hen en voor u, zonder enige verplichting van uw kant: de vakmensen betalen de dienst. U hoeft alleen de onderstaande link aan uw klanten te bezorgen. Een vraag? Antwoord gewoon op deze e-mail.' : 'Gratis en vrijblijvend voor u: de vakmensen betalen de dienst. Een vraag? Antwoord gewoon op deze e-mail.',
        bodyF: { syndic: 'Ik kom even terug: de volgende werf van een van uw gebouwen beschrijft u in twee minuten, en wij zoeken de bedrijven voor u.', entreprise: 'Ik kom even terug: uw project beschrijven duurt twee minuten, en wij zoeken de bedrijven voor u.', prescripteur: 'Ik kom even terug: als een van uw klanten een bedrijf zoekt, bespaart deze link hem het zoekwerk.' }[segment],
        cta: segment === 'prescripteur' ? 'De link om door te geven' : segment === 'syndic' ? 'Een werf beschrijven' : 'Mijn project beschrijven',
        sign: 'Youssef — Project Lead bij YouSeed',
        unsub: `U ontvangt dit bericht omdat het adres ${prospect.email} op de website van uw bedrijf staat. Geen e-mails meer ontvangen: ${unsubscribe}`,
      }
    })(),
    en: (() => {
      const where = remote ? 'who work remotely' : `from the ${region} area`
      const promise = (who) => `${who} an answer from us within 48 hours, even if it is to say we have nobody in the area yet.`
      const hidden = 'Your phone number and email stay hidden until you choose a quote.'
      return {
        subject: step > 0 ? `Follow-up: ${short} quotes` : { syndic: `${short} quotes for your buildings`, entreprise: `${short} quotes — ${prospect.company}`, prescripteur: `For your clients: ${short} quotes without the search` }[segment],
        title: { syndic: 'Quotes for your buildings, no searching', entreprise: 'Solid quotes, no searching', prescripteur: 'Your clients need a contractor? We search for them' }[segment],
        hello: `Hello ${prospect.company} team,`,
        body0: {
          syndic: `When a general meeting asks for quotes, finding three available companies takes weeks. YouSeed does that search for you: describe the job once (${short}, or any other work on your buildings), we look for up to three professionals ${where} and their quotes arrive on a private page. ${promise('You get')} ${hidden}`,
          entreprise: `${need} YouSeed does the search for you: describe the project in two minutes, we look for up to three professionals ${where} and their quotes arrive on a private page. ${promise('You get')} ${hidden}`,
          prescripteur: `Your clients probably ask whether you know a good contractor. YouSeed does that search for them: they describe their project in two minutes (${short}, or any other trade on the site), we look for up to three professionals in their area and the quotes arrive on a private page. ${promise('They get')}`,
        }[segment],
        body1: segment === 'prescripteur' ? 'Free for them and for you, with no commitment on your side: the professionals pay for the service. Simply pass the link below on to your clients. A question? Just reply to this email.' : 'Free for you, no commitment: the professionals pay for the service. A question? Just reply to this email.',
        bodyF: { syndic: 'Following up: the next job in one of your buildings takes two minutes to describe, and we look for the companies for you.', entreprise: 'Following up: describing your project takes two minutes, and we look for the companies for you.', prescripteur: 'Following up: if one of your clients needs a contractor, this link saves them the search.' }[segment],
        cta: segment === 'prescripteur' ? 'The link to pass on' : segment === 'syndic' ? 'Describe a job' : 'Describe my project',
        sign: 'Youssef — Project Lead at YouSeed',
        unsub: `You’re receiving this because ${prospect.email} is published on your company website. Stop receiving our emails: ${unsubscribe}`,
      }
    })(),
  }[locale]
  const blocks = step === 0 ? [T.hello, T.body0, T.body1] : [T.hello, T.bodyF]
  blocks.push({ button: [T.cta, ask] }, T.sign)
  const { html, text } = compose({ title: T.title, blocks, footer: `${prospectLegal(prospect.region)}\n${T.unsub}` })
  return sendProspection(prospect, T.subject, html, text, oneClick)
}

// ── Service reminders to registered pros (docs/agents/README.md, « suivi ») ──

/** One reminder, once, to a pro who signed up but never clicked the activation link. */
function partnerActivationReminder(partner, token) {
  const locale = partner.locale
  const url = pageUrl(`/espace-pro?t=${encodeURIComponent(token)}`, locale)
  const T = {
    fr: {
      subject: 'Votre compte YouSeed attend un clic',
      title: `Plus qu’un clic, ${partner.company}`,
      body: 'Votre compte est créé mais pas encore activé. Un clic sur le bouton confirme votre adresse : vos 2 premiers contacts sont offerts et les demandes de vos secteurs arrivent par e-mail.',
      cta: 'Activer mon compte',
      small: 'Ce lien est valable 7 jours. Vous ne voulez plus de compte ? Ignorez cet e-mail : nous ne vous relancerons pas.',
    },
    nl: {
      subject: 'Uw YouSeed-account wacht op één klik',
      title: `Nog één klik, ${partner.company}`,
      body: 'Uw account is aangemaakt maar nog niet geactiveerd. Eén klik op de knop bevestigt uw adres: uw eerste 2 contacten zijn gratis en de aanvragen uit uw sectoren komen per e-mail binnen.',
      cta: 'Mijn account activeren',
      small: 'Deze link is 7 dagen geldig. Wilt u geen account meer? Negeer deze e-mail: we sturen geen verdere herinnering.',
    },
    en: {
      subject: 'Your YouSeed account is one click away',
      title: `One click to go, ${partner.company}`,
      body: 'Your account is created but not activated yet. One click on the button confirms your address: your first 2 contacts are free and requests from your sectors arrive by email.',
      cta: 'Activate my account',
      small: 'This link is valid for 7 days. No longer want an account? Ignore this email: we won’t remind you again.',
    },
  }[locale]
  const { html, text } = compose({ title: T.title, blocks: [T.body, { button: [T.cta, url] }, { small: T.small }], hero: art('cle', partner.locale) })
  // The body carries a sign-in link: not kept in the journal.
  return send({ to: partner.email, subject: T.subject, html, text, category: 'pro-onboarding', by: 'suivi' })
}

/** Requests are waiting in the pro's area but the wallet is empty: at most one e-mail every 14 days. */
function partnerWaitingDemand(partner, n) {
  const locale = partner.locale
  const many = n > 1
  const T = {
    fr: {
      subject: `${n} demande${many ? 's' : ''} en attente dans votre zone`,
      title: `${n} demande${many ? 's attendent' : ' attend'} un pro`,
      body: `Depuis que votre solde est épuisé, ${n} demande${many ? 's' : ''} de vos secteurs et provinces ${many ? 'n’ont' : 'n’a'} pas encore trouvé ${many ? 'leurs' : 'ses'} trois professionnels. Rechargez votre solde : vous ${many ? 'les' : 'la'} recevez aussitôt.`,
      cta: 'Recharger mon solde',
      small: 'Vous préférez faire une pause ? Suspendez la réception des demandes depuis votre espace pro : nous ne vous écrirons plus à ce sujet.',
    },
    nl: {
      subject: `${n} aanvra${many ? 'gen wachten' : 'ag wacht'} in uw zone`,
      title: `${n} aanvra${many ? 'gen wachten' : 'ag wacht'} op een vakman`,
      body: `Sinds uw saldo op is, ${many ? 'hebben' : 'heeft'} ${n} aanvra${many ? 'gen' : 'ag'} uit uw sectoren en provincies nog geen drie vakmensen gevonden. Laad uw saldo op: u ontvangt ze meteen.`,
      cta: 'Saldo opladen',
      small: 'Liever even pauzeren? Zet het ontvangen van aanvragen op pauze in uw pro-ruimte: we schrijven u hierover niet meer.',
    },
    en: {
      subject: `${n} request${many ? 's' : ''} waiting in your area`,
      title: `${n} request${many ? 's are' : ' is'} waiting for a pro`,
      body: `Since your balance ran out, ${n} request${many ? 's' : ''} in your sectors and provinces ${many ? 'have' : 'has'} not found three professionals yet. Top up your balance and you receive ${many ? 'them' : 'it'} right away.`,
      cta: 'Top up my balance',
      small: 'Prefer a break? Pause requests in your pro area and we won’t write about this again.',
    },
  }[locale]
  const { html, text } = compose({ title: T.title, blocks: [T.body, { button: [T.cta, pageUrl('/espace-pro', locale)] }, { small: T.small }], hero: art('seme', partner.locale) })
  return send({ to: partner.email, subject: T.subject, html, text, category: 'pro-billing', by: 'suivi', keepBody: true })
}

// ── One-to-one and internal e-mails (CRM) ───────────────────────────────────

/**
 * A plain, personal e-mail written in the CRM (by Youssef, or drafted by the
 * reply agent). No banner, no button: it reads like a normal reply. `unsub`
 * ({ token, locale }) adds the opt-out line and header when the recipient came
 * from prospection.
 */
function personal({ to, subject, body, unsub, by, logId }) {
  const clean = String(body).trim()
  const footer = [unsub ? prospectLegal(unsub.region) : legalLine()]
  let headers
  if (unsub && unsub.token) {
    const token = encodeURIComponent(unsub.token)
    const line = { fr: 'Ne plus recevoir nos e-mails', nl: 'Geen e-mails meer ontvangen', en: 'Stop receiving our emails' }[unsub.locale] || 'Ne plus recevoir nos e-mails'
    footer.push(`${line} : ${pageUrl(`/desinscription?t=${token}`, unsub.locale)}`)
    headers = { 'List-Unsubscribe': `<${siteUrl(`/api/site/api/unsubscribe?t=${token}`)}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' }
  }
  const paragraphs = clean
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 14px;font-size:16px;line-height:1.55;color:${E.ink}">${esc(p).replace(/\n/g, '<br>')}</p>`)
    .join('')
  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#FFFFFF;font-family:${E.font}">
${paragraphs}
<p style="margin:26px 0 0;font-size:12px;line-height:1.5;color:${E.inkFaint}">${footerHtml(footer.join('\n'), false)}</p>
</body></html>`
  const text = `${clean}\n\n—\n${footer.join('\n')}`
  return send({
    to,
    subject,
    html,
    text,
    headers,
    category: 'personal',
    by: by || 'admin',
    keepBody: true,
    logId,
    fromEmail: process.env.PROSPECT_FROM || undefined,
    fromName: process.env.PROSPECT_FROM_NAME || 'Youssef — YouSeed',
    replyTo: process.env.PROSPECT_REPLY_TO || process.env.PROSPECT_FROM || undefined,
  })
}

/** The mailbox that receives contact-form messages and the agents' reports. */
function ownerAddress() {
  return process.env.OWNER_EMAIL || process.env.SENDGRID_REPLY_TO || process.env.SENDGRID_FROM
}

/** Internal notice: the recipient is fixed server-side, a caller can never redirect it. */
function ownerNotice({ subject, title, blocks, replyTo, by }) {
  const { html, text } = compose({ title, blocks, footer: 'YouSeed — message interne', social: false })
  return send({ to: ownerAddress(), subject, html, text, replyTo, category: 'internal', by: by || 'system', keepBody: true })
}

// ── Conversations: the only channel between a pro and a client ──────────────
//
// These e-mails say « there is something for you on YouSeed ». They never
// carry the other side's phone or e-mail, and a reply to them goes to YouSeed,
// not to the other party. Their bodies hold a private link or contact details,
// so none is kept in the journal.

/**
 * Two days and still no pro for a request: the client is told plainly, once —
 * what was promised when the request was received. `reaching` is true where
 * the law lets us write to local pros, so the sentence about it is only said
 * where it is true.
 */
function requesterNoPro(request, { until, reaching }) {
  const locale = request.locale
  const day = new Date(until).toLocaleDateString(locale === 'nl' ? 'nl-BE' : locale === 'en' ? 'en-GB' : 'fr-BE', { day: 'numeric', month: 'long' })
  const about = `${sectorName(request.sector, locale)}, ${regionName(request.region, locale)}`
  const T = {
    fr: {
      subject: 'Ta demande : pas encore de pro disponible',
      title: 'Pas encore de pro pour ta demande',
      body: `Bonjour ${request.name},\n\nNous préférons te le dire franchement : aucun professionnel inscrit ne peut encore répondre à ta demande (${about}).${reaching ? ' Nous écrivons en ce moment à des professionnels de ta région en leur disant qu’un client attend.' : ''}\n\nTa demande reste ouverte jusqu’au ${day} : dès qu’un pro la reçoit, tu es prévenu par e-mail. Tu n’as rien à faire, et le service reste gratuit.`,
      cta: 'Ouvrir ma page',
    },
    frPro: {
      subject: 'Votre demande : pas encore de pro disponible',
      title: 'Pas encore de pro pour votre demande',
      body: `Bonjour ${request.name},\n\nNous préférons vous le dire franchement : aucun professionnel inscrit ne peut encore répondre à votre demande (${about}).${reaching ? ' Nous écrivons en ce moment à des professionnels de votre région en leur disant qu’un client attend.' : ''}\n\nVotre demande reste ouverte jusqu’au ${day} : dès qu’un professionnel la reçoit, vous êtes prévenu par e-mail. Vous n’avez rien à faire, et le service reste gratuit.`,
      cta: 'Ouvrir ma page',
    },
    nl: {
      subject: 'Je aanvraag: nog geen vakman beschikbaar',
      title: 'Nog geen vakman voor je aanvraag',
      body: `Hallo ${request.name},\n\nWe zeggen het je liever eerlijk: nog geen enkele ingeschreven vakman kan je aanvraag beantwoorden (${about}).${reaching ? ' We schrijven nu vakmensen uit je regio aan en zeggen hun dat er een klant wacht.' : ''}\n\nJe aanvraag blijft open tot ${day}: zodra een vakman ze ontvangt, krijg je een e-mail. Je hoeft niets te doen, en de dienst blijft gratis.`,
      cta: 'Mijn pagina openen',
    },
    nlPro: {
      subject: 'Uw aanvraag: nog geen vakman beschikbaar',
      title: 'Nog geen vakman voor uw aanvraag',
      body: `Dag ${request.name},\n\nWe zeggen het u liever eerlijk: nog geen enkele ingeschreven vakman kan uw aanvraag beantwoorden (${about}).${reaching ? ' We schrijven nu vakmensen uit uw regio aan en zeggen hun dat er een klant wacht.' : ''}\n\nUw aanvraag blijft open tot ${day}: zodra een vakman ze ontvangt, krijgt u een e-mail. U hoeft niets te doen, en de dienst blijft gratis.`,
      cta: 'Mijn pagina openen',
    },
    en: {
      subject: 'Your request: no pro available yet',
      title: 'No pro for your request yet',
      body: `Hi ${request.name},\n\nWe would rather tell you plainly: no registered professional can answer your request yet (${about}).${reaching ? ' We are writing to professionals in your area right now, telling them a client is waiting.' : ''}\n\nYour request stays open until ${day}: as soon as a pro receives it, you get an email. There is nothing for you to do, and the service stays free.`,
      cta: 'Open my page',
    },
  }[voice(request)]
  const { html, text } = compose({ title: T.title, blocks: [T.body, { button: [T.cta, clientPage(request)] }], hero: art('seme', request.locale) })
  // The body carries the private link: not kept in the journal.
  return send({ to: request.email, subject: T.subject, html, text, category: 'requester' })
}

/** The pro wrote, or sent a quote (`amountCents` set). */
function threadToClient(request, partner, { text: message, amountCents }) {
  const locale = request.locale
  const quote = Number.isFinite(amountCents)
  const amount = quote ? euros(amountCents, locale) : ''
  const T = {
    fr: {
      subject: quote ? `Devis de ${partner.company} : ${amount}` : `${partner.company} t’a écrit`,
      title: quote ? `${partner.company} t’envoie un devis` : `Message de ${partner.company}`,
      amount: 'Montant HTVA',
      cta: quote ? 'Voir le devis' : 'Répondre sur ma page',
      small: 'Ne réponds pas à cet e-mail : écris sur ta page. Ton téléphone et ton e-mail restent cachés tant que tu n’as pas accepté un devis.',
    },
    nl: {
      subject: quote ? `Offerte van ${partner.company}: ${amount}` : `${partner.company} heeft je geschreven`,
      title: quote ? `${partner.company} stuurt je een offerte` : `Bericht van ${partner.company}`,
      amount: 'Bedrag excl. btw',
      cta: quote ? 'De offerte bekijken' : 'Antwoorden op mijn pagina',
      small: 'Antwoord niet op deze e-mail: schrijf op je pagina. Je telefoonnummer en e-mailadres blijven verborgen zolang je geen offerte aanvaard hebt.',
    },
    frPro: {
      subject: quote ? `Devis de ${partner.company} : ${amount}` : `${partner.company} vous a écrit`,
      title: quote ? `${partner.company} vous envoie un devis` : `Message de ${partner.company}`,
      amount: 'Montant HTVA',
      cta: quote ? 'Voir le devis' : 'Répondre sur ma page',
      small: 'Ne répondez pas à cet e-mail : écrivez sur votre page. Votre téléphone et votre e-mail restent cachés tant que vous n’avez pas accepté un devis.',
    },
    nlPro: {
      subject: quote ? `Offerte van ${partner.company}: ${amount}` : `${partner.company} heeft u geschreven`,
      title: quote ? `${partner.company} stuurt u een offerte` : `Bericht van ${partner.company}`,
      amount: 'Bedrag excl. btw',
      cta: quote ? 'De offerte bekijken' : 'Antwoorden op mijn pagina',
      small: 'Antwoord niet op deze e-mail: schrijf op uw pagina. Uw telefoonnummer en e-mailadres blijven verborgen zolang u geen offerte aanvaard hebt.',
    },
    en: {
      subject: quote ? `Quote from ${partner.company}: ${amount}` : `${partner.company} wrote to you`,
      title: quote ? `${partner.company} sent you a quote` : `Message from ${partner.company}`,
      amount: 'Amount excl. VAT',
      cta: quote ? 'View the quote' : 'Reply on my page',
      small: 'Don’t reply to this email: write on your page. Your phone number and email stay hidden until you accept a quote.',
    },
  }[voice(request)]
  const blocks = quote ? [{ rows: [[T.amount, amount]] }, message] : [message]
  blocks.push({ button: [T.cta, clientPage(request)] }, { small: T.small })
  const { html, text } = compose({ title: T.title, blocks, hero: art(quote ? 'devis' : 'message', request.locale) })
  return send({ to: request.email, subject: T.subject, html, text, category: 'thread' })
}

/** The client answered a pro. */
function threadToPro(partner, request, { text: message }) {
  const locale = partner.locale
  const about = String(request.title || '').slice(0, 50)
  const T = {
    fr: { subject: `Réponse du client — ${about}`, title: 'Le client vous a répondu', cta: 'Ouvrir la conversation', small: 'Répondez depuis votre espace pro, pas à cet e-mail.' },
    nl: { subject: `Antwoord van de klant — ${about}`, title: 'De klant heeft geantwoord', cta: 'Het gesprek openen', small: 'Antwoord via uw pro-ruimte, niet op deze e-mail.' },
    en: { subject: `Client reply — ${about}`, title: 'The client replied', cta: 'Open the conversation', small: 'Reply from your pro area, not to this email.' },
  }[locale]
  const { html, text } = compose({ title: T.title, blocks: [message, { button: [T.cta, pageUrl('/espace-pro', locale)] }, { small: T.small }], hero: art('message', partner.locale) })
  return send({ to: partner.email, subject: T.subject, html, text, category: 'thread' })
}

/**
 * The client decided on a quote. Accepted: this is the one e-mail that gives
 * the pro the client's contact details, together with the commission due.
 */
function quoteDecisionToPro(partner, request, match, { accepted }) {
  const locale = partner.locale
  const l = L[locale]
  const about = String(request.title || '').slice(0, 50)
  const url = pageUrl('/espace-pro', locale)
  if (!accepted) {
    const T = {
      fr: { subject: `Devis décliné — ${about}`, title: 'Le client a décliné votre devis', body: 'Vous pouvez lui proposer un autre devis depuis la conversation, tant qu’il n’a pas choisi un professionnel.', cta: 'Ouvrir la conversation' },
      nl: { subject: `Offerte geweigerd — ${about}`, title: 'De klant heeft uw offerte geweigerd', body: 'U kunt een nieuwe offerte voorstellen in het gesprek, zolang de klant geen vakman gekozen heeft.', cta: 'Het gesprek openen' },
      en: { subject: `Quote declined — ${about}`, title: 'The client declined your quote', body: 'You can offer another quote in the conversation, as long as the client hasn’t chosen a professional.', cta: 'Open the conversation' },
    }[locale]
    const { html, text } = compose({ title: T.title, blocks: [T.body, { button: [T.cta, url] }] })
    return send({ to: partner.email, subject: T.subject, html, text, category: 'thread' })
  }
  const deal = match.deal
  const amount = euros(deal.amountCents, locale)
  const commission = euros(deal.commissionCents, locale)
  const rate = commissionRate(locale)
  const due = longDate(deal.commissionDueAt, locale)
  const T = {
    fr: {
      subject: `Devis accepté — ${about}`,
      title: 'Votre devis est accepté',
      body: `Le client a accepté votre devis de ${amount} HTVA.`,
      commission: `Réglez la commission YouSeed de ${commission} HTVA (${rate} du devis) depuis votre espace pro : les coordonnées du client s’y affichent aussitôt et vous sont envoyées par e-mail, et il reçoit les vôtres. À régler avant le ${due}.`,
      cta: 'Régler la commission',
      small: 'Le chantier ne se fait finalement pas ? Répondez à cet e-mail : la commission est annulée après vérification.',
    },
    nl: {
      subject: `Offerte aanvaard — ${about}`,
      title: 'Uw offerte is aanvaard',
      body: `De klant heeft uw offerte van ${amount} excl. btw aanvaard.`,
      commission: `Betaal de YouSeed-commissie van ${commission} excl. btw (${rate} van de offerte) in uw pro-ruimte: de contactgegevens van de klant verschijnen daar meteen en komen per e-mail, en de klant krijgt de uwe. Te betalen vóór ${due}.`,
      cta: 'De commissie betalen',
      small: 'Gaat de werf uiteindelijk niet door? Antwoord op deze e-mail: na controle vervalt de commissie.',
    },
    en: {
      subject: `Quote accepted — ${about}`,
      title: 'Your quote is accepted',
      body: `The client accepted your quote of ${amount} excl. VAT.`,
      commission: `Pay the YouSeed commission of ${commission} excl. VAT (${rate} of the quote) from your pro area: the client’s contact details appear there at once and are emailed to you, and the client receives yours. Payable before ${due}.`,
      cta: 'Pay the commission',
      small: 'The job isn’t going ahead after all? Reply to this email: the commission is cancelled once checked.',
    },
  }[locale]
  const { html, text } = compose({ title: T.title, blocks: [T.body, T.commission, { button: [T.cta, url] }, { small: T.small }], hero: art('accord', partner.locale) })
  return send({ to: partner.email, subject: T.subject, html, text, category: 'deal' })
}

/** The pro did not pay the commission in time (threads.expireDeals): the client can choose again. */
function dealLapsedToClient(request, partner, othersLeft) {
  const T = {
    fr: { subject: `${partner.company} n’a pas confirmé`, body: `Bonjour ${request.name},\n\n${partner.company} n’a pas finalisé de son côté dans les 3 jours : ton accord avec ce professionnel est annulé, tu ne lui dois rien.${othersLeft ? ' Les autres professionnels sont de nouveau disponibles sur ta page : tu peux accepter l’un de leurs prix.' : ' Tu peux demander un autre professionnel depuis ta page.'}`, cta: 'Ouvrir ma page' },
    frPro: { subject: `${partner.company} n’a pas confirmé`, body: `Bonjour ${request.name},\n\n${partner.company} n’a pas finalisé de son côté dans les 3 jours : votre accord avec ce professionnel est annulé, vous ne lui devez rien.${othersLeft ? ' Les autres professionnels sont de nouveau disponibles sur votre page : vous pouvez accepter l’un de leurs prix.' : ' Vous pouvez demander un autre professionnel depuis votre page.'}`, cta: 'Ouvrir ma page' },
    nl: { subject: `${partner.company} heeft niet bevestigd`, body: `Hallo ${request.name},\n\n${partner.company} heeft zijn kant niet afgerond binnen 3 dagen: je akkoord met deze vakman vervalt, je bent hem niets verschuldigd.${othersLeft ? ' De andere vakmensen zijn opnieuw beschikbaar op je pagina: je kunt een van hun prijzen aanvaarden.' : ' Je kunt op je pagina een andere vakman vragen.'}`, cta: 'Mijn pagina openen' },
    nlPro: { subject: `${partner.company} heeft niet bevestigd`, body: `Dag ${request.name},\n\n${partner.company} heeft zijn kant niet afgerond binnen 3 dagen: uw akkoord met deze vakman vervalt, u bent hem niets verschuldigd.${othersLeft ? ' De andere vakmensen zijn opnieuw beschikbaar op uw pagina: u kunt een van hun prijzen aanvaarden.' : ' U kunt op uw pagina een andere vakman vragen.'}`, cta: 'Mijn pagina openen' },
    en: { subject: `${partner.company} did not confirm`, body: `Hi ${request.name},\n\n${partner.company} did not complete their side within 3 days: your agreement with this professional is cancelled and you owe them nothing.${othersLeft ? ' The other professionals are available again on your page: you can accept one of their prices.' : ' You can ask for another professional from your page.'}`, cta: 'Open my page' },
  }[voice(request)]
  const { html, text } = compose({ title: T.subject, blocks: [T.body, { button: [T.cta, clientPage(request)] }] })
  return send({ to: request.email, subject: T.subject, html, text, category: 'deal' })
}

/** A pro asks to come and see before giving a price: the client says yes or no on their page. */
function visitToClient(request, partner) {
  const T = {
    fr: { subject: `${partner.company} propose de venir voir`, body: `Bonjour ${request.name},\n\n${partner.company} préfère voir sur place avant de te donner son prix. Si tu es d’accord, vous recevez chacun les coordonnées de l’autre pour fixer le rendez-vous. Si tu préfères un prix sur photos, refuse simplement.`, cta: 'Répondre sur ma page' },
    frPro: { subject: `${partner.company} propose de venir voir`, body: `Bonjour ${request.name},\n\n${partner.company} préfère voir sur place avant de vous donner son prix. Si vous êtes d’accord, vous recevez chacun les coordonnées de l’autre pour fixer le rendez-vous. Si vous préférez un prix sur photos, refusez simplement.`, cta: 'Répondre sur ma page' },
    nl: { subject: `${partner.company} wil komen kijken`, body: `Hallo ${request.name},\n\n${partner.company} komt liever ter plaatse kijken voor hij je zijn prijs geeft. Ga je akkoord, dan krijgen jullie elkaars contactgegevens om af te spreken. Heb je liever een prijs op basis van foto’s, weiger dan gewoon.`, cta: 'Antwoorden op mijn pagina' },
    nlPro: { subject: `${partner.company} wil komen kijken`, body: `Dag ${request.name},\n\n${partner.company} komt liever ter plaatse kijken voor hij u zijn prijs geeft. Gaat u akkoord, dan krijgt u elkaars contactgegevens om af te spreken. Hebt u liever een prijs op basis van foto’s, weiger dan gewoon.`, cta: 'Antwoorden op mijn pagina' },
    en: { subject: `${partner.company} would like to come and see`, body: `Hi ${request.name},\n\n${partner.company} would rather see the job on site before giving you a price. If you agree, you each receive the other’s contact details to set a time. If you prefer a price from photos, simply decline.`, cta: 'Answer on my page' },
  }[voice(request)]
  const { html, text } = compose({ title: T.subject, blocks: [T.body, { button: [T.cta, clientPage(request)] }] })
  return send({ to: request.email, subject: T.subject, html, text, category: 'thread' })
}

/** The client agreed to the visit: the pro finds the contact details in his space (never in this e-mail). */
function visitAcceptedToPro(partner, request) {
  const about = String(request.title || '').slice(0, 50)
  const all = {
    fr: { subject: `Visite acceptée — ${about}`, title: 'Le client accepte votre visite', body: 'Ses coordonnées sont maintenant dans votre espace pro : appelez-le pour fixer le rendez-vous. La visite a été débitée de votre solde ; elle sera déduite de la commission si le client accepte ensuite votre devis sur YouSeed.' },
    nl: { subject: `Bezoek aanvaard — ${about}`, title: 'De klant aanvaardt uw bezoek', body: 'Zijn contactgegevens staan nu in uw vakmanzone: bel hem om af te spreken. Het bezoek is van uw saldo afgehouden; het wordt van de commissie afgetrokken als de klant daarna uw offerte via YouSeed aanvaardt.' },
    en: { subject: `Visit accepted — ${about}`, title: 'The client accepts your visit', body: 'Their contact details are now in your pro area: call them to set a time. The visit was taken from your balance; it comes off the commission if the client then accepts your quote on YouSeed.' },
  }
  const T = all[partner.locale] || all.en
  const { html, text } = compose({ title: T.title, blocks: [T.body] })
  return send({ to: partner.email, subject: T.subject, html, text, category: 'thread' })
}

function dealLapsedToPro(partner, request) {
  const locale = partner.locale
  const about = String(request.title || '').slice(0, 50)
  const T = {
    fr: { subject: `Accord annulé — ${about}`, title: 'L’accord est annulé', body: 'La commission n’a pas été réglée dans les 3 jours : le client peut de nouveau choisir un autre professionnel, et la commission n’est plus due.' },
    nl: { subject: `Akkoord vervallen — ${about}`, title: 'Het akkoord is vervallen', body: 'De commissie werd niet binnen 3 dagen betaald: de klant kan opnieuw een andere vakman kiezen, en de commissie is niet meer verschuldigd.' },
    en: { subject: `Agreement cancelled — ${about}`, title: 'The agreement is cancelled', body: 'The commission was not paid within 3 days: the client can choose another professional again, and the commission is no longer due.' },
  }[locale]
  const { html, text } = compose({ title: T.title, blocks: [T.body] })
  return send({ to: partner.email, subject: T.subject, html, text, category: 'deal' })
}

/** The commission is settled (threads.releaseContacts): the one e-mail that gives the pro the client's contact details. */
function contactsToPro(partner, request, match) {
  const locale = partner.locale
  const l = L[locale]
  const about = String(request.title || '').slice(0, 50)
  const T = {
    fr: { subject: `Coordonnées du client — ${about}`, title: 'Les coordonnées de votre client', body: 'La commission est réglée, merci. Voici les coordonnées du client pour signer le contrat et planifier le chantier ; il a reçu les vôtres.', cta: 'Ouvrir mon espace pro' },
    nl: { subject: `Gegevens van de klant — ${about}`, title: 'De gegevens van uw klant', body: 'De commissie is betaald, dank u. Dit zijn de contactgegevens van de klant om het contract te tekenen en de werf te plannen; de klant kreeg de uwe.', cta: 'Mijn pro-ruimte openen' },
    en: { subject: `Client’s contact details — ${about}`, title: 'Your client’s contact details', body: 'The commission is settled, thank you. Here are the client’s contact details to sign the contract and plan the job; they have received yours.', cta: 'Open my pro area' },
  }[locale]
  const rows = [[l.name, request.name], [l.org, request.organisation], [l.email, request.email], [l.phone, request.phone]]
  const { html, text } = compose({ title: T.title, blocks: [T.body, { rows }, { button: [T.cta, pageUrl('/espace-pro', locale)] }], hero: art('accord', partner.locale) })
  return send({ to: partner.email, subject: T.subject, html, text, category: 'deal' })
}

/**
 * The client accepted a quote. `contacts: false` (at acceptance): what happens next, no contact details.
 * `contacts: true` (commission settled): the one e-mail that gives them the pro's contact details.
 */
function dealToClient(request, partner, match, { contacts }) {
  if (!contacts) {
    const amountNow = euros(match.deal.amountCents, request.locale)
    const W = {
      fr: { subject: `Tu as choisi ${partner.company}`, body: `Bonjour ${request.name},\n\nTu as accepté le devis de ${partner.company} (${amountNow} HTVA). Ce professionnel règle maintenant la commission de YouSeed : dès que c’est fait, tu reçois ses coordonnées par e-mail et sur ta page, et il reçoit les tiennes. Les autres professionnels ont été prévenus.`, cta: 'Ouvrir ma page' },
      frPro: { subject: `Vous avez choisi ${partner.company}`, body: `Bonjour ${request.name},\n\nVous avez accepté le devis de ${partner.company} (${amountNow} HTVA). Ce professionnel règle maintenant la commission de YouSeed : dès que c’est fait, vous recevez ses coordonnées par e-mail et sur votre page, et il reçoit les vôtres. Les autres professionnels ont été prévenus.`, cta: 'Ouvrir ma page' },
      nl: { subject: `Je koos ${partner.company}`, body: `Hallo ${request.name},\n\nJe hebt de offerte van ${partner.company} aanvaard (${amountNow} excl. btw). Deze vakman betaalt nu de commissie van YouSeed: zodra dat gebeurd is, krijg je zijn contactgegevens per e-mail en op je pagina, en krijgt hij de jouwe. De andere vakmensen zijn verwittigd.`, cta: 'Mijn pagina openen' },
      nlPro: { subject: `U koos ${partner.company}`, body: `Dag ${request.name},\n\nU hebt de offerte van ${partner.company} aanvaard (${amountNow} excl. btw). Deze vakman betaalt nu de commissie van YouSeed: zodra dat gebeurd is, krijgt u zijn contactgegevens per e-mail en op uw pagina, en krijgt hij de uwe. De andere vakmensen zijn verwittigd.`, cta: 'Mijn pagina openen' },
      en: { subject: `You chose ${partner.company}`, body: `Hi ${request.name},\n\nYou accepted the quote from ${partner.company} (${amountNow} excl. VAT). This professional now pays the YouSeed commission: as soon as that is done, you receive their contact details by email and on your page, and they receive yours. The other professionals have been told.`, cta: 'Open my page' },
    }[voice(request)]
    const waiting = compose({ title: W.subject, blocks: [W.body, { button: [W.cta, clientPage(request)] }], hero: art('accord', request.locale) })
    return send({ to: request.email, subject: W.subject, html: waiting.html, text: waiting.text, category: 'deal' })
  }
  const locale = request.locale
  const amount = euros(match.deal.amountCents, locale)
  const T = {
    fr: {
      subject: `Tu as choisi ${partner.company}`,
      body: `Bonjour ${request.name},\n\nTu as accepté le devis de ${partner.company} (${amount} HTVA). Voici ses coordonnées pour signer le contrat et planifier les travaux ; ce professionnel a reçu les tiennes.`,
      labels: ['Entreprise', 'Contact', 'Téléphone', 'E-mail', 'Site', 'N° d’entreprise'],
      contract: 'Le contrat se signe directement avec ce professionnel : YouSeed n’en est pas partie. Les autres professionnels ont été prévenus. Une fois le travail fait, reviens sur ta page lui donner une note : elle aide les prochains clients.',
      cta: 'Ouvrir ma page',
    },
    nl: {
      subject: `Je koos ${partner.company}`,
      body: `Hallo ${request.name},\n\nJe hebt de offerte van ${partner.company} aanvaard (${amount} excl. btw). Dit zijn de contactgegevens om het contract te tekenen en de werken te plannen; deze vakman heeft de jouwe ontvangen.`,
      labels: ['Bedrijf', 'Contact', 'Telefoon', 'E-mail', 'Website', 'Ondernemingsnummer'],
      contract: 'Het contract sluit je rechtstreeks met deze vakman: YouSeed is er geen partij in. De andere vakmensen zijn verwittigd. Geef hem op je pagina een score zodra het werk klaar is: ze helpt de volgende klanten.',
      cta: 'Mijn pagina openen',
    },
    frPro: {
      subject: `Vous avez choisi ${partner.company}`,
      body: `Bonjour ${request.name},\n\nVous avez accepté le devis de ${partner.company} (${amount} HTVA). Voici ses coordonnées pour signer le contrat et planifier les travaux ; ce professionnel a reçu les vôtres.`,
      labels: ['Entreprise', 'Contact', 'Téléphone', 'E-mail', 'Site', 'N° d’entreprise'],
      contract: 'Le contrat se signe directement avec ce professionnel : YouSeed n’en est pas partie. Les autres professionnels ont été prévenus. Une fois le travail fait, vous pouvez lui donner une note sur votre page : elle aide les prochains clients.',
      cta: 'Ouvrir ma page',
    },
    nlPro: {
      subject: `U koos ${partner.company}`,
      body: `Dag ${request.name},\n\nU hebt de offerte van ${partner.company} aanvaard (${amount} excl. btw). Dit zijn de contactgegevens om het contract te tekenen en de werken te plannen; deze vakman heeft de uwe ontvangen.`,
      labels: ['Bedrijf', 'Contact', 'Telefoon', 'E-mail', 'Website', 'Ondernemingsnummer'],
      contract: 'Het contract sluit u rechtstreeks met deze vakman: YouSeed is er geen partij in. De andere vakmensen zijn verwittigd. Zodra het werk klaar is, kunt u hem op uw pagina een score geven: ze helpt de volgende klanten.',
      cta: 'Mijn pagina openen',
    },
    en: {
      subject: `You chose ${partner.company}`,
      body: `Hi ${request.name},\n\nYou accepted the quote from ${partner.company} (${amount} excl. VAT). Here are their contact details to sign the contract and plan the work; they have received yours.`,
      labels: ['Company', 'Contact', 'Phone', 'Email', 'Website', 'Company number'],
      contract: 'You sign the contract directly with this professional: YouSeed is not a party to it. The other professionals have been told. Once the work is done, you can rate them on your page: it helps the next clients.',
      cta: 'Open my page',
    },
  }[voice(request)]
  const values = [partner.company, partner.contactName, partner.phone, partner.email, partner.website, partner.vat]
  const { html, text } = compose({ title: T.subject, blocks: [T.body, { rows: T.labels.map((label, i) => [label, values[i]]) }, T.contract, { button: [T.cta, clientPage(request)] }], hero: art('accord', request.locale) })
  return send({ to: request.email, subject: T.subject, html, text, category: 'deal' })
}

/** A commission passed its due date: one reminder (nurture.js). New requests are paused until it is paid. */
function commissionReminder(partner, cents) {
  const locale = partner.locale
  const amount = euros(cents, locale)
  const T = {
    fr: {
      subject: 'Commission en attente — demandes suspendues',
      title: 'Une commission est en attente',
      body: `Une commission de ${amount} HTVA est échue. Tant qu’elle n’est pas réglée, les nouvelles demandes de vos secteurs partent chez d’autres professionnels.`,
      cta: 'Régler la commission',
      small: 'Le chantier ne s’est pas fait ? Répondez à cet e-mail : la commission est annulée après vérification.',
    },
    nl: {
      subject: 'Commissie in afwachting — aanvragen gepauzeerd',
      title: 'Er staat een commissie open',
      body: `Een commissie van ${amount} excl. btw is vervallen. Zolang ze niet betaald is, gaan nieuwe aanvragen uit uw sectoren naar andere vakmensen.`,
      cta: 'De commissie betalen',
      small: 'Is de werf niet doorgegaan? Antwoord op deze e-mail: na controle vervalt de commissie.',
    },
    en: {
      subject: 'Commission outstanding — requests paused',
      title: 'A commission is outstanding',
      body: `A commission of ${amount} excl. VAT is overdue. Until it is paid, new requests in your sectors go to other professionals.`,
      cta: 'Pay the commission',
      small: 'The job didn’t go ahead? Reply to this email: the commission is cancelled once checked.',
    },
  }[locale]
  const { html, text } = compose({ title: T.title, blocks: [T.body, { button: [T.cta, pageUrl('/espace-pro', locale)] }, { small: T.small }], hero: art('solde', partner.locale) })
  return send({ to: partner.email, subject: T.subject, html, text, category: 'pro-billing', by: 'suivi', keepBody: true })
}

/**
 * « Retrouver mes demandes » (POST /client/login): the link to the person's latest request page, which lists all
 * their requests. The body carries the private link: not kept in the journal.
 */
function clientLogin(request) {
  const T = {
    fr: { subject: 'Ton lien vers tes demandes YouSeed', title: 'Tes demandes', body: `Bonjour ${request.name},\n\nVoici le lien vers ta page YouSeed : ta dernière demande, les messages et les devis des pros, et la liste de toutes tes demandes.`, cta: 'Ouvrir mes demandes', small: 'Tu n’as rien demandé ? Ignore cet e-mail : sans ce lien, personne n’ouvre ta page.' },
    frPro: { subject: 'Votre lien vers vos demandes YouSeed', title: 'Vos demandes', body: `Bonjour ${request.name},\n\nVoici le lien vers votre page YouSeed : votre dernière demande, les messages et les devis des pros, et la liste de toutes vos demandes.`, cta: 'Ouvrir mes demandes', small: 'Vous n’avez rien demandé ? Ignorez cet e-mail : sans ce lien, personne n’ouvre votre page.' },
    nl: { subject: 'Je link naar je YouSeed-aanvragen', title: 'Je aanvragen', body: `Hallo ${request.name},\n\nHier is de link naar je YouSeed-pagina: je laatste aanvraag, de berichten en offertes van de vakmensen, en de lijst van al je aanvragen.`, cta: 'Mijn aanvragen openen', small: 'Niets gevraagd? Negeer deze e-mail: zonder deze link opent niemand je pagina.' },
    nlPro: { subject: 'Uw link naar uw YouSeed-aanvragen', title: 'Uw aanvragen', body: `Dag ${request.name},\n\nHier is de link naar uw YouSeed-pagina: uw laatste aanvraag, de berichten en offertes van de vakmensen, en de lijst van al uw aanvragen.`, cta: 'Mijn aanvragen openen', small: 'Niets gevraagd? Negeer deze e-mail: zonder deze link opent niemand uw pagina.' },
    en: { subject: 'Your link to your YouSeed requests', title: 'Your requests', body: `Hi ${request.name},\n\nHere is the link to your YouSeed page: your latest request, the pros’ messages and quotes, and the list of all your requests.`, cta: 'Open my requests', small: 'Didn’t ask for this? Ignore this email: without this link, nobody opens your page.' },
  }
  const said = T[voice(request)] || T.fr
  const { html, text } = compose({ title: said.title, blocks: [said.body, { button: [said.cta, clientPage(request)] }, { small: said.small }] })
  return send({ to: request.email, subject: said.subject, html, text, category: 'requester' })
}

module.exports = {
  clientLogin,
  requesterNoPro,
  copyAddress,
  forgetCopyAddress,
  send,
  compose,
  art,
  tradePhoto,
  requesterUpdate,
  partnerLead,
  partnerOpportunity,
  partnerLink,
  partnerInvite,
  partnerLowBalance,
  partnerActivationReminder,
  partnerWaitingDemand,
  threadToClient,
  threadToPro,
  quoteDecisionToPro,
  dealToClient,
  contactsToPro,
  dealLapsedToClient,
  dealLapsedToPro,
  visitToClient,
  visitAcceptedToPro,
  commissionReminder,
  commissionRate,
  prospectOutreach,
  clientOutreach,
  personal,
  ownerNotice,
  ownerAddress,
  sectorName,
  regionName,
  euros,
}
