// Canonical vocabulary — mirrors src/data/sectors.ts (DigitalOcean builds each
// function in isolation, so the front-end file cannot be imported here).

const SECTORS = {
  'pompe-a-chaleur': {
    universe: 'maison',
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
    universe: 'maison',
    leadPriceCents: 2500,
    services: ['maison', 'entreprise', 'copropriete', 'public', 'charge-rapide', 'gestion-charge', 'depannage'],
    /** Optional qualifying questions: canonical keys only, labels live in src/data/sectors.ts. */
    questions: { nombre: ['1', '2-5', '6-20', 'gt20'], puissance: ['7kw', '11kw', '22kw', 'dc', 'inconnu'], emplacement: ['garage', 'allee', 'souterrain', 'exterieur'], raccordement: ['mono', 'tri230', 'tri400', 'inconnu'], statut: ['proprietaire', 'locataire', 'gestionnaire'] },
    name: { fr: 'Bornes de recharge', nl: 'Laadpalen', en: 'EV charging points' },
    trade: { fr: 'bornes de recharge', nl: 'laadpalen', en: 'EV charging points' },
    short: { fr: 'bornes de recharge', nl: 'laadpalen', en: 'EV charger' },
  },
  toiture: {
    universe: 'maison',
    leadPriceCents: 4000,
    services: ['renovation', 'reparation', 'isolation', 'toit-plat', 'zinguerie', 'charpente', 'fenetre-toit', 'demoussage', 'toiture-verte'],
    /** Optional qualifying questions: canonical keys only, labels live in src/data/sectors.ts. */
    questions: { forme: ['pente', 'plat', 'mixte'], surface: ['lt50', '50-100', '100-200', 'gt200', 'inconnu'], couverture: ['tuiles', 'ardoises', 'membrane', 'autre', 'inconnu'], isolation: ['oui', 'non', 'inconnu'], statut: ['proprietaire', 'locataire', 'gestionnaire'] },
    name: { fr: 'Toiture & isolation du toit', nl: 'Dakwerken & dakisolatie', en: 'Roofing & roof insulation' },
    trade: { fr: 'toiture', nl: 'dakwerken', en: 'roofing' },
    short: { fr: 'toiture', nl: 'dakwerken', en: 'Roofing' },
  },
  'panneaux-solaires': {
    universe: 'maison',
    leadPriceCents: 3000,
    services: ['panneaux', 'batterie', 'extension', 'entretien', 'toit-pro', 'carport', 'nettoyage'],
    questions: { batiment: ['maison', 'immeuble', 'pro'], toit: ['pente', 'plat', 'inconnu'], conso: ['lt3500', '3500-7000', 'gt7000', 'inconnu'], batterie: ['oui', 'non', 'inconnu'], statut: ['proprietaire', 'locataire', 'gestionnaire'] },
    name: { fr: 'Panneaux solaires & batteries', nl: 'Zonnepanelen & thuisbatterijen', en: 'Solar panels & batteries' },
    trade: { fr: 'panneaux solaires et batteries', nl: 'zonnepanelen en thuisbatterijen', en: 'solar panels and batteries' },
    short: { fr: 'panneaux solaires', nl: 'zonnepanelen', en: 'Solar panels' },
  },
  chassis: {
    universe: 'maison',
    leadPriceCents: 3000,
    services: ['fenetres', 'porte', 'baie', 'vitrage', 'volets', 'porte-garage', 'veranda', 'reparation'],
    questions: { nombre: ['1-3', '4-8', '9-15', 'gt15'], materiau: ['pvc', 'alu', 'bois', 'inconnu'], vitrage: ['double', 'triple', 'inconnu'], batiment: ['maison', 'appartement', 'pro'], statut: ['proprietaire', 'locataire', 'gestionnaire'] },
    name: { fr: 'Châssis, portes & fenêtres', nl: 'Ramen & deuren', en: 'Windows & doors' },
    trade: { fr: 'châssis, portes et fenêtres', nl: 'ramen en deuren', en: 'windows and doors' },
    short: { fr: 'châssis', nl: 'ramen en deuren', en: 'Windows' },
  },
  'isolation-facade': {
    universe: 'maison',
    leadPriceCents: 3500,
    services: ['murs-ext', 'murs-creux', 'sol', 'combles', 'facade', 'bardage', 'humidite', 'audit'],
    questions: { batiment: ['maison-4f', 'maison-23f', 'immeuble', 'pro'], surface: ['lt50', '50-100', '100-200', 'gt200', 'inconnu'], annee: ['avant-1945', '1945-1985', 'apres-1985', 'inconnu'], statut: ['proprietaire', 'locataire', 'gestionnaire'] },
    name: { fr: 'Isolation & façade', nl: 'Isolatie & gevel', en: 'Insulation & façades' },
    trade: { fr: 'isolation et façade', nl: 'isolatie en gevelwerken', en: 'insulation and façade works' },
    short: { fr: 'isolation et façade', nl: 'isolatie en gevel', en: 'Insulation' },
  },
  nettoyage: {
    universe: 'entreprises',
    leadPriceCents: 1500,
    services: ['bureaux', 'communs', 'vitres', 'apres-travaux', 'commerce', 'industriel', 'sols', 'desinfection'],
    questions: { frequence: ['ponctuel', 'hebdo', '2-3-semaine', 'quotidien'], surface: ['lt100', '100-300', '300-1000', 'gt1000'], horaire: ['journee', 'hors-heures', 'indifferent'] },
    name: { fr: 'Nettoyage de bureaux & d’immeubles', nl: 'Schoonmaak van kantoren & gebouwen', en: 'Office & building cleaning' },
    trade: { fr: 'nettoyage de bureaux et d’immeubles', nl: 'schoonmaak van kantoren en gebouwen', en: 'office and building cleaning' },
    short: { fr: 'nettoyage', nl: 'schoonmaak', en: 'Cleaning' },
  },
  jardin: {
    universe: 'quotidien',
    leadPriceCents: 1500,
    services: ['entretien', 'haies', 'amenagement', 'terrasse', 'abattage', 'pelouse', 'arrosage', 'deneigement', 'sapin'],
    /**
     * A service with its own contact price (cents, Belgian base, same country steps). « sapin »: the Christmas tree
     * (delivered, set up, planted in the garden or in a pot, taken back after the holidays), a small job: 5 €.
     * Same value in src/data/sectors.ts.
     */
    servicePriceCents: { sapin: 500 },
    questions: { lieu: ['maison', 'copropriete', 'entreprise', 'public'], surface: ['lt100', '100-500', '500-2000', 'gt2000'], frequence: ['ponctuel', 'saison', 'mensuel', 'contrat'] },
    name: { fr: 'Jardins & espaces verts', nl: 'Tuinen & groenonderhoud', en: 'Gardens & grounds' },
    trade: { fr: 'jardins et espaces verts', nl: 'tuinaanleg en groenonderhoud', en: 'gardening and grounds maintenance' },
    short: { fr: 'jardins et espaces verts', nl: 'tuin en groen', en: 'Gardening' },
  },
  traiteur: {
    universe: 'entreprises',
    leadPriceCents: 1000,
    services: ['petit-dejeuner', 'lunch', 'fruits', 'evenement', 'patisserie', 'repas-chauds', 'boissons'],
    questions: { personnes: ['lt10', '10-30', '30-100', 'gt100'], frequence: ['ponctuel', 'mensuel', 'hebdo', 'quotidien'], service: ['livraison', 'installation', 'sur-place'] },
    name: { fr: 'Traiteur & petits-déjeuners d’entreprise', nl: 'Catering & bedrijfsontbijt', en: 'Catering & office breakfasts' },
    trade: { fr: 'traiteur et petits-déjeuners d’entreprise', nl: 'catering en bedrijfsontbijt', en: 'catering and office breakfasts' },
    short: { fr: 'traiteur d’entreprise', nl: 'bedrijfscatering', en: 'Catering' },
  },
  'developpement-web': {
    universe: 'entreprises',
    leadPriceCents: 2500,
    /**
     * Done at a distance: the client's region does not matter. A request goes
     * to pros of the client's country; if there is none at all, to pros
     * anywhere in Europe (matching.js).
     */
    remote: true,
    services: ['site-vitrine', 'e-commerce', 'application', 'refonte', 'maintenance', 'seo', 'app-mobile'],
    questions: { taille: ['petit', 'moyen', 'grand'], contenu: ['prets', 'mixte', 'a-faire'], existant: ['aucun', 'a-refaire', 'a-ameliorer'] },
    name: { fr: 'Sites web & développement', nl: 'Websites & webontwikkeling', en: 'Websites & web development' },
    trade: { fr: 'création de sites web et développement', nl: 'websites en webontwikkeling', en: 'websites and web development' },
    short: { fr: 'sites web', nl: 'websites', en: 'Websites' },
  },
  serrurerie: {
    leadPriceCents: 1500,
    /** The « Le quotidien » universe: repairs and moves. */
    universe: 'quotidien',
    /** An everyday repair: 2 hours in the pros' list instead of 24 (matching.listHours). */
    quick: true,
    services: ['ouverture', 'cylindre', 'multipoint', 'porte-blindee', 'apres-effraction'],
    questions: { porte: ['entree', 'appartement', 'garage', 'commerce'], situation: ['dehors', 'cle', 'effraction', 'projet'] },
    name: { fr: 'Serrurerie & ouverture de porte', nl: 'Slotenmaker & deuropening', en: 'Locksmith & door opening' },
    trade: { fr: 'serrurerie', nl: 'slotenmakerij', en: 'locksmith work' },
    short: { fr: 'serrurerie', nl: 'slotenmaker', en: 'Locksmith' },
  },
  plomberie: {
    leadPriceCents: 1500,
    /** The « Le quotidien » universe: repairs and moves. */
    universe: 'quotidien',
    /** An everyday repair: 2 hours in the pros' list instead of 24 (matching.listHours). */
    quick: true,
    services: ['fuite', 'debouchage', 'chauffe-eau', 'sanitaire', 'salle-de-bain', 'canalisation'],
    questions: { lieu: ['maison', 'appartement', 'commerce'], probleme: ['fuite', 'bouche', 'eau-chaude', 'installation'] },
    name: { fr: 'Plomberie & débouchage', nl: 'Loodgieter & ontstopping', en: 'Plumbing & drain unblocking' },
    trade: { fr: 'plomberie et débouchage', nl: 'loodgieterswerk en ontstopping', en: 'plumbing and drain unblocking' },
    short: { fr: 'plomberie', nl: 'loodgieter', en: 'Plumbing' },
  },
  electricite: {
    leadPriceCents: 1500,
    /** The « Le quotidien » universe: repairs and moves. */
    universe: 'quotidien',
    /** An everyday repair: 2 hours in the pros' list instead of 24 (matching.listHours). */
    quick: true,
    services: ['panne', 'tableau', 'prises', 'conformite', 'renovation', 'domotique', 'illuminations'],
    /** Christmas lights put up and taken down (house, shop front): 10 €. Same value in src/data/sectors.ts. */
    servicePriceCents: { illuminations: 1000 },
    questions: { besoin: ['panne', 'ajout', 'conformite', 'renovation'], batiment: ['maison', 'appartement', 'pro'] },
    name: { fr: 'Électricité & dépannage', nl: 'Elektriciteit & herstellingen', en: 'Electrical work & repairs' },
    trade: { fr: 'électricité et dépannage électrique', nl: 'elektriciteitswerken en herstellingen', en: 'electrical work and repairs' },
    short: { fr: 'électricité', nl: 'elektricien', en: 'Electrician' },
  },
  chauffagiste: {
    leadPriceCents: 1500,
    /** The « Le quotidien » universe: repairs and moves. */
    universe: 'quotidien',
    /** An everyday repair: 2 hours in the pros' list instead of 24 (matching.listHours). */
    quick: true,
    services: ['panne', 'entretien', 'remplacement', 'radiateurs', 'conversion'],
    questions: { energie: ['gaz', 'mazout', 'autre'], besoin: ['panne', 'entretien', 'remplacement'] },
    name: { fr: 'Chauffagiste : panne & entretien de chaudière', nl: 'Verwarmingstechnicus: panne & onderhoud van de ketel', en: 'Heating engineer: boiler repair & servicing' },
    trade: { fr: 'chauffage, dépannage et entretien de chaudières', nl: 'verwarming, herstelling en onderhoud van ketels', en: 'heating, boiler repair and servicing' },
    short: { fr: 'chauffagiste', nl: 'verwarming', en: 'Heating' },
  },
  demenagement: {
    leadPriceCents: 2000,
    /** The « Le quotidien » universe: repairs and moves. */
    universe: 'quotidien',
    services: ['complet', 'transport', 'monte-meubles', 'emballage', 'garde-meubles', 'bureaux'],
    questions: { volume: ['studio', '2-3-ch', 'maison', 'bureaux'], distance: ['ville', 'region', 'pays', 'etranger'] },
    name: { fr: 'Déménagement', nl: 'Verhuizen', en: 'Moving' },
    trade: { fr: 'déménagement', nl: 'verhuizingen', en: 'removals' },
    short: { fr: 'déménagement', nl: 'verhuizen', en: 'Moving' },
  },
}

