// Canonical vocabulary — mirrors src/data/sectors.ts (DigitalOcean builds each
// function in isolation, so the front-end file cannot be imported here).

const SECTORS = {
  'pompe-a-chaleur': {
    leadPriceCents: 3500,
    services: ['pac-air-eau', 'pac-air-air', 'geothermie', 'chauffe-eau', 'hybride', 'chaudiere', 'ventilation', 'entretien'],
    /** Optional qualifying questions: canonical keys only, labels live in src/data/sectors.ts. */
    questions: { batiment: ['maison-4f', 'maison-23f', 'appartement', 'pro'], surface: ['lt100', '100-150', '150-250', 'gt250'], chauffage: ['mazout', 'gaz', 'electrique', 'autre'], emetteurs: ['radiateurs', 'sol', 'mixte', 'inconnu'], statut: ['proprietaire', 'locataire', 'gestionnaire'] },
    name: { fr: 'Pompe à chaleur & rénovation énergétique', nl: 'Warmtepomp & energierenovatie', en: 'Heat pumps & energy retrofits' },
    /** Lower-case form used inside sentences of prospection e-mails. */
    trade: { fr: 'pompes à chaleur et rénovation énergétique', nl: 'warmtepompen en energierenovatie', en: 'heat pumps and energy retrofits' },
    /** Short form for e-mail subjects (keep subjects under ~40 characters). */
    short: { fr: 'pompe à chaleur', nl: 'warmtepomp', en: 'Heat pump' },
  },
  'bornes-de-recharge': {
    leadPriceCents: 2500,
    services: ['maison', 'entreprise', 'copropriete', 'public', 'charge-rapide', 'gestion-charge', 'depannage'],
    /** Optional qualifying questions: canonical keys only, labels live in src/data/sectors.ts. */
    questions: { nombre: ['1', '2-5', '6-20', 'gt20'], puissance: ['7kw', '11kw', '22kw', 'dc', 'inconnu'], emplacement: ['garage', 'allee', 'souterrain', 'exterieur'], raccordement: ['mono', 'tri230', 'tri400', 'inconnu'], statut: ['proprietaire', 'locataire', 'gestionnaire'] },
    name: { fr: 'Bornes de recharge', nl: 'Laadpalen', en: 'EV charging points' },
    trade: { fr: 'bornes de recharge', nl: 'laadpalen', en: 'EV charging points' },
    short: { fr: 'bornes de recharge', nl: 'laadpalen', en: 'EV charger' },
  },
  toiture: {
    leadPriceCents: 4000,
    services: ['renovation', 'reparation', 'isolation', 'toit-plat', 'zinguerie', 'charpente', 'fenetre-toit', 'demoussage', 'toiture-verte'],
    /** Optional qualifying questions: canonical keys only, labels live in src/data/sectors.ts. */
    questions: { forme: ['pente', 'plat', 'mixte'], surface: ['lt50', '50-100', '100-200', 'gt200', 'inconnu'], couverture: ['tuiles', 'ardoises', 'membrane', 'autre', 'inconnu'], isolation: ['oui', 'non', 'inconnu'], statut: ['proprietaire', 'locataire', 'gestionnaire'] },
    name: { fr: 'Toiture & isolation du toit', nl: 'Dakwerken & dakisolatie', en: 'Roofing & roof insulation' },
    trade: { fr: 'toiture', nl: 'dakwerken', en: 'roofing' },
    short: { fr: 'toiture', nl: 'dakwerken', en: 'Roofing' },
  },
  'panneaux-solaires': {
    leadPriceCents: 3000,
    services: ['panneaux', 'batterie', 'extension', 'entretien', 'toit-pro', 'carport', 'nettoyage'],
    questions: { batiment: ['maison', 'immeuble', 'pro'], toit: ['pente', 'plat', 'inconnu'], conso: ['lt3500', '3500-7000', 'gt7000', 'inconnu'], batterie: ['oui', 'non', 'inconnu'], statut: ['proprietaire', 'locataire', 'gestionnaire'] },
    name: { fr: 'Panneaux solaires & batteries', nl: 'Zonnepanelen & thuisbatterijen', en: 'Solar panels & batteries' },
    trade: { fr: 'panneaux solaires et batteries', nl: 'zonnepanelen en thuisbatterijen', en: 'solar panels and batteries' },
    short: { fr: 'panneaux solaires', nl: 'zonnepanelen', en: 'Solar panels' },
  },
  chassis: {
    leadPriceCents: 3000,
    services: ['fenetres', 'porte', 'baie', 'vitrage', 'volets', 'porte-garage', 'veranda', 'reparation'],
    questions: { nombre: ['1-3', '4-8', '9-15', 'gt15'], materiau: ['pvc', 'alu', 'bois', 'inconnu'], vitrage: ['double', 'triple', 'inconnu'], batiment: ['maison', 'appartement', 'pro'], statut: ['proprietaire', 'locataire', 'gestionnaire'] },
    name: { fr: 'Châssis, portes & fenêtres', nl: 'Ramen & deuren', en: 'Windows & doors' },
    trade: { fr: 'châssis, portes et fenêtres', nl: 'ramen en deuren', en: 'windows and doors' },
    short: { fr: 'châssis', nl: 'ramen en deuren', en: 'Windows' },
  },
  'isolation-facade': {
    leadPriceCents: 3500,
    services: ['murs-ext', 'murs-creux', 'sol', 'combles', 'facade', 'bardage', 'humidite', 'audit'],
    questions: { batiment: ['maison-4f', 'maison-23f', 'immeuble', 'pro'], surface: ['lt50', '50-100', '100-200', 'gt200', 'inconnu'], annee: ['avant-1945', '1945-1985', 'apres-1985', 'inconnu'], statut: ['proprietaire', 'locataire', 'gestionnaire'] },
    name: { fr: 'Isolation & façade', nl: 'Isolatie & gevel', en: 'Insulation & façades' },
    trade: { fr: 'isolation et façade', nl: 'isolatie en gevelwerken', en: 'insulation and façade works' },
    short: { fr: 'isolation et façade', nl: 'isolatie en gevel', en: 'Insulation' },
  },
  nettoyage: {
    leadPriceCents: 1500,
    services: ['bureaux', 'communs', 'vitres', 'apres-travaux', 'commerce', 'industriel', 'sols', 'desinfection'],
    questions: { frequence: ['ponctuel', 'hebdo', '2-3-semaine', 'quotidien'], surface: ['lt100', '100-300', '300-1000', 'gt1000'], horaire: ['journee', 'hors-heures', 'indifferent'] },
    name: { fr: 'Nettoyage de bureaux & d’immeubles', nl: 'Schoonmaak van kantoren & gebouwen', en: 'Office & building cleaning' },
    trade: { fr: 'nettoyage de bureaux et d’immeubles', nl: 'schoonmaak van kantoren en gebouwen', en: 'office and building cleaning' },
    short: { fr: 'nettoyage', nl: 'schoonmaak', en: 'Cleaning' },
  },
  jardin: {
    leadPriceCents: 1500,
    services: ['entretien', 'haies', 'amenagement', 'terrasse', 'abattage', 'pelouse', 'arrosage', 'deneigement'],
    questions: { lieu: ['maison', 'copropriete', 'entreprise', 'public'], surface: ['lt100', '100-500', '500-2000', 'gt2000'], frequence: ['ponctuel', 'saison', 'mensuel', 'contrat'] },
    name: { fr: 'Jardins & espaces verts', nl: 'Tuinen & groenonderhoud', en: 'Gardens & grounds' },
    trade: { fr: 'jardins et espaces verts', nl: 'tuinaanleg en groenonderhoud', en: 'gardening and grounds maintenance' },
    short: { fr: 'jardins et espaces verts', nl: 'tuin en groen', en: 'Gardening' },
  },
  traiteur: {
    leadPriceCents: 1000,
    services: ['petit-dejeuner', 'lunch', 'fruits', 'evenement', 'patisserie', 'repas-chauds', 'boissons'],
    questions: { personnes: ['lt10', '10-30', '30-100', 'gt100'], frequence: ['ponctuel', 'mensuel', 'hebdo', 'quotidien'], service: ['livraison', 'installation', 'sur-place'] },
    name: { fr: 'Traiteur & petits-déjeuners d’entreprise', nl: 'Catering & bedrijfsontbijt', en: 'Catering & office breakfasts' },
    trade: { fr: 'traiteur et petits-déjeuners d’entreprise', nl: 'catering en bedrijfsontbijt', en: 'catering and office breakfasts' },
    short: { fr: 'traiteur d’entreprise', nl: 'bedrijfscatering', en: 'Catering' },
  },
}

