// Canonical vocabulary — mirrors src/data/sectors.ts (DigitalOcean builds each
// function in isolation, so the front-end file cannot be imported here).

const SECTORS = {
  'pompe-a-chaleur': {
    leadPriceCents: 3500,
    services: ['pac-air-eau', 'pac-air-air', 'geothermie', 'solaire', 'isolation'],
    name: { fr: 'Pompe à chaleur & rénovation énergétique', nl: 'Warmtepomp & energierenovatie', en: 'Heat pumps & energy retrofits' },
    /** Lower-case form used inside sentences of prospection e-mails. */
    trade: { fr: 'pompes à chaleur et rénovation énergétique', nl: 'warmtepompen en energierenovatie', en: 'heat pumps and energy retrofits' },
  },
  'bornes-de-recharge': {
    leadPriceCents: 2500,
    services: ['maison', 'entreprise', 'copropriete', 'public'],
    name: { fr: 'Bornes de recharge', nl: 'Laadpalen', en: 'EV charging points' },
    trade: { fr: 'bornes de recharge', nl: 'laadpalen', en: 'EV charging points' },
  },
  cybersecurite: {
    leadPriceCents: 6000,
    services: ['audit-nis2', 'conformite', 'infra', 'formation', 'incident'],
    name: { fr: 'Cybersécurité & conformité NIS2', nl: 'Cyberbeveiliging & NIS2-conformiteit', en: 'Cybersecurity & NIS2 compliance' },
    trade: { fr: 'cybersécurité et conformité NIS2', nl: 'cyberbeveiliging en NIS2', en: 'cybersecurity and NIS2 compliance' },
  },
}

/** `lang` = language used to write to businesses in that province. */
const REGIONS = {
  bruxelles: { lang: 'fr', name: { fr: 'Bruxelles', nl: 'Brussel', en: 'Brussels' } },
  'brabant-wallon': { lang: 'fr', name: { fr: 'Brabant wallon', nl: 'Waals-Brabant', en: 'Walloon Brabant' } },
  hainaut: { lang: 'fr', name: { fr: 'Hainaut', nl: 'Henegouwen', en: 'Hainaut' } },
  liege: { lang: 'fr', name: { fr: 'Liège', nl: 'Luik', en: 'Liège' } },
  luxembourg: { lang: 'fr', name: { fr: 'Luxembourg', nl: 'Luxemburg', en: 'Luxembourg' } },
  namur: { lang: 'fr', name: { fr: 'Namur', nl: 'Namen', en: 'Namur' } },
  'vlaams-brabant': { lang: 'nl', name: { fr: 'Brabant flamand', nl: 'Vlaams-Brabant', en: 'Flemish Brabant' } },
  antwerpen: { lang: 'nl', name: { fr: 'Anvers', nl: 'Antwerpen', en: 'Antwerp' } },
  limburg: { lang: 'nl', name: { fr: 'Limbourg', nl: 'Limburg', en: 'Limburg' } },
  'oost-vlaanderen': { lang: 'nl', name: { fr: 'Flandre orientale', nl: 'Oost-Vlaanderen', en: 'East Flanders' } },
  'west-vlaanderen': { lang: 'nl', name: { fr: 'Flandre occidentale', nl: 'West-Vlaanderen', en: 'West Flanders' } },
}

const REQUESTER_TYPES = ['particulier', 'entreprise', 'public', 'association']
const TIMINGS = ['urgent', 'month', 'quarter', 'later']

const PACKS = {
  graine: { payCents: 15000, creditCents: 15000 },
  pousse: { payCents: 40000, creditCents: 44000 },
  arbre: { payCents: 100000, creditCents: 120000 },
}

const WELCOME_LEADS = 2
const MAX_PROS_PER_REQUEST = 3
/** Requests older than this are no longer offered to newly joined pros. */
const REMATCH_WINDOW_DAYS = 10
/** A pro can get a contact refunded within this delay (wrong number, fake request…). */
const DISPUTE_WINDOW_DAYS = 7

module.exports = {
  SECTORS,
  REGIONS,
  REQUESTER_TYPES,
  TIMINGS,
  PACKS,
  WELCOME_LEADS,
  MAX_PROS_PER_REQUEST,
  REMATCH_WINDOW_DAYS,
  DISPUTE_WINDOW_DAYS,
}
