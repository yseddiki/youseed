const { ObjectId } = require('mongodb')
const { SECTORS, REGIONS, COUNTRIES, DEFAULT_COUNTRY } = require('./catalog')
const { ClientError, respond, str, clip, email, oneOf, mustConfirm, domainOf, companyDomain, escapeRegex, startOfToday, clientIp, throttle } = require('./shared')
const mail = require('./mail')

/**
 * CRM — one view over everybody YouSeed talks to.
 *
 * Nothing is copied: prospects, partners and requests stay the source of truth
 * and a contact's stage is computed from them on read. The CRM only adds what
 * those collections don't hold: notes, tasks, the e-mail journal (`emails`,
 * written by mail.send) and contacts that exist nowhere else (`crm_contacts`:
 * someone met in person, or who wrote through the contact form).
 *
 * This module is the admin's internal tool: its labels are in French, like /admin.
 */

/** Order of the columns on the two boards. `lost` is counted but not shown as a column. */
const PRO_BOARD = ['new', 'contacted', 'no_reply', 'replied', 'signed_up', 'active', 'customer']
const CLIENT_BOARD = ['new', 'contacted', 'no_reply', 'replied', 'request']
const STAGES = [...new Set([...PRO_BOARD, ...CLIENT_BOARD, 'lost'])]
/** Stages a human can set, on contacts that only exist in the CRM. */
const MANUAL_STAGES = ['new', 'contacted', 'replied', 'lost']
const KINDS = ['pro', 'client', 'requester', 'other']
const NOTE_KINDS = ['note', 'call', 'meeting', 'inbound']
const TOPICS = { demande: 'Une demande en cours', pro: 'Devenir pro / compte pro', entreprise: 'Entreprise, syndic ou commune', presse: 'Presse / partenariat', autre: 'Autre' }
const PHONE_RE = /^[+\d][\d\s./-]{5,24}$/
const PROSPECT_STAGE = { queued: 'new', contacted: 'contacted', done: 'no_reply', replied: 'replied', converted: 'request' }
/** Journal statuses that mean « this e-mail left ». */
const SENT = ['sending', 'sent', 'delivered']
const PAGE = 50

// ── The unified contact list ────────────────────────────────────────────────

const lit = (value) => ({ $literal: value })
const or = (field, fallback = '') => ({ $ifNull: [field, fallback] })

/**
 * One row per e-mail address, built from the four sources. When an address is
 * in several, the strongest relationship wins: pro account > prospect > CRM
 * contact > requester. Runs on `prospects`. Everything is computed on read,
 * which is fine for a national market (tens of thousands of rows); past that,
 * materialise it.
 */