/**
 * Countries YouSeed is open in. Belgium first; opening another one means adding
 * an entry here, its regions below, and the same in src/data/sectors.ts — see
 * « Ouvrir un pays » in docs/strategie.md (the prospection rules differ per country).
 */
const COUNTRIES = {
  be: {
    name: { fr: 'Belgique', nl: 'België', en: 'Belgium' },
    /**
     * Company number as typed by a pro, spaces and dots removed, upper-cased.
     * Belgian enterprise number: 10 digits starting with 0 or 1 (the leading 0
     * is often dropped), the last two being 97 − (first eight mod 97).
     */
    validVat: (vat) => {
      const match = /^(?:BE)?(\d{9,10})$/.exec(vat)
      if (!match) return false
      const digits = match[1].padStart(10, '0')
      return /^[01]/.test(digits) && 97 - (Number(digits.slice(0, 8)) % 97) === Number(digits.slice(8))
    },
    normalizeVat: (vat) => `BE${vat.replace(/^BE/, '').padStart(10, '0')}`,
    postal: /^\d{4}$/,
  },
}
const DEFAULT_COUNTRY = 'be'

/**
 * `lang` = language used to write to businesses in that region.
 * Slugs are unique across countries (prefix them when a second country opens).
 */
const REGIONS = {
  bruxelles: { country: 'be', lang: 'fr', name: { fr: 'Bruxelles', nl: 'Brussel', en: 'Brussels' } },
  'brabant-wallon': { country: 'be', lang: 'fr', name: { fr: 'Brabant wallon', nl: 'Waals-Brabant', en: 'Walloon Brabant' } },
  hainaut: { country: 'be', lang: 'fr', name: { fr: 'Hainaut', nl: 'Henegouwen', en: 'Hainaut' } },
  liege: { country: 'be', lang: 'fr', name: { fr: 'Liège', nl: 'Luik', en: 'Liège' } },
  luxembourg: { country: 'be', lang: 'fr', name: { fr: 'Luxembourg', nl: 'Luxemburg', en: 'Luxembourg' } },
  namur: { country: 'be', lang: 'fr', name: { fr: 'Namur', nl: 'Namen', en: 'Namur' } },
  'vlaams-brabant': { country: 'be', lang: 'nl', name: { fr: 'Brabant flamand', nl: 'Vlaams-Brabant', en: 'Flemish Brabant' } },
  antwerpen: { country: 'be', lang: 'nl', name: { fr: 'Anvers', nl: 'Antwerpen', en: 'Antwerp' } },
  limburg: { country: 'be', lang: 'nl', name: { fr: 'Limbourg', nl: 'Limburg', en: 'Limburg' } },
  'oost-vlaanderen': { country: 'be', lang: 'nl', name: { fr: 'Flandre orientale', nl: 'Oost-Vlaanderen', en: 'East Flanders' } },
  'west-vlaanderen': { country: 'be', lang: 'nl', name: { fr: 'Flandre occidentale', nl: 'West-Vlaanderen', en: 'West Flanders' } },
}

