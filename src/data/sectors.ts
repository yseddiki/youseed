import type { Localized } from '../i18n/types'

/**
 * Markets YouSeed covers. Launch focus: three high-ticket markets where demand
 * outruns supply. Slugs are canonical (sent by the forms, validated by the API):
 * keep in sync with functions/packages/site/api/catalog.js.
 * Roadmap (not open yet): flocage, traiteur, événementiel — see docs/strategie.md.
 */
export interface Sector {
  slug: string
  name: Localized
  short: Localized
  /** What the requester can pick (canonical keys, labels translated). */
  services: { key: string; label: Localized }[]
  example: Localized
  pitch: Localized
  /**
   * Optional qualifying questions. The pro never gets the client's phone or
   * e-mail before a quote is accepted, so the form asks what a first call would.
   * Keys are canonical: keep in sync with `questions` in catalog.js.
   */
  questions: Question[]
  /** Typical project value, shown to reassure pros (euros). */
  ticket: string
  /** Price of one qualified contact for the pro, in cents (HTVA). */
  leadPriceCents: number
  packet: 'indigo' | 'pollen' | 'leaf'
}

export interface Question {
  key: string
  label: Localized
  options: { key: string; label: Localized }[]
}

export const SECTORS: Sector[] = [
  {
    slug: 'pompe-a-chaleur',
    packet: 'leaf',
    name: { fr: 'Pompe à chaleur & rénovation énergétique', nl: 'Warmtepomp & energierenovatie', en: 'Heat pumps & energy retrofits' },
    short: { fr: 'Pompe à chaleur', nl: 'Warmtepomp', en: 'Heat pump' },
    services: [
      { key: 'pac-air-eau', label: { fr: 'PAC air-eau', nl: 'Lucht-waterwarmtepomp', en: 'Air-to-water heat pump' } },
      { key: 'pac-air-air', label: { fr: 'PAC air-air / clim', nl: 'Lucht-luchtwarmtepomp / airco', en: 'Air-to-air / AC' } },
      { key: 'geothermie', label: { fr: 'Géothermie', nl: 'Geothermie', en: 'Geothermal' } },
      { key: 'solaire', label: { fr: 'Panneaux solaires & batterie', nl: 'Zonnepanelen & batterij', en: 'Solar panels & battery' } },
    ],
    example: {
      fr: 'Remplacer ma chaudière mazout par une pompe à chaleur air-eau, maison 4 façades de 160 m²',
      nl: 'Mijn stookolieketel vervangen door een lucht-waterwarmtepomp, open bebouwing van 160 m²',
      en: 'Replace my oil boiler with an air-to-water heat pump, detached house of 160 m²',
    },
    pitch: {
      fr: 'Pompe à chaleur, solaire, batterie : des installateurs certifiés près de chez toi, qui connaissent les primes de ta région.',
      nl: 'Warmtepomp, zonnepanelen, batterij: gecertificeerde installateurs in je buurt die de premies van je regio kennen.',
      en: 'Heat pumps, solar, batteries: certified installers near you who know your region’s grants.',
    },
    questions: [
      {
        key: 'batiment',
        label: { fr: 'Type de bâtiment', nl: 'Type gebouw', en: 'Building type' },
        options: [
          { key: 'maison-4f', label: { fr: 'Maison 4 façades', nl: 'Open bebouwing', en: 'Detached house' } },
          { key: 'maison-23f', label: { fr: 'Maison 2 ou 3 façades', nl: 'Rijwoning of halfopen bebouwing', en: 'Terraced or semi-detached house' } },
          { key: 'appartement', label: { fr: 'Appartement', nl: 'Appartement', en: 'Flat' } },
          { key: 'pro', label: { fr: 'Bâtiment professionnel', nl: 'Bedrijfsgebouw', en: 'Commercial building' } },
        ],
      },
      {
        key: 'surface',
        label: { fr: 'Surface à chauffer', nl: 'Te verwarmen oppervlakte', en: 'Area to heat' },
        options: [
          { key: 'lt100', label: { fr: 'Moins de 100 m²', nl: 'Minder dan 100 m²', en: 'Under 100 m²' } },
          { key: '100-150', label: { fr: '100 à 150 m²', nl: '100 tot 150 m²', en: '100 to 150 m²' } },
          { key: '150-250', label: { fr: '150 à 250 m²', nl: '150 tot 250 m²', en: '150 to 250 m²' } },
          { key: 'gt250', label: { fr: 'Plus de 250 m²', nl: 'Meer dan 250 m²', en: 'Over 250 m²' } },
        ],
      },
      {
        key: 'chauffage',
        label: { fr: 'Chauffage actuel', nl: 'Huidige verwarming', en: 'Current heating' },
        options: [
          { key: 'mazout', label: { fr: 'Mazout', nl: 'Stookolie', en: 'Oil' } },
          { key: 'gaz', label: { fr: 'Gaz', nl: 'Gas', en: 'Gas' } },
          { key: 'electrique', label: { fr: 'Électrique', nl: 'Elektrisch', en: 'Electric' } },
          { key: 'autre', label: { fr: 'Autre ou aucun', nl: 'Andere of geen', en: 'Other or none' } },
        ],
      },
      {
        key: 'emetteurs',
        label: { fr: 'Diffusion de la chaleur', nl: 'Warmteafgifte', en: 'Heat distribution' },
        options: [
          { key: 'radiateurs', label: { fr: 'Radiateurs', nl: 'Radiatoren', en: 'Radiators' } },
          { key: 'sol', label: { fr: 'Chauffage par le sol', nl: 'Vloerverwarming', en: 'Underfloor heating' } },
          { key: 'mixte', label: { fr: 'Les deux', nl: 'Beide', en: 'Both' } },
          { key: 'inconnu', label: { fr: 'Je ne sais pas', nl: 'Weet ik niet', en: 'Not sure' } },
        ],
      },
      {
        key: 'statut',
        label: { fr: 'Le bien', nl: 'Het pand', en: 'The property' },
        options: [
          { key: 'proprietaire', label: { fr: 'J’en suis propriétaire', nl: 'Ik ben eigenaar', en: 'I own it' } },
          { key: 'locataire', label: { fr: 'J’en suis locataire', nl: 'Ik ben huurder', en: 'I rent it' } },
          { key: 'gestionnaire', label: { fr: 'Je le gère (syndic, gestionnaire)', nl: 'Ik beheer het (syndicus, beheerder)', en: 'I manage it (property manager)' } },
        ],
      },
    ],
    ticket: '8 000 – 18 000 €',
    leadPriceCents: 3500,
  },
  {
    slug: 'bornes-de-recharge',
    packet: 'pollen',
    name: { fr: 'Bornes de recharge', nl: 'Laadpalen', en: 'EV charging points' },
    short: { fr: 'Borne de recharge', nl: 'Laadpaal', en: 'EV charger' },
    services: [
      { key: 'maison', label: { fr: 'À la maison', nl: 'Thuis', en: 'At home' } },
      { key: 'entreprise', label: { fr: 'Parking d’entreprise / flotte', nl: 'Bedrijfsparking / vloot', en: 'Company car park / fleet' } },
      { key: 'copropriete', label: { fr: 'Copropriété', nl: 'Mede-eigendom', en: 'Residential building' } },
      { key: 'public', label: { fr: 'Recharge publique / commerce', nl: 'Publiek laden / handelszaak', en: 'Public / retail charging' } },
    ],
    example: {
      fr: '6 bornes 22 kW pour le parking de notre PME, voitures de société électriques',
      nl: '6 laadpalen van 22 kW voor de parking van onze kmo, elektrische bedrijfswagens',
      en: 'Six 22 kW chargers for our SME car park, electric company cars',
    },
    pitch: {
      fr: 'Pour ta maison, ton parking d’entreprise ou ta copropriété : des électriciens agréés qui posent, raccordent et gèrent la refacturation.',
      nl: 'Voor je woning, bedrijfsparking of mede-eigendom: erkende elektriciens die plaatsen, aansluiten en de terugbetaling regelen.',
      en: 'For your home, company car park or building: certified electricians who install, connect and handle reimbursement.',
    },
    questions: [
      {
        key: 'nombre',
        label: { fr: 'Nombre de bornes', nl: 'Aantal laadpalen', en: 'Number of chargers' },
        options: [
          { key: '1', label: { fr: 'Une seule', nl: 'Eén', en: 'One' } },
          { key: '2-5', label: { fr: '2 à 5', nl: '2 tot 5', en: '2 to 5' } },
          { key: '6-20', label: { fr: '6 à 20', nl: '6 tot 20', en: '6 to 20' } },
          { key: 'gt20', label: { fr: 'Plus de 20', nl: 'Meer dan 20', en: 'Over 20' } },
        ],
      },
      {
        key: 'puissance',
        label: { fr: 'Puissance souhaitée', nl: 'Gewenst vermogen', en: 'Power wanted' },
        options: [
          { key: '7kw', label: { fr: '7,4 kW (monophasé)', nl: '7,4 kW (eenfasig)', en: '7.4 kW (single-phase)' } },
          { key: '11kw', label: { fr: '11 kW', nl: '11 kW', en: '11 kW' } },
          { key: '22kw', label: { fr: '22 kW', nl: '22 kW', en: '22 kW' } },
          { key: 'dc', label: { fr: 'Charge rapide (DC)', nl: 'Snelladen (DC)', en: 'Fast charging (DC)' } },
          { key: 'inconnu', label: { fr: 'Je ne sais pas', nl: 'Weet ik niet', en: 'Not sure' } },
        ],
      },
      {
        key: 'emplacement',
        label: { fr: 'Emplacement', nl: 'Plaats', en: 'Location' },
        options: [
          { key: 'garage', label: { fr: 'Garage', nl: 'Garage', en: 'Garage' } },
          { key: 'allee', label: { fr: 'Allée ou carport', nl: 'Oprit of carport', en: 'Driveway or carport' } },
          { key: 'souterrain', label: { fr: 'Parking souterrain', nl: 'Ondergrondse parking', en: 'Underground car park' } },
          { key: 'exterieur', label: { fr: 'Parking extérieur', nl: 'Buitenparking', en: 'Outdoor car park' } },
        ],
      },
      {
        key: 'raccordement',
        label: { fr: 'Raccordement électrique', nl: 'Elektrische aansluiting', en: 'Electrical connection' },
        options: [
          { key: 'mono', label: { fr: 'Monophasé', nl: 'Eenfasig', en: 'Single-phase' } },
          { key: 'tri230', label: { fr: 'Triphasé 3 × 230 V', nl: 'Driefasig 3 × 230 V', en: 'Three-phase 3 × 230 V' } },
          { key: 'tri400', label: { fr: 'Triphasé 3 × 400 V + N', nl: 'Driefasig 3 × 400 V + N', en: 'Three-phase 3 × 400 V + N' } },
          { key: 'inconnu', label: { fr: 'Je ne sais pas', nl: 'Weet ik niet', en: 'Not sure' } },
        ],
      },
      {
        key: 'statut',
        label: { fr: 'Le bien', nl: 'Het pand', en: 'The property' },
        options: [
          { key: 'proprietaire', label: { fr: 'J’en suis propriétaire', nl: 'Ik ben eigenaar', en: 'I own it' } },
          { key: 'locataire', label: { fr: 'J’en suis locataire', nl: 'Ik ben huurder', en: 'I rent it' } },
          { key: 'gestionnaire', label: { fr: 'Je le gère (syndic, gestionnaire)', nl: 'Ik beheer het (syndicus, beheerder)', en: 'I manage it (property manager)' } },
        ],
      },
    ],
    ticket: '1 500 – 40 000 €',
    leadPriceCents: 2500,
  },
  {
    slug: 'toiture',
    packet: 'indigo',
    name: { fr: 'Toiture & isolation du toit', nl: 'Dakwerken & dakisolatie', en: 'Roofing & roof insulation' },
    short: { fr: 'Toiture', nl: 'Dakwerken', en: 'Roofing' },
    services: [
      { key: 'renovation', label: { fr: 'Rénovation complète', nl: 'Volledige renovatie', en: 'Full renovation' } },
      { key: 'reparation', label: { fr: 'Réparation / fuite', nl: 'Herstelling / lek', en: 'Repair / leak' } },
      { key: 'isolation', label: { fr: 'Isolation du toit', nl: 'Dakisolatie', en: 'Roof insulation' } },
      { key: 'toit-plat', label: { fr: 'Toit plat (EPDM, roofing)', nl: 'Plat dak (EPDM, roofing)', en: 'Flat roof (EPDM, felt)' } },
      { key: 'zinguerie', label: { fr: 'Gouttières & zinguerie', nl: 'Dakgoten & zinkwerk', en: 'Gutters & flashing' } },
    ],
    example: {
      fr: 'Refaire la toiture en tuiles de ma maison de 1965 (environ 120 m²) avec isolation',
      nl: 'Het pannendak van mijn woning uit 1965 vernieuwen (ongeveer 120 m²) met isolatie',
      en: 'Redo the tiled roof of my 1965 house (about 120 m²) with insulation',
    },
    pitch: {
      fr: 'Rénovation, réparation de fuite, isolation, toit plat, zinguerie : des couvreurs disponibles près de chez toi, alors qu’ils sont parmi les artisans les plus difficiles à trouver.',
      nl: 'Renovatie, lekherstelling, isolatie, plat dak, zinkwerk: beschikbare dakdekkers in je buurt, terwijl ze tot de moeilijkst te vinden vakmensen horen.',
      en: 'Renovation, leak repair, insulation, flat roofs, gutters: available roofers near you, among the hardest trades to find.',
    },
    questions: [
      {
        key: 'forme',
        label: { fr: 'Type de toit', nl: 'Type dak', en: 'Roof type' },
        options: [
          { key: 'pente', label: { fr: 'Toit en pente', nl: 'Hellend dak', en: 'Pitched roof' } },
          { key: 'plat', label: { fr: 'Toit plat', nl: 'Plat dak', en: 'Flat roof' } },
          { key: 'mixte', label: { fr: 'Les deux', nl: 'Beide', en: 'Both' } },
        ],
      },
      {
        key: 'surface',
        label: { fr: 'Surface du toit', nl: 'Dakoppervlakte', en: 'Roof area' },
        options: [
          { key: 'lt50', label: { fr: 'Moins de 50 m²', nl: 'Minder dan 50 m²', en: 'Under 50 m²' } },
          { key: '50-100', label: { fr: '50 à 100 m²', nl: '50 tot 100 m²', en: '50 to 100 m²' } },
          { key: '100-200', label: { fr: '100 à 200 m²', nl: '100 tot 200 m²', en: '100 to 200 m²' } },
          { key: 'gt200', label: { fr: 'Plus de 200 m²', nl: 'Meer dan 200 m²', en: 'Over 200 m²' } },
          { key: 'inconnu', label: { fr: 'Je ne sais pas', nl: 'Weet ik niet', en: 'Not sure' } },
        ],
      },
      {
        key: 'couverture',
        label: { fr: 'Couverture actuelle', nl: 'Huidige dakbedekking', en: 'Current covering' },
        options: [
          { key: 'tuiles', label: { fr: 'Tuiles', nl: 'Dakpannen', en: 'Tiles' } },
          { key: 'ardoises', label: { fr: 'Ardoises', nl: 'Leien', en: 'Slates' } },
          { key: 'membrane', label: { fr: 'Roofing ou EPDM', nl: 'Roofing of EPDM', en: 'Felt or EPDM' } },
          { key: 'autre', label: { fr: 'Zinc ou autre', nl: 'Zink of andere', en: 'Zinc or other' } },
          { key: 'inconnu', label: { fr: 'Je ne sais pas', nl: 'Weet ik niet', en: 'Not sure' } },
        ],
      },
      {
        key: 'isolation',
        label: { fr: 'Toit déjà isolé ?', nl: 'Dak al geïsoleerd?', en: 'Roof already insulated?' },
        options: [
          { key: 'oui', label: { fr: 'Oui', nl: 'Ja', en: 'Yes' } },
          { key: 'non', label: { fr: 'Non', nl: 'Nee', en: 'No' } },
          { key: 'inconnu', label: { fr: 'Je ne sais pas', nl: 'Weet ik niet', en: 'Not sure' } },
        ],
      },
      {
        key: 'statut',
        label: { fr: 'Le bien', nl: 'Het pand', en: 'The property' },
        options: [
          { key: 'proprietaire', label: { fr: 'J’en suis propriétaire', nl: 'Ik ben eigenaar', en: 'I own it' } },
          { key: 'locataire', label: { fr: 'J’en suis locataire', nl: 'Ik ben huurder', en: 'I rent it' } },
          { key: 'gestionnaire', label: { fr: 'Je le gère (syndic, gestionnaire)', nl: 'Ik beheer het (syndicus, beheerder)', en: 'I manage it (property manager)' } },
        ],
      },
    ],
    ticket: '15 000 – 35 000 €',
    leadPriceCents: 4000,
  },
]