function unified() {
  return [
    // A prospect who became a pro is shown as that pro.
    { $match: { $nor: [{ status: 'converted', audience: { $ne: 'client' } }] } },
    {
      $project: {
        _id: 0,
        prio: lit(2),
        source: lit('prospect'),
        refId: { $toString: '$_id' },
        kind: { $cond: [{ $eq: ['$audience', 'client'] }, 'client', 'pro'] },
        segment: or('$segment'),
        company: or('$company'),
        name: lit(''),
        email: '$email',
        phone: lit(''),
        city: or('$city'),
        regions: ['$region'],
        sectors: ['$sector'],
        country: or('$country', DEFAULT_COUNTRY),
        stage: {
          $switch: {
            branches: Object.entries(PROSPECT_STAGE).map(([status, stage]) => ({ case: { $eq: ['$status', status] }, then: stage })),
            default: 'lost', // unsubscribed, bounced, send error
          },
        },
        at: or('$lastSentAt', '$createdAt'),
      },
    },
    {
      $unionWith: {
        coll: 'partners',
        pipeline: [
          {
            $lookup: {
              from: 'ledger',
              let: { id: '$_id' },
              // Money received from this pro: wallet top-ups and commissions paid.
              pipeline: [{ $match: { $expr: { $and: [{ $eq: ['$partnerId', '$$id'] }, { $in: ['$kind', ['topup', 'commission_paid']] }] } } }, { $group: { _id: null, paid: { $sum: '$paidCents' } } }],
              as: 'topups',
            },
          },
          {
            $project: {
              _id: 0,
              prio: lit(1),
              source: lit('partner'),
              refId: { $toString: '$_id' },
              kind: lit('pro'),
              segment: lit(''),
              company: or('$company'),
              name: or('$contactName'),
              email: '$email',
              phone: or('$phone'),
              city: or('$city'),
              regions: or('$regions', []),
              sectors: or('$sectors', []),
              country: or('$country', DEFAULT_COUNTRY),
              stage: {
                $switch: {
                  branches: [
                    { case: { $eq: ['$status', 'banned'] }, then: 'lost' },
                    { case: { $in: ['$status', ['pending', 'invited']] }, then: 'signed_up' },
                    { case: { $gt: [or({ $first: '$topups.paid' }, 0), 0] }, then: 'customer' },
                  ],
                  default: 'active',
                },
              },
              at: or('$lastLeadAt', or('$activatedAt', '$createdAt')),
            },
          },
        ],
      },
    },
    {
      $unionWith: {
        coll: 'requests',
        pipeline: [
          { $match: { source: 'site', spam: { $ne: true }, email: { $nin: ['', null] } } },
          { $sort: { createdAt: -1 } },
          { $group: { _id: '$email', last: { $first: '$$ROOT' } } },
          {
            $project: {
              _id: 0,
              prio: lit(4),
              source: lit('request'),
              refId: { $toString: '$last._id' },
              kind: lit('requester'),
              segment: or('$last.requesterType'),
              company: or('$last.organisation'),
              name: or('$last.name'),
              email: '$_id',
              phone: or('$last.phone'),
              city: or('$last.postalCode'),
              regions: ['$last.region'],
              sectors: ['$last.sector'],
              country: or('$last.country', DEFAULT_COUNTRY),
              stage: lit('request'),
              at: '$last.createdAt',
            },
          },
        ],
      },
    },
    {
      $unionWith: {
        coll: 'crm_contacts',
        pipeline: [
          {
            $project: {
              _id: 0,
              prio: lit(3),
              source: lit('crm'),
              refId: { $toString: '$_id' },
              kind: or('$kind', 'other'),
              segment: or('$source'),
              company: or('$company'),
              name: or('$name'),
              email: '$email',
              phone: or('$phone'),
              city: or('$city'),
              regions: { $cond: [{ $gt: [or('$region'), ''] }, ['$region'], []] },
              sectors: { $cond: [{ $gt: [or('$sector'), ''] }, ['$sector'], []] },
              country: or('$country', DEFAULT_COUNTRY),
              stage: or('$stage', 'new'),
              at: or('$updatedAt', '$createdAt'),
            },
          },
        ],
      },
    },
    { $sort: { prio: 1 } },
    { $group: { _id: '$email', doc: { $first: '$$ROOT' }, sources: { $addToSet: '$source' } } },
    { $replaceRoot: { newRoot: { $mergeObjects: ['$doc', { sources: '$sources' }] } } },
    { $project: { prio: 0 } },
    // An address merged into another one (same company, two addresses) is shown only under the other.
    { $lookup: { from: 'crm_contacts', localField: 'email', foreignField: 'email', as: 'merge' } },
    { $match: { $expr: { $eq: [{ $size: { $filter: { input: '$merge', cond: { $gt: [{ $ifNull: ['$$this.mergedInto', ''] }, ''] } } } }, 0] } } },
    { $project: { merge: 0 } },
  ]
}

function filterOf(input) {
  const match = {}
  if (KINDS.includes(input.kind)) match.kind = input.kind
  if (STAGES.includes(input.stage)) match.stage = input.stage
  if (SECTORS[input.sector]) match.sectors = input.sector
  if (REGIONS[input.region]) match.regions = input.region
  if (COUNTRIES[input.country]) match.country = input.country
  const q = clip(input.q, 80)
  if (q) {
    const re = { $regex: escapeRegex(q), $options: 'i' }
    match.$or = [{ company: re }, { name: re }, { email: re }, { city: re }]
  }
  return match
}

/** GET /admin/crm/contacts?q=&kind=&stage=&sector=&region=&country=&page= */
async function contacts(db, input) {
  const page = Math.max(0, Number.parseInt(input.page, 10) || 0)
  const [res] = await db
    .collection('prospects')
    .aggregate([...unified(), { $match: filterOf(input) }, { $sort: { at: -1, email: 1 } }, { $facet: { rows: [{ $skip: page * PAGE }, { $limit: PAGE }], total: [{ $count: 'n' }] } }], { allowDiskUse: true })
    .toArray()
  return respond(200, { ok: true, contacts: res.rows, total: (res.total[0] && res.total[0].n) || 0, page, pageSize: PAGE })
}

/** GET /admin/crm/board?audience=pro|client — the pipeline, column by column. */
async function board(db, input) {
  const audience = input.audience === 'client' ? 'client' : 'pro'
  const stages = audience === 'client' ? CLIENT_BOARD : PRO_BOARD
  const match = { kind: audience }
  if (COUNTRIES[input.country]) match.country = input.country
  const [res] = await db
    .collection('prospects')
    .aggregate(
      [
        ...unified(),
        { $match: match },
        { $sort: { at: -1 } },
        {
          $facet: {
            counts: [{ $group: { _id: '$stage', n: { $sum: 1 } } }],
            cards: [{ $match: { stage: { $in: stages } } }, { $group: { _id: '$stage', items: { $push: '$$ROOT' } } }, { $project: { items: { $slice: ['$items', 40] } } }],
          },
        },
      ],
      { allowDiskUse: true },
    )
    .toArray()
  const count = (stage) => (res.counts.find((c) => c._id === stage) || { n: 0 }).n
  return respond(200, {
    ok: true,
    audience,
    columns: stages.map((stage) => ({ stage, count: count(stage), cards: (res.cards.find((c) => c._id === stage) || { items: [] }).items })),
    lost: count('lost'),
  })
}

// ── One contact ─────────────────────────────────────────────────────────────