/**
 * Countries YouSeed is open in: the 27 of the European Union. Belgium came
 * first and is the only one with its provinces named in three languages; the
 * others carry their regions under their local name. Keep in sync with
 * src/data/sectors.ts — see « Ouvrir un pays » in docs/strategie.md.
 *
 * Company number as typed by a pro, spaces and dots removed, upper-cased.
 * Outside Belgium only the format of the VAT number is checked (VIES layout).
 */
const eu = (name, prefix, vat, postal) => ({
  name,
  validVat: (value) => new RegExp(`^(?:${prefix})?(?:${vat})$`).test(value),
  normalizeVat: (value) => `${prefix}${value.replace(new RegExp(`^${prefix}`), '')}`,
  postal: new RegExp(`^(?:${postal})$`, 'i'),
})

/** A country outside the EU: its own company number (EIN, ABN, UID…), not in VIES. */
const outside = (name, vat, normalizeVat, postal) => ({ name, vies: false, validVat: (value) => vat.test(value), normalizeVat, postal })

const COUNTRIES = {
  be: {
    name: { fr: 'Belgique', nl: 'België', en: 'Belgium' },
    /**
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
  fr: eu({ fr: 'France', nl: 'Frankrijk', en: 'France' }, 'FR', '[A-HJ-NP-Z0-9]{2}\\d{9}', '\\d{5}'),
  nl: eu({ fr: 'Pays-Bas', nl: 'Nederland', en: 'Netherlands' }, 'NL', '\\d{9}B\\d{2}', '\\d{4}\\s?[A-Z]{2}'),
  lu: eu({ fr: 'Luxembourg', nl: 'Luxemburg', en: 'Luxembourg' }, 'LU', '\\d{8}', '\\d{4}'),
  de: eu({ fr: 'Allemagne', nl: 'Duitsland', en: 'Germany' }, 'DE', '\\d{9}', '\\d{5}'),
  at: eu({ fr: 'Autriche', nl: 'Oostenrijk', en: 'Austria' }, 'AT', 'U\\d{8}', '\\d{4}'),
  it: eu({ fr: 'Italie', nl: 'Italië', en: 'Italy' }, 'IT', '\\d{11}', '\\d{5}'),
  es: eu({ fr: 'Espagne', nl: 'Spanje', en: 'Spain' }, 'ES', '[A-Z0-9]\\d{7}[A-Z0-9]', '\\d{5}'),
  pt: eu({ fr: 'Portugal', nl: 'Portugal', en: 'Portugal' }, 'PT', '\\d{9}', '\\d{4}(?:-\\d{3})?'),
  ie: eu({ fr: 'Irlande', nl: 'Ierland', en: 'Ireland' }, 'IE', '\\d[A-Z0-9+*]\\d{5}[A-Z]{1,2}', '[A-Z]\\d[\\dW]\\s?[A-Z\\d]{4}'),
  dk: eu({ fr: 'Danemark', nl: 'Denemarken', en: 'Denmark' }, 'DK', '\\d{8}', '\\d{4}'),
  se: eu({ fr: 'Suède', nl: 'Zweden', en: 'Sweden' }, 'SE', '\\d{12}', '\\d{3}\\s?\\d{2}'),
  fi: eu({ fr: 'Finlande', nl: 'Finland', en: 'Finland' }, 'FI', '\\d{8}', '\\d{5}'),
  pl: eu({ fr: 'Pologne', nl: 'Polen', en: 'Poland' }, 'PL', '\\d{10}', '\\d{2}-\\d{3}'),
  cz: eu({ fr: 'Tchéquie', nl: 'Tsjechië', en: 'Czechia' }, 'CZ', '\\d{8,10}', '\\d{3}\\s?\\d{2}'),
  sk: eu({ fr: 'Slovaquie', nl: 'Slowakije', en: 'Slovakia' }, 'SK', '\\d{10}', '\\d{3}\\s?\\d{2}'),
  hu: eu({ fr: 'Hongrie', nl: 'Hongarije', en: 'Hungary' }, 'HU', '\\d{8}', '\\d{4}'),
  ro: eu({ fr: 'Roumanie', nl: 'Roemenië', en: 'Romania' }, 'RO', '\\d{2,10}', '\\d{6}'),
  bg: eu({ fr: 'Bulgarie', nl: 'Bulgarije', en: 'Bulgaria' }, 'BG', '\\d{9,10}', '\\d{4}'),
  gr: eu({ fr: 'Grèce', nl: 'Griekenland', en: 'Greece' }, 'EL', '\\d{9}', '\\d{3}\\s?\\d{2}'),
  hr: eu({ fr: 'Croatie', nl: 'Kroatië', en: 'Croatia' }, 'HR', '\\d{11}', '\\d{5}'),
  si: eu({ fr: 'Slovénie', nl: 'Slovenië', en: 'Slovenia' }, 'SI', '\\d{8}', '\\d{4}'),
  ee: eu({ fr: 'Estonie', nl: 'Estland', en: 'Estonia' }, 'EE', '\\d{9}', '\\d{5}'),
  lv: eu({ fr: 'Lettonie', nl: 'Letland', en: 'Latvia' }, 'LV', '\\d{11}', '(?:LV-)?\\d{4}'),
  lt: eu({ fr: 'Lituanie', nl: 'Litouwen', en: 'Lithuania' }, 'LT', '(?:\\d{9}|\\d{12})', '(?:LT-)?\\d{5}'),
  cy: eu({ fr: 'Chypre', nl: 'Cyprus', en: 'Cyprus' }, 'CY', '\\d{8}[A-Z]', '\\d{4}'),
  mt: eu({ fr: 'Malte', nl: 'Malta', en: 'Malta' }, 'MT', '\\d{8}', '[A-Z]{3}\\s?\\d{4}'),
  // Outside the European Union (decision of Youssef, 4 December 2026): VIES does not know these numbers, so
  // only their format is checked (`vies: false`) and the pro is marked « hors UE » for the admin to look at.
  gb: outside({ fr: 'Royaume-Uni', nl: 'Verenigd Koninkrijk', en: 'United Kingdom' }, /^(?:GB)?(?:\d{9}|\d{12})$|^(?:[A-Z]{2}\d{6}|\d{8})$/, (v) => (/^\d{9}(?:\d{3})?$/.test(v) ? `GB${v}` : v), /^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/i),
  ch: outside({ fr: 'Suisse', nl: 'Zwitserland', en: 'Switzerland' }, /^CHE-?\d{3}-?\d{3}-?\d{3}(?:MWST|TVA|IVA)?$/, (v) => `CHE${v.replace(/\D/g, '')}`, /^\d{4}$/),
  no: outside({ fr: 'Norvège', nl: 'Noorwegen', en: 'Norway' }, /^(?:NO)?\d{9}(?:MVA)?$/, (v) => `NO${v.replace(/\D/g, '')}`, /^\d{4}$/),
  is: outside({ fr: 'Islande', nl: 'IJsland', en: 'Iceland' }, /^(?:\d{6}-?\d{4}|\d{5,6})$/, (v) => v.replace(/-/g, ''), /^\d{3}$/),
  us: outside({ fr: 'États-Unis', nl: 'Verenigde Staten', en: 'United States' }, /^\d{2}-?\d{7}$/, (v) => `${v.replace(/\D/g, '').slice(0, 2)}-${v.replace(/\D/g, '').slice(2)}`, /^\d{5}(?:-\d{4})?$/),
  ca: outside({ fr: 'Canada', nl: 'Canada', en: 'Canada' }, /^\d{9}(?:RT\d{4})?$/, (v) => v, /^[A-Z]\d[A-Z]\s?\d[A-Z]\d$/i),
  au: outside({ fr: 'Australie', nl: 'Australië', en: 'Australia' }, /^(?:\d{11}|\d{9})$/, (v) => v, /^\d{4}$/),
}
const DEFAULT_COUNTRY = 'be'

/**
 * Where prospecting e-mails may be sent, and under which extra condition.
 * A country is listed only when its own law or its regulator says a company may
 * be written to until it objects (table and sources: « Ouvrir un pays » in
 * docs/strategie.md, checked on 2 December 2026). Everywhere else the site is
 * open, but nobody is written to first — not even to ask for a consent.
 *
 * `legalForm`: where a sole trader counts as a natural person and needs prior
 * consent, only companies are written to — the name must show their legal form.
 * Forms written in capitals are matched as such, so that a plain word of the
 * language (« sa », « as », « ab ») never passes for one.
 */
const PROSPECTING = {
  be: {},
  fr: {},
  ie: { legalForm: /\b(ltd|limited|dac|plc|clg|uc|teoranta)\b/i },
  se: { legalForm: /\b(ab|aktiebolag|hb|handelsbolag|kb|kommanditbolag)\b/i },
  fi: { legalForm: /\b(oy|oyj|ab|abp|ky|ay|osk|osuuskunta)\b/i },
  // S.à r.l., SARL-S, S.A., SAS, SCA, SECS, SNC — not the « entreprise individuelle ».
  lu: { legalForm: /(^|[\s,(])(S\.?\s?[àa]\.?\s?r\.?\s?l\.?(-S)?|S[àa]rl(-S)?|SARL(-S)?|S\.?A\.?(\.?S\.?)?|SCA|SECS|SCS|SNC)(?=$|[\s,).])/ },
  // SIA, AS — not the « individuālais komersants » (IK).
  lv: { legalForm: /(^|[\s,("„«])(SIA|AS|A\/S)(?=$|[\s,)."“”»])/ },
  // UAB, AB, MB — not the « individuali veikla ».
  lt: { legalForm: /(^|[\s,("„«])(UAB|AB|MB)(?=$|[\s,)."“”»])/ },
  // Kft., Zrt., Nyrt., Bt., Kkt. — not the « egyéni vállalkozó » (e.v.).
  hu: { legalForm: /(^|[\s,(])(kft|zrt|nyrt|bt|kkt)\.?(?=$|[\s,)])/i },
  // d.o.o., d.d., d.n.o., k.d. — not the « samostojni podjetnik » (s.p.).
  si: { legalForm: /(^|[\s,(])(d\.\s?o\.\s?o\.?|d\.\s?d\.?|d\.\s?n\.\s?o\.?|k\.\s?d\.?)(?=$|[\s,)])/i },
  // d.o.o., j.d.o.o., d.d., j.t.d., k.d. — not the « obrt ».
  hr: { legalForm: /(^|[\s,(])(j\.\s?d\.\s?o\.\s?o\.?|d\.\s?o\.\s?o\.?|d\.\s?d\.?|j\.\s?t\.\s?d\.?|k\.\s?d\.?)(?=$|[\s,)])/i },
  // Slovakia: the published contact details of a legal person or of a sole trader — no legal form to check.
  sk: {},
  // Estonia, Electronic Communications Act § 103¹(2): a legal person may be written to if each e-mail offers a
  // free, easy refusal (our unsubscribe link). OÜ, AS, TÜ, UÜ — not the « füüsilisest isikust ettevõtja » (FIE).
  ee: { legalForm: /(^|[\s,("„«])(OÜ|OU|AS|TÜ|TU|UÜ|UU)(?=$|[\s,)."“”»])/ },
  // United Kingdom, PECR reg. 22 (ICO, « Business-to-business marketing »): the e-mail rule does not apply to
  // corporate subscribers (companies, LLPs); sole traders and ordinary partnerships need consent.
  gb: { legalForm: /\b(ltd|limited|llp|plc|cic)\b/i },
  // Norway, Marketing Control Act § 15 (Forbrukertilsynet guidance): prior consent protects natural persons only.
  // AS, ASA — not the « enkeltpersonforetak ».
  no: { legalForm: /(^|[\s,("„«])(AS|ASA)(?=$|[\s,)."“”»])/ },
  // United States, CAN-SPAM (FTC compliance guide): no prior consent, no B2B exception — every e-mail carries an
  // opt-out and the sender's physical postal address (`postalAddress`, added by mail.js).
  us: { postalAddress: true },
  // Closed: Switzerland (UWG art. 3 al. 1 let. o, consent even between companies), Iceland (text not read),
  // Canada (CASL: no addresses taken from third-party directories) and Australia (Spam Act: consent; harvested
  // lists forbidden). The site is open there; nobody is written to first.
}
/**
 * Language of the first e-mail to a company, where it is not one of the site's
 * three: the country's own language. Everything behind the link (the site, the
 * pro's page) stays in the region's `lang`. Absent = the region's `lang`.
 */
const OUTREACH_LANG = { se: 'sv', fi: 'fi', lv: 'lv', lt: 'lt', hu: 'hu', si: 'sl', sk: 'sk', hr: 'hr' }
/** Every language the pro page exists in beyond the site's three (src/i18n/extra): a pro's account remembers which one they read. */
const PAGE_LANGS = [...Object.values(OUTREACH_LANG), 'de', 'es', 'it', 'pl']
const PROSPECTING_COUNTRIES = Object.keys(PROSPECTING)

/** Same function in src/data/sectors.ts: a region's slug is its country code plus its name, plain ASCII. */
function slugOf(name) {
  const plain = { ł: 'l', Ł: 'l', ø: 'o', Ø: 'o', æ: 'ae', Æ: 'ae', ß: 'ss', đ: 'd', Đ: 'd' }
  return name
    .replace(/[łŁøØæÆßđĐ]/g, (ch) => plain[ch])
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/** A country's regions under their local name; a country with a single region uses its code as slug. */
function local(country, lang, names, langOf = {}) {
  return Object.fromEntries(names.map((name) => [names.length === 1 ? country : `${country}-${slugOf(name)}`, { country, lang: langOf[name] || lang, name: { fr: name, nl: name, en: name } }]))
}

/**
 * `lang` = language used to write to businesses in that region (English where
 * the site has no local language). Slugs are unique across countries: Belgium
 * keeps its historical ones, every other region is prefixed with its country.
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
  ...local('fr', 'fr', ['Auvergne-Rhône-Alpes', 'Bourgogne-Franche-Comté', 'Bretagne', 'Centre-Val de Loire', 'Corse', 'Grand Est', 'Hauts-de-France', 'Île-de-France', 'Normandie', 'Nouvelle-Aquitaine', 'Occitanie', 'Pays de la Loire', 'Provence-Alpes-Côte d’Azur', 'Outre-mer']),
  ...local('nl', 'nl', ['Drenthe', 'Flevoland', 'Friesland', 'Gelderland', 'Groningen', 'Limburg', 'Noord-Brabant', 'Noord-Holland', 'Overijssel', 'Utrecht', 'Zeeland', 'Zuid-Holland']),
  ...local('lu', 'fr', ['Luxembourg']),
  ...local('de', 'en', ['Baden-Württemberg', 'Bayern', 'Berlin', 'Brandenburg', 'Bremen', 'Hamburg', 'Hessen', 'Mecklenburg-Vorpommern', 'Niedersachsen', 'Nordrhein-Westfalen', 'Rheinland-Pfalz', 'Saarland', 'Sachsen', 'Sachsen-Anhalt', 'Schleswig-Holstein', 'Thüringen']),
  ...local('at', 'en', ['Burgenland', 'Kärnten', 'Niederösterreich', 'Oberösterreich', 'Salzburg', 'Steiermark', 'Tirol', 'Vorarlberg', 'Wien']),
  ...local('it', 'en', ['Abruzzo', 'Basilicata', 'Calabria', 'Campania', 'Emilia-Romagna', 'Friuli-Venezia Giulia', 'Lazio', 'Liguria', 'Lombardia', 'Marche', 'Molise', 'Piemonte', 'Puglia', 'Sardegna', 'Sicilia', 'Toscana', 'Trentino-Alto Adige', 'Umbria', 'Valle d’Aosta', 'Veneto']),
  ...local('es', 'en', ['Andalucía', 'Aragón', 'Asturias', 'Illes Balears', 'Canarias', 'Cantabria', 'Castilla-La Mancha', 'Castilla y León', 'Cataluña', 'Comunidad Valenciana', 'Extremadura', 'Galicia', 'La Rioja', 'Comunidad de Madrid', 'Región de Murcia', 'Navarra', 'País Vasco']),
  ...local('pt', 'en', ['Norte', 'Centro', 'Lisboa', 'Alentejo', 'Algarve', 'Açores', 'Madeira']),
  ...local('ie', 'en', ['Connacht', 'Leinster', 'Munster', 'Ulster (Cavan, Donegal, Monaghan)']),
  ...local('dk', 'en', ['Hovedstaden', 'Sjælland', 'Syddanmark', 'Midtjylland', 'Nordjylland']),
  ...local('se', 'en', ['Götaland', 'Svealand', 'Norrland']),
  ...local('fi', 'en', ['Helsinki-Uusimaa', 'Etelä-Suomi', 'Länsi-Suomi', 'Pohjois- ja Itä-Suomi', 'Åland']),
  ...local('pl', 'en', ['Dolnośląskie', 'Kujawsko-Pomorskie', 'Lubelskie', 'Lubuskie', 'Łódzkie', 'Małopolskie', 'Mazowieckie', 'Opolskie', 'Podkarpackie', 'Podlaskie', 'Pomorskie', 'Śląskie', 'Świętokrzyskie', 'Warmińsko-Mazurskie', 'Wielkopolskie', 'Zachodniopomorskie']),
  ...local('cz', 'en', ['Praha', 'Středočeský', 'Jihočeský', 'Plzeňský', 'Karlovarský', 'Ústecký', 'Liberecký', 'Královéhradecký', 'Pardubický', 'Vysočina', 'Jihomoravský', 'Olomoucký', 'Zlínský', 'Moravskoslezský']),
  ...local('sk', 'en', ['Bratislavský', 'Trnavský', 'Trenčiansky', 'Nitriansky', 'Žilinský', 'Banskobystrický', 'Prešovský', 'Košický']),
  ...local('hu', 'en', ['Budapest', 'Pest', 'Közép-Dunántúl', 'Nyugat-Dunántúl', 'Dél-Dunántúl', 'Észak-Magyarország', 'Észak-Alföld', 'Dél-Alföld']),
  ...local('ro', 'en', ['Nord-Est', 'Sud-Est', 'Sud-Muntenia', 'Sud-Vest Oltenia', 'Vest', 'Nord-Vest', 'Centru', 'București-Ilfov']),
  ...local('bg', 'en', ['Severozapaden', 'Severen tsentralen', 'Severoiztochen', 'Yugoiztochen', 'Yugozapaden', 'Yuzhen tsentralen']),
  ...local('gr', 'en', ['Attica', 'Central Greece', 'Central Macedonia', 'Crete', 'Eastern Macedonia and Thrace', 'Epirus', 'Ionian Islands', 'North Aegean', 'Peloponnese', 'South Aegean', 'Thessaly', 'Western Greece', 'Western Macedonia']),
  ...local('hr', 'en', ['Panonska Hrvatska', 'Jadranska Hrvatska', 'Grad Zagreb', 'Sjeverna Hrvatska']),
  ...local('si', 'en', ['Vzhodna Slovenija', 'Zahodna Slovenija']),
  ...local('ee', 'en', ['Eesti']),
  ...local('lv', 'en', ['Latvija']),
  ...local('lt', 'en', ['Lietuva']),
  ...local('cy', 'en', ['Cyprus']),
  ...local('mt', 'en', ['Malta']),
  ...local('gb', 'en', ['North East', 'North West', 'Yorkshire and the Humber', 'East Midlands', 'West Midlands', 'East of England', 'London', 'South East', 'South West', 'Wales', 'Scotland', 'Northern Ireland']),
  ...local('ch', 'en', ['Région lémanique', 'Espace Mittelland', 'Nordwestschweiz', 'Zürich', 'Ostschweiz', 'Zentralschweiz', 'Ticino'], { 'Région lémanique': 'fr' }),
  ...local('no', 'en', ['Oslo', 'Akershus', 'Østfold', 'Buskerud', 'Innlandet', 'Vestfold', 'Telemark', 'Agder', 'Rogaland', 'Vestland', 'Møre og Romsdal', 'Trøndelag', 'Nordland', 'Troms', 'Finnmark']),
  ...local('is', 'en', ['Ísland']),
  ...local('us', 'en', ['Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware', 'District of Columbia', 'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming']),
  ...local('ca', 'en', ['Alberta', 'British Columbia', 'Manitoba', 'New Brunswick', 'Newfoundland and Labrador', 'Nova Scotia', 'Ontario', 'Prince Edward Island', 'Québec', 'Saskatchewan', 'Northwest Territories', 'Nunavut', 'Yukon'], { Québec: 'fr' }),
  ...local('au', 'en', ['New South Wales', 'Victoria', 'Queensland', 'Western Australia', 'South Australia', 'Tasmania', 'Australian Capital Territory', 'Northern Territory']),
}

function countryOf(region) {
  return (REGIONS[region] && REGIONS[region].country) || DEFAULT_COUNTRY
}

/**
 * Price of a contact per country, in percent of the Belgian price of the sector
 * and rounded to the euro. Five steps that follow Eurostat's 2025 price levels
 * for household consumption (EU = 100: Denmark 140, Belgium 116, Italy 97,
 * Latvia 83, Bulgaria 63). The commission rate is the same everywhere.
 * Same table in src/data/sectors.ts. LEAD_PRICE_BY_COUNTRY overrides one
 * sector in one country when the step is not right: { fr: { toiture: 4500 } }.
 */
const COUNTRY_PRICE_PCT = {
  dk: 120, ie: 120, lu: 120,
  be: 100, se: 100, fi: 100, nl: 100, at: 100, de: 100, fr: 100,
  it: 85, ee: 85, es: 85, cy: 85, mt: 85, si: 85, cz: 85, gr: 85, pt: 85,
  lv: 70, lt: 70, sk: 70, hr: 70, hu: 70,
  pl: 60, ro: 60, bg: 60,
  // Outside the EU, same steps from the OECD/Eurostat price levels: Switzerland, Norway and Iceland above
  // Denmark; the United Kingdom, the United States, Canada and Australia close to Belgium. Prices stay in euros.
  ch: 120, no: 120, is: 120,
  gb: 100, us: 100, ca: 100, au: 100,
}
const LEAD_PRICE_BY_COUNTRY = {}
/**
 * `services` (a request's): a request made only of services with their own price (`servicePriceCents`, the
 * Christmas tree) costs the highest of those; any other service asked with it keeps the sector's price.
 */
function leadPrice(sector, country, services, now = Date.now()) {
  const asked = Array.isArray(services) ? services : []
  // Christmas offer: a request made only of seasonal services costs the pro nothing until the end of the year.
  if (asked.length && asked.every((s) => FREE_REQUEST_SERVICES.includes(s)) && now < SEASON_FREE_UNTIL) return 0
  const own = LEAD_PRICE_BY_COUNTRY[country]
  if (own && own[sector]) return own[sector]
  const special = SECTORS[sector].servicePriceCents || {}
  const base = asked.length && asked.every((s) => special[s]) ? Math.max(...asked.map((s) => special[s])) : SECTORS[sector].leadPriceCents
  return Math.round((base * (COUNTRY_PRICE_PCT[country] || 100)) / 10000) * 100
}

/**
 * Seasonal services the client never pays to post (the 1 € of `clientFeeCents` is skipped): the Christmas tree,
 * the Christmas lights.
 * Same list in src/data/sectors.ts.
 */
const FREE_REQUEST_SERVICES = ['sapin', 'illuminations']
/**
 * Christmas offer (Youssef, 8 December 2026): until this instant, a contact for a seasonal service only is free for
 * the pro too (the commission on an accepted quote stays). Same date in src/data/sectors.ts.
 */
const SEASON_FREE_UNTIL = Date.parse('2027-01-01T00:00:00+01:00')

/** Demand-side prospection targets. */
// Who we invite to post requests: a syndic, a company, or a « prescripteur » — a firm whose own clients ask it
// for a good contractor (estate agency, energy auditor, architect, accountant).
const CLIENT_SEGMENTS = ['syndic', 'entreprise', 'prescripteur']
// A client is written to in a cell only once pros have been: at least this many contacted there, or one active.
const CLIENTS_AFTER_PROS_CONTACTED = 5

const REQUESTER_TYPES = ['particulier', 'entreprise', 'public', 'association']
const TIMINGS = ['urgent', 'month', 'quarter', 'later']

// A 1 € top-up, offered only to a pro account Youssef marks for testing (admin → Pros), to try the real payment.
const TEST_PACK = { id: 'essai', payCents: 100, creditCents: 100 }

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
/**
 * Rates a pro may choose for himself (`partners.commissionBp`): the base one, or a higher one that puts him
 * first when requests are handed out and announced. The rate is frozen on the match when he receives the request.
 * Keep in sync with src/data/sectors.ts.
 */
const COMMISSION_STEPS_BP = [500, 700, 1000, 1500]
/** The top rate is the « au succès » formula: no contact fee at all, the commission only. */
const COMMISSION_SUCCESS_BP = 1500
/** A pro on that formula who leaves this many requests without a quote for two days gets no new one until he answers. */
const SUCCESS_IDLE_MAX = 2
const commissionOf = (partner) => (partner && COMMISSION_STEPS_BP.includes(partner.commissionBp) ? partner.commissionBp : COMMISSION_BP)
/** Days a pro has to pay a commission before new requests stop arriving. */
const COMMISSION_DUE_DAYS = 14

const WELCOME_LEADS = 2
/**
 * A visit on site before the quote: the pro asks, the client agrees, the pro pays this from his balance (excl. VAT)
 * and both get each other's contact details. Deducted from the commission if a quote is accepted afterwards.
 * Keep in sync with src/data/sectors.ts.
 */
const VISIT_CENTS = 1000
const MAX_PROS_PER_REQUEST = 3
/** After declining a quote, a client may ask for another pro in that pro's place — this many times per request. */
const MAX_REPLACEMENTS_PER_REQUEST = 2
/** Requests older than this are no longer offered to newly joined pros. */
const REMATCH_WINDOW_DAYS = 10
/** A pro can get a contact refunded within this delay (wrong number, fake request…). */
const DISPUTE_WINDOW_DAYS = 7

module.exports = {
  SECTORS,
  COUNTRIES,
  DEFAULT_COUNTRY,
  PROSPECTING,
  PROSPECTING_COUNTRIES,
  OUTREACH_LANG,
  PAGE_LANGS,
  leadPrice,
  FREE_REQUEST_SERVICES,
  SEASON_FREE_UNTIL,
  countryOf,
  REGIONS,
  REQUESTER_TYPES,
  CLIENT_SEGMENTS,
  CLIENTS_AFTER_PROS_CONTACTED,
  TIMINGS,
  PACKS,
  TEST_PACK,
  WELCOME_LEADS,
  COMMISSION_BP,
  COMMISSION_STEPS_BP,
  VISIT_CENTS,
  COMMISSION_SUCCESS_BP,
  SUCCESS_IDLE_MAX,
  commissionOf,
  COMMISSION_DUE_DAYS,
  MAX_PROS_PER_REQUEST,
  MAX_REPLACEMENTS_PER_REQUEST,
  REMATCH_WINDOW_DAYS,
  DISPUTE_WINDOW_DAYS,
}