export function findSector(slug: string | undefined): Sector | undefined {
  return SECTORS.find((s) => s.slug === slug)
}

/**
 * Countries YouSeed is open in — Belgium first. Keep in sync with COUNTRIES in
 * functions/packages/site/api/catalog.js; « Ouvrir un pays » in docs/strategie.md
 * lists everything a new country needs.
 */
export const COUNTRIES = [{ code: 'be', name: { fr: 'Belgique', nl: 'België', en: 'Belgium' } }] as const
export type CountryCode = (typeof COUNTRIES)[number]['code']
export const DEFAULT_COUNTRY: CountryCode = 'be'

export interface Region {
  slug: string
  country: CountryCode
  name: Localized
}

/** Slugs are unique across countries (prefix them when a second country opens). */
export const REGIONS: Region[] = [
  { slug: 'bruxelles', country: 'be', name: { fr: 'Bruxelles', nl: 'Brussel', en: 'Brussels' } },
  { slug: 'brabant-wallon', country: 'be', name: { fr: 'Brabant wallon', nl: 'Waals-Brabant', en: 'Walloon Brabant' } },
  { slug: 'hainaut', country: 'be', name: { fr: 'Hainaut', nl: 'Henegouwen', en: 'Hainaut' } },
  { slug: 'liege', country: 'be', name: { fr: 'Liège', nl: 'Luik', en: 'Liège' } },
  { slug: 'luxembourg', country: 'be', name: { fr: 'Luxembourg (prov.)', nl: 'Luxemburg (prov.)', en: 'Luxembourg (prov.)' } },
  { slug: 'namur', country: 'be', name: { fr: 'Namur', nl: 'Namen', en: 'Namur' } },
  { slug: 'vlaams-brabant', country: 'be', name: { fr: 'Brabant flamand', nl: 'Vlaams-Brabant', en: 'Flemish Brabant' } },
  { slug: 'antwerpen', country: 'be', name: { fr: 'Anvers', nl: 'Antwerpen', en: 'Antwerp' } },
  { slug: 'limburg', country: 'be', name: { fr: 'Limbourg', nl: 'Limburg', en: 'Limburg' } },
  { slug: 'oost-vlaanderen', country: 'be', name: { fr: 'Flandre orientale', nl: 'Oost-Vlaanderen', en: 'East Flanders' } },
  { slug: 'west-vlaanderen', country: 'be', name: { fr: 'Flandre occidentale', nl: 'West-Vlaanderen', en: 'West Flanders' } },
]

