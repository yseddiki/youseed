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
  /** Typical project value, shown to reassure pros (euros). */
  ticket: string
  /** Price of one qualified contact for the pro, in cents (HTVA). */
  leadPriceCents: number
  packet: 'indigo' | 'pollen' | 'leaf'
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
      { key: 'isolation', label: { fr: 'Isolation', nl: 'Isolatie', en: 'Insulation' } },
    ],
    example: {
      fr: 'Remplacer ma chaudière mazout par une pompe à chaleur air-eau, maison 4 façades de 160 m²',
      nl: 'Mijn stookolieketel vervangen door een lucht-waterwarmtepomp, open bebouwing van 160 m²',
      en: 'Replace my oil boiler with an air-to-water heat pump, detached house of 160 m²',
    },
    pitch: {
      fr: 'Pompe à chaleur, solaire, batterie, isolation : des installateurs certifiés près de chez toi, qui connaissent les primes de ta région.',
      nl: 'Warmtepomp, zonnepanelen, batterij, isolatie: gecertificeerde installateurs in je buurt die de premies van je regio kennen.',
      en: 'Heat pumps, solar, batteries, insulation: certified installers near you who know your region’s grants.',
    },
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
    ticket: '1 500 – 40 000 €',
    leadPriceCents: 2500,
  },
  {
    slug: 'cybersecurite',
    packet: 'indigo',
    name: { fr: 'Cybersécurité & conformité NIS2', nl: 'Cyberbeveiliging & NIS2-conformiteit', en: 'Cybersecurity & NIS2 compliance' },
    short: { fr: 'Cybersécurité', nl: 'Cyberbeveiliging', en: 'Cybersecurity' },
    services: [
      { key: 'audit-nis2', label: { fr: 'Audit NIS2', nl: 'NIS2-audit', en: 'NIS2 audit' } },
      { key: 'conformite', label: { fr: 'Mise en conformité', nl: 'Conformiteitstraject', en: 'Compliance programme' } },
      { key: 'infra', label: { fr: 'Sauvegardes, réseau, postes', nl: 'Back-ups, netwerk, werkposten', en: 'Backups, network, devices' } },
      { key: 'formation', label: { fr: 'Formation du personnel', nl: 'Opleiding personeel', en: 'Staff training' } },
      { key: 'incident', label: { fr: 'Incident en cours', nl: 'Lopend incident', en: 'Ongoing incident' } },
    ],
    example: {
      fr: 'Savoir si notre société de transport (85 personnes) est concernée par NIS2 et se mettre en règle',
      nl: 'Weten of ons transportbedrijf (85 mensen) onder NIS2 valt en in orde komen',
      en: 'Find out whether our transport company (85 staff) falls under NIS2 and get compliant',
    },
    pitch: {
      fr: 'NIS2 rend la direction responsable de la cybersécurité. Des experts belges pour auditer, sécuriser et documenter, à la taille d’une PME.',
      nl: 'NIS2 maakt het bestuur verantwoordelijk voor cyberbeveiliging. Belgische experts om te auditen, te beveiligen en te documenteren, op kmo-maat.',
      en: 'NIS2 makes management accountable for cybersecurity. Belgian experts to audit, secure and document, sized for SMEs.',
    },
    ticket: '3 000 – 60 000 €',
    leadPriceCents: 6000,
  },
]

export function findSector(slug: string | undefined): Sector | undefined {
  return SECTORS.find((s) => s.slug === slug)
}

export interface Region {
  slug: string
  name: Localized
}

export const REGIONS: Region[] = [
  { slug: 'bruxelles', name: { fr: 'Bruxelles', nl: 'Brussel', en: 'Brussels' } },
  { slug: 'brabant-wallon', name: { fr: 'Brabant wallon', nl: 'Waals-Brabant', en: 'Walloon Brabant' } },
  { slug: 'hainaut', name: { fr: 'Hainaut', nl: 'Henegouwen', en: 'Hainaut' } },
  { slug: 'liege', name: { fr: 'Liège', nl: 'Luik', en: 'Liège' } },
  { slug: 'luxembourg', name: { fr: 'Luxembourg (prov.)', nl: 'Luxemburg (prov.)', en: 'Luxembourg (prov.)' } },
  { slug: 'namur', name: { fr: 'Namur', nl: 'Namen', en: 'Namur' } },
  { slug: 'vlaams-brabant', name: { fr: 'Brabant flamand', nl: 'Vlaams-Brabant', en: 'Flemish Brabant' } },
  { slug: 'antwerpen', name: { fr: 'Anvers', nl: 'Antwerpen', en: 'Antwerp' } },
  { slug: 'limburg', name: { fr: 'Limbourg', nl: 'Limburg', en: 'Limburg' } },
  { slug: 'oost-vlaanderen', name: { fr: 'Flandre orientale', nl: 'Oost-Vlaanderen', en: 'East Flanders' } },
  { slug: 'west-vlaanderen', name: { fr: 'Flandre occidentale', nl: 'West-Vlaanderen', en: 'West Flanders' } },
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

export function euros(cents: number, locale: string): string {
  return new Intl.NumberFormat(locale === 'nl' ? 'nl-BE' : locale === 'en' ? 'en-BE' : 'fr-BE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100)
}