/** Everything the platform knows about an address — and about its organisation when the domain is its own. */
async function relations(db, address) {
  const domain = companyDomain(address)
  const org = domain ? { $or: [{ email: address }, { domain }] } : { email: address }
  const exactFirst = (rows) => rows.find((r) => r.email === address) || rows[0] || null
  const [prospects, partners, requests, crmContact, suppression] = await Promise.all([
    db.collection('prospects').find(org).limit(5).toArray(),
    db.collection('partners').find(org).limit(5).toArray(),
    db.collection('requests').find({ email: address, spam: { $ne: true } }).sort({ createdAt: -1 }).limit(20).toArray(),
    db.collection('crm_contacts').findOne({ email: address }),
    // A whole-domain opt-out only speaks for an organisation's own domain, never for a webmail provider.
    db.collection('suppressions').findOne({ $or: [{ email: address }, ...(domain ? [{ domain: domainOf(address), wholeDomain: true }] : [])] }),
  ])
  return { prospect: exactFirst(prospects), partner: exactFirst(partners), requests, crmContact, suppression, ownDomain: Boolean(domain) }
}

/**
 * May a one-to-one e-mail be written to this address from the CRM? Returns ''
 * or the reason it may not. This is what keeps the CRM from becoming a way
 * around the prospection rules: a prospect who never answered gets the two
 * automatic e-mails of prospects.js and nothing else.
 */
function emailRule({ prospect, partner, requests, crmContact, suppression }) {
  if (suppression) return 'suppressed'
  if (partner || requests.length) return '' // a customer relationship exists
  if (prospect) return ['replied', 'converted'].includes(prospect.status) ? '' : 'prospection_rules'
  return crmContact ? '' : 'unknown_contact'
}

function stageOf({ prospect, partner, crmContact }, paidCents) {
  if (partner) return partner.status === 'banned' ? 'lost' : ['pending', 'invited'].includes(partner.status) ? 'signed_up' : paidCents > 0 ? 'customer' : 'active'
  if (prospect) return PROSPECT_STAGE[prospect.status] || 'lost'
  if (crmContact) return crmContact.stage || 'new'
  return 'request'
}