export const REQUESTER_TYPES = ['particulier', 'entreprise', 'public', 'association'] as const
export type RequesterType = (typeof REQUESTER_TYPES)[number]

export const TIMINGS = ['urgent', 'month', 'quarter', 'later'] as const
export type Timing = (typeof TIMINGS)[number]

/** Wallet top-ups for pros — keep in sync with PACKS in functions/packages/site/api/catalog.js. */
export const PACKS = [
  { id: 'graine', payCents: 15000, creditCents: 15000 },
  { id: 'pousse', payCents: 40000, creditCents: 44000, highlight: true },
  { id: 'arbre', payCents: 100000, creditCents: 120000 },
] as const

/** Free contacts given to a pro when their account is activated. */
export const WELCOME_LEADS = 2

/** A request is shared with at most this many pros. */
export const MAX_PROS_PER_REQUEST = 3

/**
 * Commission on a quote the client accepts through YouSeed, in basis points of
 * its amount excl. VAT (500 = 5 %). Keep in sync with catalog.js.
 */
export const COMMISSION_BP = 500

/** Days a pro has to pay a commission before new requests stop arriving. */
export const COMMISSION_DUE_DAYS = 14

/** "5 %", "2,5 %" — the commission as shown to pros. */
export function commissionLabel(locale: string): string {
  const rate = new Intl.NumberFormat(locale === 'nl' ? 'nl-BE' : locale === 'en' ? 'en-BE' : 'fr-BE', { maximumFractionDigits: 2 }).format(COMMISSION_BP / 100)
  return `${rate}\u00a0%`
}

export function euros(cents: number, locale: string): string {
  return new Intl.NumberFormat(locale === 'nl' ? 'nl-BE' : locale === 'en' ? 'en-BE' : 'fr-BE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100)
}