function countryOf(region) {
  return (REGIONS[region] && REGIONS[region].country) || DEFAULT_COUNTRY
}

/** Demand-side prospection targets. */
const CLIENT_SEGMENTS = ['syndic', 'entreprise']

const REQUESTER_TYPES = ['particulier', 'entreprise', 'public', 'association']
const TIMINGS = ['urgent', 'month', 'quarter', 'later']

const PACKS = {
  graine: { payCents: 15000, creditCents: 15000 },
  pousse: { payCents: 40000, creditCents: 44000 },
  arbre: { payCents: 100000, creditCents: 120000 },
}

/**
 * Commission on a quote the client accepts through YouSeed, in basis points of
 * its amount excl. VAT (500 = 5 %). Keep in sync with src/data/sectors.ts.
 */
const COMMISSION_BP = 500
/** Days a pro has to pay a commission before new requests stop arriving. */
const COMMISSION_DUE_DAYS = 14

const WELCOME_LEADS = 2
const MAX_PROS_PER_REQUEST = 3
/** Requests older than this are no longer offered to newly joined pros. */
const REMATCH_WINDOW_DAYS = 10
/** A pro can get a contact refunded within this delay (wrong number, fake request…). */
const DISPUTE_WINDOW_DAYS = 7

module.exports = {
  SECTORS,
  COUNTRIES,
  DEFAULT_COUNTRY,
  countryOf,
  REGIONS,
  REQUESTER_TYPES,
  CLIENT_SEGMENTS,
  TIMINGS,
  PACKS,
  WELCOME_LEADS,
  COMMISSION_BP,
  COMMISSION_DUE_DAYS,
  MAX_PROS_PER_REQUEST,
  REMATCH_WINDOW_DAYS,
  DISPUTE_WINDOW_DAYS,
}