/** GET /admin/crm/contact?email= — the record: identity, linked objects, timeline. */
async function contact(db, input) {
  let address = email(input.email)
  // An address merged into another opens the other's record.
  const merged = await db.collection('crm_contacts').findOne({ email: address, mergedInto: { $nin: [null, ''] } })
  if (merged) address = merged.mergedInto
  const rel = await relations(db, address)
  const { prospect, partner, requests, crmContact, suppression } = rel
  const aliases = (crmContact && crmContact.aliases) || []
  const addresses = [...new Set([address, prospect && prospect.email, partner && partner.email, ...aliases].filter(Boolean))]
  const [emails, notes, tasks, leads, topups] = await Promise.all([
    db.collection('emails').find({ to: { $in: addresses } }).sort({ createdAt: -1 }).limit(60).toArray(),
    db.collection('crm_notes').find({ email: { $in: addresses } }).sort({ at: -1 }).limit(100).toArray(),
    db.collection('crm_tasks').find({ email: { $in: addresses } }).sort({ doneAt: 1, dueAt: 1 }).limit(50).toArray(),
    partner
      ? db
          .collection('matches')
          .aggregate([
            { $match: { partnerId: partner._id } },
            { $sort: { createdAt: -1 } },
            { $limit: 20 },
            { $lookup: { from: 'requests', localField: 'requestId', foreignField: '_id', as: 'r' } },
            { $set: { title: { $first: '$r.title' } } },
            { $project: { r: 0 } },
          ])
          .toArray()
      : [],
    partner ? db.collection('ledger').find({ partnerId: partner._id, kind: { $in: ['topup', 'commission_paid'] } }).sort({ at: -1 }).limit(30).toArray() : [],
  ])
  if (!prospect && !partner && !requests.length && !crmContact && !emails.length && !notes.length) throw new ClientError(404, 'not_found')

  const paidCents = topups.reduce((sum, l) => sum + (l.paidCents || 0), 0)
  const last = requests[0]
  const firstOf = (...values) => values.find((v) => typeof v === 'string' && v) || ''
  const blocked = emailRule(rel)

  const events = []
  const add = (at, type, title, detail, extra) => at && events.push({ at, type, title, detail: detail || '', ...extra })
  if (prospect) {
    add(prospect.createdAt, 'system', 'Ajouté à la prospection', prospect.source)
    add(prospect.repliedAt, 'inbound', 'A répondu à la prospection')
    add(prospect.convertedAt, 'won', prospect.audience === 'client' ? 'A fait une demande après prospection' : 'Devenu pro après prospection')
  }
  if (partner) {
    add(partner.createdAt, 'won', 'Inscription comme pro')
    add(partner.activatedAt, 'won', 'Compte pro activé')
  }
  for (const l of topups) add(l.at, 'money', `${l.kind === 'commission_paid' ? 'Commission payée' : 'Recharge'} : ${mail.euros(l.paidCents || 0, 'fr')}`, l.pack ? `Pack ${l.pack}` : l.manual ? 'Encaissée hors Stripe' : '')
  const COMMISSION = { due: 'à payer', paid: 'payée', waived: 'annulée' }
  for (const m of leads) {
    add(m.createdAt, 'lead', `Contact reçu : ${m.title || 'demande'}`, m.status === 'refunded' ? 'Recrédité' : m.paidWith === 'success' ? 'Au succès' : m.paidWith === 'free' ? 'Offert' : mail.euros(m.priceCents, 'fr'))
    if (m.deal) add(m.deal.acceptedAt, 'won', `Devis accepté : ${mail.euros(m.deal.amountCents, 'fr')} HTVA`, `${m.title || ''} — commission ${mail.euros(m.deal.commissionCents, 'fr')} ${COMMISSION[m.deal.commissionStatus] || ''}`)
  }
  for (const r of requests) {
    add(r.createdAt, 'request', `Demande : ${r.title}`, `${mail.sectorName(r.sector, 'fr')} — ${mail.regionName(r.region, 'fr')} — ${r.matchedCount || 0}/3 pros`)
    add(r.dealAt, 'won', 'A accepté le devis d’un professionnel', r.title)
  }
  for (const e of emails) add(e.sentAt || e.createdAt, 'email', e.subject, e.body, { id: String(e._id), status: e.status, category: e.category, by: e.by, to: e.to })
  for (const n of notes) add(n.at, n.kind, { note: 'Note', call: 'Appel', meeting: 'Rendez-vous', inbound: 'Message reçu' }[n.kind] || 'Note', n.text, { by: n.by })
  if (suppression) add(suppression.at, 'lost', 'Sur la liste d’opposition', suppression.reason)
  events.sort((a, b) => new Date(b.at) - new Date(a.at))

  return respond(200, {
    ok: true,
    contact: {
      email: address,
      company: firstOf(partner && partner.company, prospect && prospect.company, crmContact && crmContact.company, last && last.organisation),
      name: firstOf(partner && partner.contactName, crmContact && crmContact.name, last && last.name),
      phone: firstOf(partner && partner.phone, crmContact && crmContact.phone, last && last.phone),
      website: firstOf(partner && partner.website, prospect && prospect.website, crmContact && crmContact.website),
      city: firstOf(partner && partner.city, prospect && prospect.city, crmContact && crmContact.city),
      kind: partner ? 'pro' : prospect ? (prospect.audience === 'client' ? 'client' : 'pro') : crmContact ? crmContact.kind || 'other' : 'requester',
      stage: stageOf(rel, paidCents),
      sectors: partner ? partner.sectors : prospect ? [prospect.sector] : last ? [last.sector] : crmContact && crmContact.sector ? [crmContact.sector] : [],
      regions: partner ? partner.regions : prospect ? [prospect.region] : last ? [last.region] : crmContact && crmContact.region ? [crmContact.region] : [],
      country: firstOf(partner && partner.country, prospect && prospect.country, last && last.country, crmContact && crmContact.country) || DEFAULT_COUNTRY,
      suppressed: Boolean(suppression),
      /** The address is on the organisation's own domain (an opt-out can then cover the whole domain). */
      ownDomain: rel.ownDomain,
      /** '' when a one-to-one e-mail is allowed, otherwise why not. */
      emailBlocked: blocked,
      manual: Boolean(crmContact) && !partner && !prospect,
      /** Other addresses of the same company, merged into this record. */
      aliases,
    },
    prospect: prospect && { id: String(prospect._id), email: prospect.email, status: prospect.status, step: prospect.step, audience: prospect.audience || 'pro', segment: prospect.segment || '', source: prospect.source, lastSentAt: prospect.lastSentAt, nextSendAt: prospect.nextSendAt },
    partner: partner && {
      id: String(partner._id),
      email: partner.email,
      status: partner.status,
      paused: Boolean(partner.paused),
      vat: partner.vat,
      balanceCents: partner.balanceCents || 0,
      freeLeads: partner.freeLeads || 0,
      leadsReceived: partner.leadsReceived || 0,
      commissionDueCents: partner.commissionDueCents || 0,
      paidCents,
      createdAt: partner.createdAt,
    },
    requests: requests.map((r) => ({ id: String(r._id), title: r.title, sector: r.sector, region: r.region, status: r.status, matchedCount: r.matchedCount || 0, createdAt: r.createdAt })),
    tasks: tasks.map(taskShape),
    timeline: events.slice(0, 200),
  })
}

/** Makes sure an address that reached us exists as a CRM contact (never overwrites what is known). */
async function ensureContact(db, address, fields, by) {
  const now = new Date()
  await db.collection('crm_contacts').updateOne(
    { email: address },
    { $setOnInsert: { email: address, kind: 'other', stage: 'new', source: 'manual', country: DEFAULT_COUNTRY, ...fields, by, createdAt: now, updatedAt: now } },
    { upsert: true },
  )
}

