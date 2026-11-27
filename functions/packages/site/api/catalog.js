// Canonical vocabulary — mirrors src/data/sectors.ts (DigitalOcean builds each
// function in isolation, so the front-end file cannot be imported here).

const SECTORS = {
  'pompe-a-chaleur': {
    leadPriceCents: 3500,
    services: ['pac-air-eau', 'pac-air-air', 'geothermie', 'solaire'],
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
    services: ['maison', 'entreprise', 'copropriete', 'public'],
    /** Optional qualifying questions: canonical keys only, labels live in src/data/sectors.ts. */
    questions: { nombre: ['1', '2-5', '6-20', 'gt20'], puissance: ['7kw', '11kw', '22kw', 'dc', 'inconnu'], emplacement: ['garage', 'allee', 'souterrain', 'exterieur'], raccordement: ['mono', 'tri230', 'tri400', 'inconnu'], statut: ['proprietaire', 'locataire', 'gestionnaire'] },
    name: { fr: 'Bornes de recharge', nl: 'Laadpalen', en: 'EV charging points' },
    trade: { fr: 'bornes de recharge', nl: 'laadpalen', en: 'EV charging points' },
    short: { fr: 'bornes de recharge', nl: 'laadpalen', en: 'EV charger' },
  },
  toiture: {
    leadPriceCents: 4000,
    services: ['renovation', 'reparation', 'isolation', 'toit-plat', 'zinguerie'],
    /** Optional qualifying questions: canonical keys only, labels live in src/data/sectors.ts. */
    questions: { forme: ['pente', 'plat', 'mixte'], surface: ['lt50', '50-100', '100-200', 'gt200', 'inconnu'], couverture: ['tuiles', 'ardoises', 'membrane', 'autre', 'inconnu'], isolation: ['oui', 'non', 'inconnu'], statut: ['proprietaire', 'locataire', 'gestionnaire'] },
    name: { fr: 'Toiture & isolation du toit', nl: 'Dakwerken & dakisolatie', en: 'Roofing & roof insulation' },
    trade: { fr: 'toiture', nl: 'dakwerken', en: 'roofing' },
    short: { fr: 'toiture', nl: 'dakwerken', en: 'Roofing' },
  },
  // Office services: recurring B2B supply. `clientPitch` replaces the
  // company-car paragraph of the client prospection e-mail (mail.js clientOutreach).
  'fruits-au-bureau': {
    leadPriceCents: 1500,
    services: ['panier-hebdo', 'ponctuel', 'bio-local', 'snacks-sains'],
    questions: { personnes: ['lt10', '10-25', '25-50', '50-100', 'gt100'], frequence: ['plusieurs-semaine', 'hebdo', 'quinzaine', 'ponctuel'], sites: ['1', '2-5', 'gt5'] },
    name: { fr: 'Fruits frais au bureau', nl: 'Vers fruit op kantoor', en: 'Fresh fruit at the office' },
    trade: { fr: 'fruits frais au bureau', nl: 'vers fruit op kantoor', en: 'fresh fruit delivery' },
    short: { fr: 'fruits au bureau', nl: 'fruit op kantoor', en: 'Office fruit' },
    clientPitch: {
      fr: 'Des fruits frais livrés chaque semaine à vos équipes ? YouSeed transmet votre demande à trois fournisseurs de la région de {region}, qui vous envoient leur offre sur une page privée : format des paniers, jour de livraison, prix. Votre téléphone et votre e-mail restent cachés jusqu’à ce que vous acceptiez une offre.',
      nl: 'Elke week vers fruit voor uw teams? YouSeed bezorgt uw aanvraag aan drie leveranciers uit de regio {region}, die u hun offerte sturen op een privépagina: formaat van de manden, leverdag, prijs. Uw telefoonnummer en e-mailadres blijven verborgen tot u een offerte aanvaardt.',
      en: 'Fresh fruit for your teams every week? YouSeed passes your request to three suppliers in the {region} region, who send you their offer on a private page: basket size, delivery day, price. Your phone and e-mail stay hidden until you accept an offer.',
    },
  },
  'boulangerie-du-matin': {
    leadPriceCents: 1200,
    services: ['petit-dejeuner-reunion', 'livraison-reguliere', 'horeca', 'evenement'],
    questions: { personnes: ['lt10', '10-25', '25-50', '50-100', 'gt100'], frequence: ['quotidien', 'hebdo', 'mensuel', 'ponctuel'], heure: ['avant-7h', '7h-9h', 'apres-9h'] },
    name: { fr: 'Boulangerie & petits-déjeuners livrés', nl: 'Bakker & ontbijtlevering', en: 'Bakery & breakfast delivery' },
    trade: { fr: 'boulangerie et petits-déjeuners livrés', nl: 'bakkerij en ontbijtlevering', en: 'bakery and breakfast delivery' },
    short: { fr: 'boulangerie du matin', nl: 'ochtendbakker', en: 'Morning bakery' },
    clientPitch: {
      fr: 'Viennoiseries pour vos réunions du matin, pain frais pour votre hôtel ou votre salle de séminaire ? YouSeed transmet votre demande à trois boulangers qui livrent dans la région de {region} ; ils vous envoient leur offre sur une page privée. Votre téléphone et votre e-mail restent cachés jusqu’à ce que vous acceptiez une offre.',
      nl: 'Koffiekoeken voor uw ochtendvergaderingen, vers brood voor uw hotel of seminariezaal? YouSeed bezorgt uw aanvraag aan drie bakkers die leveren in de regio {region}; ze sturen u hun offerte op een privépagina. Uw telefoonnummer en e-mailadres blijven verborgen tot u een offerte aanvaardt.',
      en: 'Pastries for your morning meetings, fresh bread for your hotel or seminar room? YouSeed passes your request to three bakers who deliver in the {region} region; they send you their offer on a private page. Your phone and e-mail stay hidden until you accept an offer.',
    },
  },
  'cafe-entreprise': {
    leadPriceCents: 2500,
    services: ['machine', 'full-service', 'distributeur', 'fontaine'],
    questions: { personnes: ['lt10', '10-25', '25-50', '50-100', 'gt100'], tasses: ['lt25', '25-100', '100-300', 'gt300'], formule: ['location', 'achat', 'tout-compris', 'inconnu'] },
    name: { fr: 'Café en entreprise', nl: 'Koffieservice voor bedrijven', en: 'Office coffee service' },
    trade: { fr: 'café en entreprise', nl: 'koffieservice voor bedrijven', en: 'workplace coffee' },
    short: { fr: 'café au bureau', nl: 'koffie op kantoor', en: 'Office coffee' },
    clientPitch: {
      fr: 'Location, achat ou formule tout compris : les offres de machines à café se comparent mal et engagent souvent pour plusieurs années. YouSeed transmet votre demande à trois fournisseurs de la région de {region}, qui vous envoient leur offre sur la même base, sur une page privée. Votre téléphone et votre e-mail restent cachés jusqu’à ce que vous acceptiez une offre.',
      nl: 'Huur, aankoop of all-in: offertes voor koffiemachines zijn moeilijk te vergelijken en binden u vaak voor meerdere jaren. YouSeed bezorgt uw aanvraag aan drie leveranciers uit de regio {region}, die u hun offerte op dezelfde basis sturen, op een privépagina. Uw telefoonnummer en e-mailadres blijven verborgen tot u een offerte aanvaardt.',
      en: 'Rent, buy or all-inclusive: coffee machine offers are hard to compare and often bind you for several years. YouSeed passes your request to three suppliers in the {region} region, who send you their offer on the same basis, on a private page. Your phone and e-mail stay hidden until you accept an offer.',
    },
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