/** Somebody answered (e-mail, phone, contact form): the automatic sequence stops for the organisation. */
async function stopSequence(db, address) {
  const domain = companyDomain(address)
  const who = domain ? { $or: [{ email: address }, { domain }] } : { email: address }
  await db.collection('prospects').updateMany({ ...who, status: { $in: ['queued', 'contacted', 'done'] } }, { $set: { status: 'replied', nextSendAt: null, repliedAt: new Date() } })
}

/**
 * POST /admin/crm/contacts { email, name?, company?, phone?, website?, city?, kind?, stage?, sector?, region? }
 * Adds or edits a contact that lives only in the CRM (met in person, referral…).
 */
async function saveContact(db, input, actor) {
  const address = email(input.email)
  const set = { updatedAt: new Date() }
  for (const [field, max] of [['name', 120], ['company', 160], ['phone', 25], ['website', 200], ['city', 80]]) {
    if (typeof input[field] === 'string') set[field] = clip(input[field], max)
  }
  if (input.kind !== undefined) set.kind = oneOf(input.kind, ['pro', 'client', 'other'])
  if (input.stage !== undefined) set.stage = oneOf(input.stage, MANUAL_STAGES)
  if (input.sector) set.sector = oneOf(input.sector, Object.keys(SECTORS))
  if (input.region) {
    set.region = oneOf(input.region, Object.keys(REGIONS))
    set.country = REGIONS[set.region].country
  }
  const defaults = { email: address, kind: 'other', stage: 'new', country: DEFAULT_COUNTRY, source: clip(input.source, 40) || 'manual', by: actor.by, createdAt: set.updatedAt }
  for (const key of Object.keys(set)) delete defaults[key]
  await db.collection('crm_contacts').updateOne({ email: address }, { $set: set, $setOnInsert: defaults }, { upsert: true })
  return respond(200, { ok: true })
}

/**
 * POST /admin/crm/merge { from, into } — two addresses of the same company (« Pro Fenêtres » and
 * « Profenêtres »): `from` disappears from the lists and its notes and tasks move to `into`, whose record shows
 * the e-mails of both. Prospection is untouched: each address keeps its own sequence and opt-out.
 */
async function merge(db, input, actor) {
  const from = email(input.from)
  const into = email(input.into)
  if (from === into) throw new ClientError(400, 'same_contact')
  const target = await db.collection('crm_contacts').findOne({ email: into })
  if (target && target.mergedInto) throw new ClientError(400, 'target_merged')
  const [rel, source] = await Promise.all([relations(db, into), db.collection('crm_contacts').findOne({ email: from })])
  if (!rel.prospect && !rel.partner && !rel.requests.length && !target) throw new ClientError(404, 'not_found')
  const now = new Date()
  // What the merged record knew (a name, a phone) completes the other one, never overwrites it.
  const fill = {}
  for (const field of ['name', 'phone', 'website', 'city', 'company']) if (source && source[field] && !(target && target[field])) fill[field] = source[field]
  await db.collection('crm_contacts').updateOne(
    { email: into },
    { $set: { ...fill, updatedAt: now }, $addToSet: { aliases: { $each: [from, ...((source && source.aliases) || [])] } }, $setOnInsert: { email: into, kind: 'other', stage: 'new', country: DEFAULT_COUNTRY, source: 'merge', by: actor.by, createdAt: now } },
    { upsert: true },
  )
  await db.collection('crm_contacts').updateOne({ email: from }, { $set: { mergedInto: into, aliases: [], updatedAt: now }, $setOnInsert: { email: from, kind: 'other', stage: 'new', country: DEFAULT_COUNTRY, source: 'merge', by: actor.by, createdAt: now } }, { upsert: true })
  // Records merged into `from` follow it.
  await db.collection('crm_contacts').updateMany({ mergedInto: from }, { $set: { mergedInto: into } })
  await db.collection('crm_notes').updateMany({ email: from }, { $set: { email: into } })
  await db.collection('crm_tasks').updateMany({ email: from }, { $set: { email: into } })
  await db.collection('crm_notes').insertOne({ email: into, kind: 'note', text: `Fusionné : ${from} est la même entreprise.`, by: actor.by, at: now })
  return respond(200, { ok: true, into })
}

/**
 * POST /admin/crm/notes { email, kind: note|call|meeting|inbound, text, name?, company? }
 * `inbound` = the contact wrote or called: it stops the prospection sequence.
 */
async function addNote(db, input, actor) {
  const address = email(input.email)
  const kind = NOTE_KINDS.includes(input.kind) ? input.kind : 'note'
  const text = str(input.text, 4000, { required: true })
  await db.collection('crm_notes').insertOne({ email: address, kind, text, by: actor.by, at: new Date() })
  if (kind === 'inbound') {
    await stopSequence(db, address)
    const rel = await relations(db, address)
    if (!rel.prospect && !rel.partner && !rel.requests.length) {
      await ensureContact(db, address, { name: clip(input.name, 120), company: clip(input.company, 160), stage: 'replied', source: 'inbound' }, actor.by)
    }
  }
  return respond(200, { ok: true })
}

// ── Tasks ───────────────────────────────────────────────────────────────────

function taskShape(t) {
  return { id: String(t._id), email: t.email || '', label: t.label || '', title: t.title, dueAt: t.dueAt, doneAt: t.doneAt, by: t.by, createdAt: t.createdAt }
}

/** GET /admin/crm/tasks?status=open|done */
async function listTasks(db, input) {
  const done = input.status === 'done'
  const tasks = await db
    .collection('crm_tasks')
    .find({ doneAt: done ? { $ne: null } : null })
    .sort(done ? { doneAt: -1 } : { dueAt: 1, createdAt: 1 })
    .limit(200)
    .toArray()
  return respond(200, { ok: true, tasks: tasks.map(taskShape) })
}

/** POST /admin/crm/tasks { title, email?, label?, dueAt? } */
async function addTask(db, input, actor) {
  const title = str(input.title, 200, { required: true })
  const due = input.dueAt ? new Date(input.dueAt) : new Date()
  if (Number.isNaN(due.getTime())) throw new ClientError(400, 'invalid_date')
  const address = input.email ? email(input.email) : ''
  const { insertedId } = await db.collection('crm_tasks').insertOne({ email: address, label: clip(input.label, 160), title, dueAt: due, doneAt: null, by: actor.by, createdAt: new Date() })
  return respond(200, { ok: true, id: String(insertedId) })
}

/** POST /admin/crm/tasks/done { id, done? } */
async function completeTask(db, input) {
  if (typeof input.id !== 'string' || !ObjectId.isValid(input.id)) throw new ClientError(400, 'invalid_id')
  await db.collection('crm_tasks').updateOne({ _id: new ObjectId(input.id) }, { $set: { doneAt: input.done === false ? null : new Date() } })
  return respond(200, { ok: true })
}

// ── E-mails written in the CRM ──────────────────────────────────────────────

async function getSettings(db) {
  const doc = await db.collection('settings').findOne({ _id: 'crm' })
  return {
    agentReplies: doc && doc.agentReplies === 'auto' ? 'auto' : 'draft',
    mailCopyTo: doc && typeof doc.mailCopyTo === 'string' ? doc.mailCopyTo : '',
    clientFeeCents: doc && Number.isInteger(doc.clientFeeCents) ? doc.clientFeeCents : 0,
    clientFeeShare: doc && Number.isInteger(doc.clientFeeShare) ? doc.clientFeeShare : 100,
  }
}

/**
 * Why an agent's e-mail waits for Youssef instead of leaving ('' = it may go).
 * An agent only ever answers someone who wrote to us, once a day at most, and
 * only when the admin has switched replies to automatic.
 */
async function agentHold(db, to) {
  if ((await getSettings(db)).agentReplies !== 'auto') return 'approval_required'
  const month = new Date(Date.now() - 30 * 24 * 3600 * 1000)
  if (!(await db.collection('crm_notes').findOne({ email: to, kind: 'inbound', at: { $gte: month } }))) return 'no_inbound_message'
  // An invitation to confirm a prepared account (partners.invite) counts as a reply.
  const fromAgents = { category: { $in: ['personal', 'pro-invite'] }, by: { $ne: 'admin' }, status: { $in: SENT } }
  const day = new Date(Date.now() - 24 * 3600 * 1000)
  if (await db.collection('emails').findOne({ ...fromAgents, to, createdAt: { $gte: day } })) return 'one_reply_per_day'
  const cap = Number(process.env.AGENT_REPLY_DAILY_CAP || 15)
  if ((await db.collection('emails').countDocuments({ ...fromAgents, createdAt: { $gte: startOfToday() } })) >= cap) return 'daily_cap'
  return ''
}

/** Sends a draft exactly once (two clicks, or an agent and a human at the same time, can't double-send). */
async function deliver(db, draft, rel) {
  const claimed = await db.collection('emails').findOneAndUpdate({ _id: draft._id, status: { $in: ['draft', 'failed'] } }, { $set: { status: 'sending' } })
  if (!claimed) throw new ClientError(400, 'not_a_draft')
  const unsub = rel.prospect && rel.prospect.unsubToken ? { token: rel.prospect.unsubToken, locale: rel.prospect.locale, region: rel.prospect.region } : null
  try {
    await mail.personal({ to: draft.to, subject: draft.subject, body: draft.body, unsub, by: draft.by, logId: draft._id })
  } catch (err) {
    console.error('personal e-mail failed', err && err.message)
    throw new ClientError(502, 'mail_failed')
  }
}

/**
 * POST /admin/crm/emails { to, subject, body, send? } — a one-to-one e-mail from
 * Youssef's account. The admin sends right away with `send: true`. An agent's
 * e-mail is a draft to approve unless replies are set to automatic and the
 * guardrails of agentHold pass; the answer says which (`status`, `held`).
 */
async function composeEmail(db, input, actor) {
  const to = email(input.to)
  const subject = str(input.subject, 150, { required: true })
  const body = str(input.body, 8000, { required: true })
  const rel = await relations(db, to)
  const blocked = emailRule(rel)
  if (blocked) throw new ClientError(400, blocked)

  let sendNow = input.send === true
  let held = ''
  if (sendNow && actor.by !== 'admin') {
    held = await agentHold(db, to)
    if (held) sendNow = false
  }
  const draft = { to, from: process.env.PROSPECT_FROM || process.env.SENDGRID_FROM || '', subject, category: 'personal', body, by: actor.by, status: 'draft', held, createdAt: new Date() }
  const { insertedId } = await db.collection('emails').insertOne(draft)
  draft._id = insertedId
  if (sendNow) await deliver(db, draft, rel)
  return respond(200, { ok: true, id: String(insertedId), status: sendNow ? 'sent' : 'draft', held })
}

/** POST /admin/crm/emails/send { id, subject?, body? } — admin only: approve (and optionally edit) a draft. */
async function sendDraft(db, input) {
  if (typeof input.id !== 'string' || !ObjectId.isValid(input.id)) throw new ClientError(400, 'invalid_id')
  const emails = db.collection('emails')
  const _id = new ObjectId(input.id)
  const edit = {}
  if (typeof input.subject === 'string') edit.subject = str(input.subject, 150, { required: true })
  if (typeof input.body === 'string') edit.body = str(input.body, 8000, { required: true })
  if (Object.keys(edit).length) await emails.updateOne({ _id, status: { $in: ['draft', 'failed'] } }, { $set: edit })
  const draft = await emails.findOne({ _id, category: 'personal', status: { $in: ['draft', 'failed'] } })
  if (!draft) throw new ClientError(400, 'not_a_draft')
  const rel = await relations(db, draft.to)
  const blocked = emailRule(rel)
  if (blocked) throw new ClientError(400, blocked)
  await deliver(db, draft, rel)
  return respond(200, { ok: true })
}

/** POST /admin/crm/emails/discard { id } — admin only. */
async function discardDraft(db, input) {
  if (typeof input.id !== 'string' || !ObjectId.isValid(input.id)) throw new ClientError(400, 'invalid_id')
  const res = await db.collection('emails').deleteOne({ _id: new ObjectId(input.id), status: { $in: ['draft', 'failed'] }, category: 'personal' })
  if (!res.deletedCount) throw new ClientError(400, 'not_a_draft')
  return respond(200, { ok: true })
}

/** GET /admin/crm/emails?status=draft|sent|problem&q= — the journal of everything that left. */
async function listEmails(db, input) {
  const filter = {}
  if (input.status === 'draft') filter.status = 'draft'
  else if (input.status === 'sent') filter.status = { $in: SENT }
  else if (input.status === 'problem') filter.status = { $in: ['failed', 'bounced', 'spam'] }
  const q = clip(input.q, 80)
  if (q) {
    const re = { $regex: escapeRegex(q), $options: 'i' }
    filter.$or = [{ to: re }, { subject: re }]
  }
  const rows = await db.collection('emails').find(filter).sort({ createdAt: -1 }).limit(200).toArray()
  return respond(200, {
    ok: true,
    emails: rows.map((e) => ({ id: String(e._id), to: e.to, from: e.from, subject: e.subject, category: e.category, status: e.status, by: e.by, held: e.held || '', body: e.body || '', error: e.error || '', createdAt: e.createdAt, sentAt: e.sentAt || null, openedAt: e.openedAt || null })),
  })
}

// ── Settings, summary, report ───────────────────────────────────────────────

/** GET /admin/crm/settings — also tells the dashboard which account the mail leaves from. */
async function readSettings(db) {
  return respond(200, {
    ok: true,
    settings: await getSettings(db),
    sender: {
      service: process.env.SENDGRID_FROM || '',
      personal: process.env.PROSPECT_FROM || process.env.SENDGRID_FROM || '',
      name: process.env.PROSPECT_FROM_NAME || 'Youssef — YouSeed',
      owner: mail.ownerAddress() || '',
      // What may really leave today (the warm-up of a young sending domain), and the ceiling it grows towards.
      prospectDailyCap: await require('./prospects').dailyCap(db),
      prospectDailyCeiling: Number(process.env.PROSPECT_DAILY_CAP || 40),
      agentReplyDailyCap: Number(process.env.AGENT_REPLY_DAILY_CAP || 15),
    },
  })
}

/**
 * POST /admin/crm/settings { agentReplies?: draft|auto, mailCopyTo?: address or '', clientFeeCents?, clientFeeShare? } — admin only.
 * `mailCopyTo` receives a blind copy of the e-mails whose body the journal keeps
 * (prospection, replies, reminders) — never one that carries a login link.
 */
async function saveSettings(db, input) {
  const set = {}
  if (input.agentReplies !== undefined) set.agentReplies = oneOf(input.agentReplies, ['draft', 'auto'])
  if (input.mailCopyTo !== undefined) set.mailCopyTo = input.mailCopyTo === '' ? '' : email(input.mailCopyTo)
  // The clients' 1 € (requests.feeOf): 0 = off, at most 5 €; and the share of addresses asked to pay.
  if (input.clientFeeCents !== undefined) {
    if (!Number.isInteger(input.clientFeeCents) || input.clientFeeCents < 0 || input.clientFeeCents > 500) throw new ClientError(400, 'invalid_choice')
    set.clientFeeCents = input.clientFeeCents
  }
  if (input.clientFeeShare !== undefined) {
    if (!Number.isInteger(input.clientFeeShare) || input.clientFeeShare < 0 || input.clientFeeShare > 100) throw new ClientError(400, 'invalid_choice')
    set.clientFeeShare = input.clientFeeShare
  }
  if (!Object.keys(set).length) throw new ClientError(400, 'missing_fields')
  await db.collection('settings').updateOne({ _id: 'crm' }, { $set: { ...set, updatedAt: new Date() } }, { upsert: true })
  mail.forgetCopyAddress()
  return respond(200, { ok: true })
}

/** GET /admin/crm/summary — what needs a human today. */
async function summary(db) {
  const now = new Date()
  const [tasksOpen, tasksDue, drafts, replied, problems, sentToday] = await Promise.all([
    db.collection('crm_tasks').countDocuments({ doneAt: null }),
    db.collection('crm_tasks').countDocuments({ doneAt: null, dueAt: { $lte: now } }),
    db.collection('emails').countDocuments({ status: 'draft' }),
    db.collection('prospects').countDocuments({ status: 'replied' }),
    db.collection('emails').countDocuments({ status: { $in: ['failed', 'bounced', 'spam'] }, createdAt: { $gte: new Date(now.getTime() - 7 * 24 * 3600 * 1000) } }),
    db.collection('emails').countDocuments({ status: { $in: SENT }, createdAt: { $gte: startOfToday() } }),
  ])
  return respond(200, { ok: true, summary: { tasksOpen, tasksDue, drafts, replied, problems7d: problems, sentToday } })
}

/**
 * POST /admin/report { subject, body } — an agent's report, e-mailed to the
 * owner. The recipient is fixed server-side; five a day at most.
 */
async function report(db, input, actor) {
  const subject = str(input.subject, 120, { required: true })
  const body = str(input.body, 8000, { required: true })
  const today = await db.collection('emails').countDocuments({ category: 'internal', by: actor.by, createdAt: { $gte: startOfToday() } })
  if (today >= 5) throw new ClientError(429, 'rate_limited')
  await mail.ownerNotice({ subject, title: subject, blocks: body.split(/\n{2,}/), by: actor.by })
  return respond(200, { ok: true })
}

// ── Public contact form ─────────────────────────────────────────────────────

/**
 * POST /contact — the site's contact form. The message becomes a CRM contact,
 * an inbound note and a task, and Youssef gets it by e-mail with reply-to set
 * to the sender.
 */
async function contactForm(db, input, headers) {
  if (typeof input.website === 'string' && input.website.trim()) return respond(200, { ok: true }) // honeypot
  await throttle(db, `contact:${clientIp(headers)}`, 3)

  const address = email(input.email)
  // One line: the name ends up in an e-mail subject and a task title.
  const name = str(input.name, 120, { required: true }).replace(/\s+/g, ' ')
  const message = str(input.message, 4000, { required: true })
  if (message.length < 15) throw new ClientError(400, 'message_short')
  const phone = str(input.phone, 25)
  if (phone && !PHONE_RE.test(phone)) throw new ClientError(400, 'invalid_phone')
  const organisation = str(input.organisation, 160)
  const topic = Object.hasOwn(TOPICS, input.topic) ? input.topic : 'autre'
  mustConfirm(input.consent)

  const now = new Date()
  const by = 'site'
  const kind = topic === 'pro' ? 'pro' : topic === 'entreprise' ? 'client' : 'other'
  await ensureContact(db, address, { name, company: organisation, phone, kind, stage: 'replied', source: 'contact_form' }, by)
  await db.collection('crm_notes').insertOne({ email: address, kind: 'inbound', text: `[${TOPICS[topic]}] ${message}`, by, at: now })
  await stopSequence(db, address)
  await db.collection('crm_tasks').insertOne({ email: address, label: organisation || name, title: `Répondre à ${name} (formulaire de contact)`, dueAt: now, doneAt: null, by, createdAt: now })

  try {
    await mail.ownerNotice({
      subject: `Contact site : ${name}`,
      title: 'Nouveau message du site',
      blocks: [{ rows: [['Sujet', TOPICS[topic]], ['Nom', name], ['Organisation', organisation], ['E-mail', address], ['Téléphone', phone]] }, message, { button: ['Ouvrir le CRM', `${(process.env.SITE_URL || 'https://youseed.eu').replace(/\/$/, '')}/admin`] }],
      replyTo: address,
      by,
    })
  } catch (err) {
    // The message is safe in the CRM; the notification is a convenience.
    console.error('contact notice failed', err && err.message)
  }
  return respond(200, { ok: true })
}

module.exports = {
  contacts,
  board,
  contact,
  saveContact,
  merge,
  addNote,
  listTasks,
  addTask,
  completeTask,
  composeEmail,
  sendDraft,
  discardDraft,
  listEmails,
  readSettings,
  saveSettings,
  summary,
  report,
  contactForm,
  ensureContact,
  stopSequence,
  emailRule,
  agentHold,
  relations,
}
