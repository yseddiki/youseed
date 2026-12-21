import type { Localized, Translatable } from '../i18n/types'

/**
 * Markets YouSeed covers: building & energy works first (high tickets), then
 * recurring services for companies and buildings. Slugs are canonical (sent by
 * the forms, validated by the API): keep in sync with
 * functions/packages/site/api/catalog.js — see « Les marchés » in docs/strategie.md.
 */
export interface Sector {
  slug: string
  name: Localized
  short: Localized
  /** The work is done at a distance: matched in the client's country first, then anywhere in Europe. */
  remote?: boolean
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
  /** Typical project value, shown to reassure pros (euros). Localized when it carries a unit (« / heure »). */
  ticket: Translatable
  /** Price of one qualified contact for the pro, in cents (HTVA). */
  leadPriceCents: number
  packet: 'indigo' | 'pollen' | 'leaf'
  /** Where the trade sits on the site: home & energy, everyday repairs and moves, or services to companies. */
  universe: Universe
  /** An everyday repair: the request stays 2 hours in the pros' list instead of 24. */
  quick?: boolean
  /**
   * A service with its own contact price (cents, Belgian base): a request made only of such services costs that.
   * Same value in catalog.js (`servicePriceCents`).
   */
  servicePriceCents?: Record<string, number>
}

/** Seasonal services the client never pays to post (the Christmas tree). Same list in catalog.js. */
export const FREE_REQUEST_SERVICES = ['sapin', 'illuminations']

/** Christmas offer: until then, a contact for seasonal services only is free for the pro too. Same date in catalog.js. */
export const SEASON_FREE_UNTIL = Date.parse('2027-01-01T00:00:00+01:00')

/** The Christmas tree, in the garden trade: what the seasonal banner and the form prefill. Also in the banner: the lights (electricians) and the end-of-year drink (catering, `evenement`). */
export const XMAS_TREE = { sector: 'jardin', service: 'sapin' } as const
export const XMAS_LIGHTS = { sector: 'electricite', service: 'illuminations' } as const
export const YEAR_END_DRINK = { sector: 'traiteur', service: 'evenement' } as const

export type Universe = 'maison' | 'quotidien' | 'entreprises'
export const UNIVERSES: Universe[] = ['maison', 'quotidien', 'entreprises']

export interface Question {
  key: string
  label: Localized
  options: { key: string; label: Localized }[]
}

export const SECTORS: Sector[] = [
  {
    slug: 'pompe-a-chaleur',
    universe: 'maison',
    packet: 'leaf',
    name: { fr: 'Pompe à chaleur & rénovation énergétique', nl: 'Warmtepomp & energierenovatie', en: 'Heat pumps & energy retrofits' },
    short: { fr: 'Pompe à chaleur', nl: 'Warmtepomp', en: 'Heat pump' },
    services: [
      { key: 'pac-air-eau', label: { fr: 'PAC air-eau', nl: 'Lucht-waterwarmtepomp', en: 'Air-to-water heat pump' } },
      { key: 'pac-air-air', label: { fr: 'PAC air-air / clim', nl: 'Lucht-luchtwarmtepomp / airco', en: 'Air-to-air / AC' } },
      { key: 'geothermie', label: { fr: 'Géothermie', nl: 'Geothermie', en: 'Geothermal' } },
      { key: 'chauffe-eau', label: { fr: 'Chauffe-eau thermodynamique', nl: 'Warmtepompboiler', en: 'Heat pump water heater' } },
      { key: 'hybride', label: { fr: 'Pompe à chaleur hybride', nl: 'Hybride warmtepomp', en: 'Hybrid heat pump' } },
      { key: 'chaudiere', label: { fr: 'Remplacement de chaudière', nl: 'Ketel vervangen', en: 'Boiler replacement' } },
      { key: 'ventilation', label: { fr: 'Ventilation (VMC)', nl: 'Ventilatie', en: 'Ventilation' } },
      { key: 'entretien', label: { fr: 'Entretien & dépannage', nl: 'Onderhoud & herstelling', en: 'Maintenance & repair' } },
    ],
    example: {
      fr: 'Remplacer ma chaudière mazout par une pompe à chaleur air-eau, maison 4 façades de 160 m²',
      nl: 'Mijn stookolieketel vervangen door een lucht-waterwarmtepomp, open bebouwing van 160 m²',
      en: 'Replace my oil boiler with an air-to-water heat pump, detached house of 160 m²',
    },
    pitch: {
      fr: 'Air-eau, air-air, géothermie : des installateurs certifiés près de chez toi, qui connaissent les primes de ta région.',
      nl: 'Lucht-water, lucht-lucht, geothermie: gecertificeerde installateurs in je buurt die de premies van je regio kennen.',
      en: 'Air-to-water, air-to-air, geothermal: certified installers near you who know your region’s grants.',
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
    ticket: { fr: '8\u00a0000 – 18\u00a0000\u00a0€', nl: '8.000 – 18.000\u00a0€', en: '€8,000 – 18,000' },
    leadPriceCents: 3500,
  },
  {
    slug: 'bornes-de-recharge',
    universe: 'maison',
    packet: 'pollen',
    name: { fr: 'Bornes de recharge', nl: 'Laadpalen', en: 'EV charging points' },
    short: { fr: 'Borne de recharge', nl: 'Laadpaal', en: 'EV charger' },
    services: [
      { key: 'maison', label: { fr: 'À la maison', nl: 'Thuis', en: 'At home' } },
      { key: 'entreprise', label: { fr: 'Parking d’entreprise / flotte', nl: 'Bedrijfsparking / vloot', en: 'Company car park / fleet' } },
      { key: 'copropriete', label: { fr: 'Copropriété', nl: 'Mede-eigendom', en: 'Residential building' } },
      { key: 'public', label: { fr: 'Recharge publique / commerce', nl: 'Publiek laden / handelszaak', en: 'Public / retail charging' } },
      { key: 'charge-rapide', label: { fr: 'Charge rapide (DC)', nl: 'Snelladers (DC)', en: 'DC fast charging' } },
      { key: 'gestion-charge', label: { fr: 'Répartition de charge & refacturation', nl: 'Load balancing & verrekening', en: 'Load balancing & billing' } },
      { key: 'depannage', label: { fr: 'Entretien & dépannage de bornes', nl: 'Onderhoud & herstelling van laadpalen', en: 'Charger maintenance & repair' } },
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
    ticket: { fr: '1\u00a0500 – 40\u00a0000\u00a0€', nl: '1.500 – 40.000\u00a0€', en: '€1,500 – 40,000' },
    leadPriceCents: 2500,
  },
  {
    slug: 'toiture',
    universe: 'maison',
    packet: 'indigo',
    name: { fr: 'Toiture & isolation du toit', nl: 'Dakwerken & dakisolatie', en: 'Roofing & roof insulation' },
    short: { fr: 'Toiture', nl: 'Dakwerken', en: 'Roofing' },
    services: [
      { key: 'renovation', label: { fr: 'Rénovation complète', nl: 'Volledige renovatie', en: 'Full renovation' } },
      { key: 'reparation', label: { fr: 'Réparation / fuite', nl: 'Herstelling / lek', en: 'Repair / leak' } },
      { key: 'isolation', label: { fr: 'Isolation du toit', nl: 'Dakisolatie', en: 'Roof insulation' } },
      { key: 'toit-plat', label: { fr: 'Toit plat (EPDM, roofing)', nl: 'Plat dak (EPDM, roofing)', en: 'Flat roof (EPDM, felt)' } },
      { key: 'zinguerie', label: { fr: 'Gouttières & zinguerie', nl: 'Dakgoten & zinkwerk', en: 'Gutters & flashing' } },
      { key: 'charpente', label: { fr: 'Charpente', nl: 'Dakgebinte', en: 'Roof structure' } },
      { key: 'fenetre-toit', label: { fr: 'Fenêtres de toit', nl: 'Dakramen', en: 'Roof windows' } },
      { key: 'demoussage', label: { fr: 'Nettoyage & démoussage', nl: 'Dakreiniging & ontmossing', en: 'Cleaning & moss removal' } },
      { key: 'toiture-verte', label: { fr: 'Toiture verte', nl: 'Groendak', en: 'Green roof' } },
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
    ticket: { fr: '15\u00a0000 – 35\u00a0000\u00a0€', nl: '15.000 – 35.000\u00a0€', en: '€15,000 – 35,000' },
    leadPriceCents: 4000,
  },
  {
    slug: 'panneaux-solaires',
    universe: 'maison',
    packet: 'pollen',
    name: { fr: 'Panneaux solaires & batteries', nl: 'Zonnepanelen & thuisbatterijen', en: 'Solar panels & batteries' },
    short: { fr: 'Panneaux solaires', nl: 'Zonnepanelen', en: 'Solar panels' },
    services: [
      { key: 'panneaux', label: { fr: 'Panneaux photovoltaïques', nl: 'Zonnepanelen', en: 'Solar panels' } },
      { key: 'batterie', label: { fr: 'Batterie domestique', nl: 'Thuisbatterij', en: 'Home battery' } },
      { key: 'extension', label: { fr: 'Extension d’une installation', nl: 'Uitbreiding van een installatie', en: 'Extending a system' } },
      { key: 'entretien', label: { fr: 'Entretien, onduleur, dépannage', nl: 'Onderhoud, omvormer, herstelling', en: 'Maintenance, inverter, repair' } },
      { key: 'toit-pro', label: { fr: 'Toit d’entreprise ou d’immeuble', nl: 'Bedrijfs- of appartementsdak', en: 'Commercial or apartment roof' } },
      { key: 'carport', label: { fr: 'Carport solaire', nl: 'Zonnecarport', en: 'Solar carport' } },
      { key: 'nettoyage', label: { fr: 'Nettoyage de panneaux', nl: 'Reiniging van panelen', en: 'Panel cleaning' } },
    ],
    example: {
      fr: '12 panneaux et une batterie de 10 kWh pour ma maison, toit en tuiles orienté sud',
      nl: '12 zonnepanelen en een thuisbatterij van 10 kWh voor mijn woning, pannendak op het zuiden',
      en: '12 panels and a 10 kWh battery for my house, south-facing tiled roof',
    },
    pitch: {
      fr: 'Panneaux, batterie, extension ou dépannage : des installateurs photovoltaïques de ta province, pour comparer les prix et le matériel.',
      nl: 'Panelen, batterij, uitbreiding of herstelling: installateurs van zonnepanelen uit je provincie, om prijzen en materiaal te vergelijken.',
      en: 'Panels, battery, extension or repair: solar installers in your province, so you can compare prices and equipment.',
    },
    questions: [
      {
        key: 'batiment',
        label: { fr: 'Type de bâtiment', nl: 'Type gebouw', en: 'Building type' },
        options: [
          { key: 'maison', label: { fr: 'Maison', nl: 'Woning', en: 'House' } },
          { key: 'immeuble', label: { fr: 'Immeuble à appartements', nl: 'Appartementsgebouw', en: 'Apartment building' } },
          { key: 'pro', label: { fr: 'Bâtiment professionnel', nl: 'Bedrijfsgebouw', en: 'Commercial building' } },
        ],
      },
      {
        key: 'toit',
        label: { fr: 'Type de toit', nl: 'Type dak', en: 'Roof type' },
        options: [
          { key: 'pente', label: { fr: 'Toit en pente', nl: 'Hellend dak', en: 'Pitched roof' } },
          { key: 'plat', label: { fr: 'Toit plat', nl: 'Plat dak', en: 'Flat roof' } },
          { key: 'inconnu', label: { fr: 'Je ne sais pas', nl: 'Weet ik niet', en: 'Not sure' } },
        ],
      },
      {
        key: 'conso',
        label: { fr: 'Consommation d’électricité par an', nl: 'Elektriciteitsverbruik per jaar', en: 'Electricity use per year' },
        options: [
          { key: 'lt3500', label: { fr: 'Moins de 3 500 kWh', nl: 'Minder dan 3 500 kWh', en: 'Under 3,500 kWh' } },
          { key: '3500-7000', label: { fr: '3 500 à 7 000 kWh', nl: '3 500 tot 7 000 kWh', en: '3,500 to 7,000 kWh' } },
          { key: 'gt7000', label: { fr: 'Plus de 7 000 kWh', nl: 'Meer dan 7 000 kWh', en: 'Over 7,000 kWh' } },
          { key: 'inconnu', label: { fr: 'Je ne sais pas', nl: 'Weet ik niet', en: 'Not sure' } },
        ],
      },
      {
        key: 'batterie',
        label: { fr: 'Avec une batterie ?', nl: 'Met een batterij?', en: 'With a battery?' },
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
    ticket: { fr: '5\u00a0000 – 15\u00a0000\u00a0€', nl: '5.000 – 15.000\u00a0€', en: '€5,000 – 15,000' },
    leadPriceCents: 3000,
  },
  {
    slug: 'chassis',
    universe: 'maison',
    packet: 'indigo',
    name: { fr: 'Châssis, portes & fenêtres', nl: 'Ramen & deuren', en: 'Windows & doors' },
    short: { fr: 'Châssis', nl: 'Ramen en deuren', en: 'Windows' },
    services: [
      { key: 'fenetres', label: { fr: 'Remplacement de châssis', nl: 'Ramen vervangen', en: 'Window replacement' } },
      { key: 'porte', label: { fr: 'Porte d’entrée', nl: 'Voordeur', en: 'Front door' } },
      { key: 'baie', label: { fr: 'Baie vitrée ou coulissant', nl: 'Schuifraam', en: 'Sliding or patio door' } },
      { key: 'vitrage', label: { fr: 'Vitrage seul', nl: 'Enkel beglazing', en: 'Glazing only' } },
      { key: 'volets', label: { fr: 'Volets & protections solaires', nl: 'Rolluiken & zonwering', en: 'Shutters & shading' } },
      { key: 'porte-garage', label: { fr: 'Porte de garage', nl: 'Garagepoort', en: 'Garage door' } },
      { key: 'veranda', label: { fr: 'Véranda & pergola', nl: 'Veranda & pergola', en: 'Conservatory & pergola' } },
      { key: 'reparation', label: { fr: 'Réparation & réglage', nl: 'Herstelling & afstelling', en: 'Repair & adjustment' } },
    ],
    example: {
      fr: 'Remplacer 8 châssis en bois simple vitrage par du PVC double vitrage, maison de 1972',
      nl: '8 houten ramen met enkel glas vervangen door pvc met dubbel glas, woning uit 1972',
      en: 'Replace 8 single-glazed wooden windows with double-glazed PVC, house from 1972',
    },
    pitch: {
      fr: 'PVC, aluminium ou bois, double ou triple vitrage, porte d’entrée, volets : des menuisiers de ta province qui mesurent, fabriquent et posent.',
      nl: 'Pvc, aluminium of hout, dubbel of driedubbel glas, voordeur, rolluiken: schrijnwerkers uit je provincie die opmeten, maken en plaatsen.',
      en: 'PVC, aluminium or timber, double or triple glazing, front door, shutters: joiners in your province who measure, build and fit.',
    },
    questions: [
      {
        key: 'nombre',
        label: { fr: 'Nombre de châssis', nl: 'Aantal ramen', en: 'Number of windows' },
        options: [
          { key: '1-3', label: { fr: '1 à 3', nl: '1 tot 3', en: '1 to 3' } },
          { key: '4-8', label: { fr: '4 à 8', nl: '4 tot 8', en: '4 to 8' } },
          { key: '9-15', label: { fr: '9 à 15', nl: '9 tot 15', en: '9 to 15' } },
          { key: 'gt15', label: { fr: 'Plus de 15', nl: 'Meer dan 15', en: 'Over 15' } },
        ],
      },
      {
        key: 'materiau',
        label: { fr: 'Matériau souhaité', nl: 'Gewenst materiaal', en: 'Material wanted' },
        options: [
          { key: 'pvc', label: { fr: 'PVC', nl: 'Pvc', en: 'PVC' } },
          { key: 'alu', label: { fr: 'Aluminium', nl: 'Aluminium', en: 'Aluminium' } },
          { key: 'bois', label: { fr: 'Bois', nl: 'Hout', en: 'Timber' } },
          { key: 'inconnu', label: { fr: 'Je ne sais pas', nl: 'Weet ik niet', en: 'Not sure' } },
        ],
      },
      {
        key: 'vitrage',
        label: { fr: 'Vitrage', nl: 'Beglazing', en: 'Glazing' },
        options: [
          { key: 'double', label: { fr: 'Double vitrage', nl: 'Dubbel glas', en: 'Double glazing' } },
          { key: 'triple', label: { fr: 'Triple vitrage', nl: 'Driedubbel glas', en: 'Triple glazing' } },
          { key: 'inconnu', label: { fr: 'Je ne sais pas', nl: 'Weet ik niet', en: 'Not sure' } },
        ],
      },
      {
        key: 'batiment',
        label: { fr: 'Type de bâtiment', nl: 'Type gebouw', en: 'Building type' },
        options: [
          { key: 'maison', label: { fr: 'Maison', nl: 'Woning', en: 'House' } },
          { key: 'appartement', label: { fr: 'Appartement', nl: 'Appartement', en: 'Flat' } },
          { key: 'pro', label: { fr: 'Bâtiment professionnel', nl: 'Bedrijfsgebouw', en: 'Commercial building' } },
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
    ticket: { fr: '5\u00a0000 – 12\u00a0000\u00a0€', nl: '5.000 – 12.000\u00a0€', en: '€5,000 – 12,000' },
    leadPriceCents: 3000,
  },
  {
    slug: 'isolation-facade',
    universe: 'maison',
    packet: 'leaf',
    name: { fr: 'Isolation & façade', nl: 'Isolatie & gevel', en: 'Insulation & façades' },
    short: { fr: 'Isolation & façade', nl: 'Isolatie & gevel', en: 'Insulation' },
    services: [
      { key: 'murs-ext', label: { fr: 'Isolation des murs par l’extérieur + crépi', nl: 'Buitengevelisolatie + crepi', en: 'External wall insulation + render' } },
      { key: 'murs-creux', label: { fr: 'Isolation des murs creux', nl: 'Spouwmuurisolatie', en: 'Cavity wall insulation' } },
      { key: 'sol', label: { fr: 'Isolation du sol ou de la cave', nl: 'Vloer- of kelderisolatie', en: 'Floor or basement insulation' } },
      { key: 'combles', label: { fr: 'Isolation des combles', nl: 'Zolderisolatie', en: 'Loft insulation' } },
      { key: 'facade', label: { fr: 'Rénovation ou nettoyage de façade', nl: 'Gevelrenovatie of -reiniging', en: 'Façade renovation or cleaning' } },
      { key: 'bardage', label: { fr: 'Bardage', nl: 'Gevelbekleding', en: 'Cladding' } },
      { key: 'humidite', label: { fr: 'Traitement de l’humidité', nl: 'Vochtbestrijding', en: 'Damp treatment' } },
      { key: 'audit', label: { fr: 'Audit énergétique', nl: 'Energieaudit', en: 'Energy audit' } },
    ],
    example: {
      fr: 'Isoler par l’extérieur et crépir les 3 façades de ma maison (environ 150 m² de murs)',
      nl: 'De 3 gevels van mijn woning langs buiten isoleren en bepleisteren (ongeveer 150 m² muur)',
      en: 'Insulate and render the 3 outside walls of my house (about 150 m² of wall)',
    },
    pitch: {
      fr: 'Murs par l’extérieur, murs creux, sol, combles, crépi : des entreprises d’isolation et de façade de ta province, pour un logement qui consomme moins.',
      nl: 'Buitengevel, spouwmuur, vloer, zolder, crepi: isolatie- en gevelbedrijven uit je provincie, voor een woning die minder verbruikt.',
      en: 'External walls, cavity walls, floors, lofts, render: insulation and façade companies in your province, for a home that uses less energy.',
    },
    questions: [
      {
        key: 'batiment',
        label: { fr: 'Type de bâtiment', nl: 'Type gebouw', en: 'Building type' },
        options: [
          { key: 'maison-4f', label: { fr: 'Maison 4 façades', nl: 'Open bebouwing', en: 'Detached house' } },
          { key: 'maison-23f', label: { fr: 'Maison 2 ou 3 façades', nl: 'Rijwoning of halfopen bebouwing', en: 'Terraced or semi-detached house' } },
          { key: 'immeuble', label: { fr: 'Immeuble à appartements', nl: 'Appartementsgebouw', en: 'Apartment building' } },
          { key: 'pro', label: { fr: 'Bâtiment professionnel', nl: 'Bedrijfsgebouw', en: 'Commercial building' } },
        ],
      },
      {
        key: 'surface',
        label: { fr: 'Surface à isoler', nl: 'Te isoleren oppervlakte', en: 'Area to insulate' },
        options: [
          { key: 'lt50', label: { fr: 'Moins de 50 m²', nl: 'Minder dan 50 m²', en: 'Under 50 m²' } },
          { key: '50-100', label: { fr: '50 à 100 m²', nl: '50 tot 100 m²', en: '50 to 100 m²' } },
          { key: '100-200', label: { fr: '100 à 200 m²', nl: '100 tot 200 m²', en: '100 to 200 m²' } },
          { key: 'gt200', label: { fr: 'Plus de 200 m²', nl: 'Meer dan 200 m²', en: 'Over 200 m²' } },
          { key: 'inconnu', label: { fr: 'Je ne sais pas', nl: 'Weet ik niet', en: 'Not sure' } },
        ],
      },
      {
        key: 'annee',
        label: { fr: 'Année de construction', nl: 'Bouwjaar', en: 'Year built' },
        options: [
          { key: 'avant-1945', label: { fr: 'Avant 1945', nl: 'Voor 1945', en: 'Before 1945' } },
          { key: '1945-1985', label: { fr: '1945 à 1985', nl: '1945 tot 1985', en: '1945 to 1985' } },
          { key: 'apres-1985', label: { fr: 'Après 1985', nl: 'Na 1985', en: 'After 1985' } },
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
    ticket: { fr: '8\u00a0000 – 30\u00a0000\u00a0€', nl: '8.000 – 30.000\u00a0€', en: '€8,000 – 30,000' },
    leadPriceCents: 3500,
  },
  {
    slug: 'nettoyage',
    universe: 'entreprises',
    packet: 'indigo',
    name: { fr: 'Nettoyage de bureaux & d’immeubles', nl: 'Schoonmaak van kantoren & gebouwen', en: 'Office & building cleaning' },
    short: { fr: 'Nettoyage', nl: 'Schoonmaak', en: 'Cleaning' },
    services: [
      { key: 'bureaux', label: { fr: 'Bureaux', nl: 'Kantoren', en: 'Offices' } },
      { key: 'communs', label: { fr: 'Parties communes d’immeuble', nl: 'Gemene delen van een gebouw', en: 'Common areas of a building' } },
      { key: 'vitres', label: { fr: 'Lavage de vitres', nl: 'Ramen wassen', en: 'Window cleaning' } },
      { key: 'apres-travaux', label: { fr: 'Nettoyage après travaux', nl: 'Schoonmaak na werken', en: 'After-works cleaning' } },
      { key: 'commerce', label: { fr: 'Commerce, horeca, cabinet', nl: 'Winkel, horeca, praktijk', en: 'Shop, hospitality, practice' } },
      { key: 'industriel', label: { fr: 'Nettoyage industriel & entrepôts', nl: 'Industriële reiniging & magazijnen', en: 'Industrial & warehouse cleaning' } },
      { key: 'sols', label: { fr: 'Moquettes & sols', nl: 'Tapijten & vloeren', en: 'Carpets & floors' } },
      { key: 'desinfection', label: { fr: 'Désinfection', nl: 'Ontsmetting', en: 'Disinfection' } },
    ],
    example: {
      fr: 'Nettoyage de nos bureaux de 250 m² à Liège, deux soirs par semaine, vitres une fois par mois',
      nl: 'Schoonmaak van onze kantoren van 250 m² in Gent, twee avonden per week, ramen één keer per maand',
      en: 'Cleaning of our 250 m² offices in Brussels, two evenings a week, windows once a month',
    },
    pitch: {
      fr: 'Bureaux, parties communes, vitres, fin de chantier : des sociétés de nettoyage de votre province, pour un contrat régulier ou une intervention ponctuelle.',
      nl: 'Kantoren, gemene delen, ramen, na de werken: schoonmaakbedrijven uit uw provincie, voor een vast contract of een eenmalige opdracht.',
      en: 'Offices, common areas, windows, after works: cleaning companies in your province, for a regular contract or a one-off job.',
    },
    questions: [
      {
        key: 'frequence',
        label: { fr: 'Fréquence', nl: 'Frequentie', en: 'Frequency' },
        options: [
          { key: 'ponctuel', label: { fr: 'Une seule fois', nl: 'Eenmalig', en: 'One-off' } },
          { key: 'hebdo', label: { fr: 'Une fois par semaine', nl: 'Eén keer per week', en: 'Once a week' } },
          { key: '2-3-semaine', label: { fr: '2 à 3 fois par semaine', nl: '2 tot 3 keer per week', en: '2 to 3 times a week' } },
          { key: 'quotidien', label: { fr: 'Tous les jours ouvrables', nl: 'Elke werkdag', en: 'Every working day' } },
        ],
      },
      {
        key: 'surface',
        label: { fr: 'Surface à nettoyer', nl: 'Schoon te maken oppervlakte', en: 'Area to clean' },
        options: [
          { key: 'lt100', label: { fr: 'Moins de 100 m²', nl: 'Minder dan 100 m²', en: 'Under 100 m²' } },
          { key: '100-300', label: { fr: '100 à 300 m²', nl: '100 tot 300 m²', en: '100 to 300 m²' } },
          { key: '300-1000', label: { fr: '300 à 1 000 m²', nl: '300 tot 1 000 m²', en: '300 to 1,000 m²' } },
          { key: 'gt1000', label: { fr: 'Plus de 1 000 m²', nl: 'Meer dan 1 000 m²', en: 'Over 1,000 m²' } },
        ],
      },
      {
        key: 'horaire',
        label: { fr: 'Horaire', nl: 'Tijdstip', en: 'Time of day' },
        options: [
          { key: 'journee', label: { fr: 'En journée', nl: 'Overdag', en: 'During the day' } },
          { key: 'hors-heures', label: { fr: 'Tôt le matin ou le soir', nl: 'Vroeg in de ochtend of ’s avonds', en: 'Early morning or evening' } },
          { key: 'indifferent', label: { fr: 'Peu importe', nl: 'Maakt niet uit', en: 'No preference' } },
        ],
      },
    ],
    ticket: { fr: '25 – 40\u00a0€ / heure', nl: '25 – 40\u00a0€ / uur', en: '€25 – 40 / hour' },
    leadPriceCents: 1500,
  },
  {
    slug: 'jardin',
    universe: 'quotidien',
    packet: 'leaf',
    name: { fr: 'Jardins & espaces verts', nl: 'Tuinen & groenonderhoud', en: 'Gardens & grounds' },
    short: { fr: 'Jardin', nl: 'Tuin', en: 'Garden' },
    services: [
      { key: 'entretien', label: { fr: 'Entretien régulier', nl: 'Regelmatig onderhoud', en: 'Regular maintenance' } },
      { key: 'haies', label: { fr: 'Taille de haies & élagage', nl: 'Hagen snoeien & boomverzorging', en: 'Hedge trimming & tree work' } },
      { key: 'amenagement', label: { fr: 'Aménagement de jardin', nl: 'Tuinaanleg', en: 'Landscaping' } },
      { key: 'terrasse', label: { fr: 'Terrasse, allée, clôture', nl: 'Terras, oprit, omheining', en: 'Patio, driveway, fencing' } },
      { key: 'abattage', label: { fr: 'Abattage d’arbres', nl: 'Bomen vellen', en: 'Tree felling' } },
      { key: 'pelouse', label: { fr: 'Pelouse & gazon en rouleaux', nl: 'Gazon & graszoden', en: 'Lawn & turf' } },
      { key: 'arrosage', label: { fr: 'Arrosage automatique', nl: 'Automatische beregening', en: 'Irrigation' } },
      { key: 'deneigement', label: { fr: 'Déneigement & salage', nl: 'Sneeuwruimen & strooien', en: 'Snow clearing & gritting' } },
      { key: 'sapin', label: { fr: 'Sapin de Noël : livraison, installation, plantation', nl: 'Kerstboom: levering, plaatsing, aanplanting', en: 'Christmas tree: delivery, setup, planting' } },
    ],
    servicePriceCents: { sapin: 500 },
    example: {
      fr: 'Entretien des espaces verts de notre copropriété (600 m² de pelouse, haies) d’avril à octobre',
      nl: 'Onderhoud van het groen van onze mede-eigendom (600 m² gazon, hagen) van april tot oktober',
      en: 'Grounds maintenance for our apartment building (600 m² of lawn, hedges) from April to October',
    },
    pitch: {
      fr: 'Entretien à l’année, haies, élagage, aménagement, terrasse : des jardiniers et entrepreneurs de jardin de ta province, pour une maison, une copropriété ou une entreprise.',
      nl: 'Onderhoud het hele jaar, hagen, snoeien, aanleg, terras: tuiniers en tuinaannemers uit je provincie, voor een woning, een mede-eigendom of een bedrijf.',
      en: 'Year-round maintenance, hedges, tree work, landscaping, patios: gardeners and landscapers in your province, for a house, an apartment building or a company.',
    },
    questions: [
      {
        key: 'lieu',
        label: { fr: 'Le terrain', nl: 'Het terrein', en: 'The grounds' },
        options: [
          { key: 'maison', label: { fr: 'Jardin d’une maison', nl: 'Tuin van een woning', en: 'Garden of a house' } },
          { key: 'copropriete', label: { fr: 'Copropriété', nl: 'Mede-eigendom', en: 'Apartment building' } },
          { key: 'entreprise', label: { fr: 'Entreprise ou commerce', nl: 'Bedrijf of handelszaak', en: 'Company or shop' } },
          { key: 'public', label: { fr: 'Commune, école, association', nl: 'Gemeente, school, vereniging', en: 'Municipality, school, non-profit' } },
        ],
      },
      {
        key: 'surface',
        label: { fr: 'Surface du terrain', nl: 'Oppervlakte van het terrein', en: 'Size of the grounds' },
        options: [
          { key: 'lt100', label: { fr: 'Moins de 100 m²', nl: 'Minder dan 100 m²', en: 'Under 100 m²' } },
          { key: '100-500', label: { fr: '100 à 500 m²', nl: '100 tot 500 m²', en: '100 to 500 m²' } },
          { key: '500-2000', label: { fr: '500 à 2 000 m²', nl: '500 tot 2 000 m²', en: '500 to 2,000 m²' } },
          { key: 'gt2000', label: { fr: 'Plus de 2 000 m²', nl: 'Meer dan 2 000 m²', en: 'Over 2,000 m²' } },
        ],
      },
      {
        key: 'frequence',
        label: { fr: 'Fréquence', nl: 'Frequentie', en: 'Frequency' },
        options: [
          { key: 'ponctuel', label: { fr: 'Une seule fois', nl: 'Eenmalig', en: 'One-off' } },
          { key: 'saison', label: { fr: 'Quelques passages par an', nl: 'Enkele beurten per jaar', en: 'A few visits a year' } },
          { key: 'mensuel', label: { fr: 'Chaque mois', nl: 'Elke maand', en: 'Every month' } },
          { key: 'contrat', label: { fr: 'Contrat à l’année', nl: 'Jaarcontract', en: 'Yearly contract' } },
        ],
      },
    ],
    ticket: { fr: '600 – 4\u00a0000\u00a0€ / an', nl: '600 – 4.000\u00a0€ / jaar', en: '€600 – 4,000 / year' },
    leadPriceCents: 1500,
  },
  {
    slug: 'traiteur',
    universe: 'entreprises',
    packet: 'pollen',
    name: { fr: 'Traiteur & petits-déjeuners d’entreprise', nl: 'Catering & bedrijfsontbijt', en: 'Catering & office breakfasts' },
    short: { fr: 'Traiteur', nl: 'Catering', en: 'Catering' },
    services: [
      { key: 'petit-dejeuner', label: { fr: 'Petit-déjeuner & viennoiseries', nl: 'Ontbijt & koffiekoeken', en: 'Breakfast & pastries' } },
      { key: 'lunch', label: { fr: 'Lunch & sandwiches', nl: 'Lunch & broodjes', en: 'Lunch & sandwiches' } },
      { key: 'fruits', label: { fr: 'Fruits & snacks au bureau', nl: 'Fruit & snacks op kantoor', en: 'Office fruit & snacks' } },
      { key: 'evenement', label: { fr: 'Réception, drink, événement', nl: 'Receptie, drink, event', en: 'Reception, drinks, event' } },
      { key: 'patisserie', label: { fr: 'Cookies, pâtisseries & gâteaux', nl: 'Cookies, gebak & taart', en: 'Cookies, pastries & cakes' } },
      { key: 'repas-chauds', label: { fr: 'Repas chauds & buffets', nl: 'Warme maaltijden & buffetten', en: 'Hot meals & buffets' } },
      { key: 'boissons', label: { fr: 'Café & boissons au bureau', nl: 'Koffie & dranken op kantoor', en: 'Office coffee & drinks' } },
    ],
    example: {
      fr: 'Viennoiseries et cookies livrés chaque lundi matin pour 25 personnes, bureaux à Bruxelles',
      nl: 'Koffiekoeken en cookies elke maandagochtend geleverd voor 25 personen, kantoor in Antwerpen',
      en: 'Pastries and cookies delivered every Monday morning for 25 people, offices in Brussels',
    },
    pitch: {
      fr: 'Petit-déjeuner du lundi, lunch d’équipe, fruits au bureau, réception : des boulangers et traiteurs de votre province qui livrent, une fois ou chaque semaine.',
      nl: 'Ontbijt op maandag, teamlunch, fruit op kantoor, receptie: bakkers en cateraars uit uw provincie die leveren, één keer of elke week.',
      en: 'Monday breakfast, team lunch, office fruit, reception: bakers and caterers in your province who deliver, once or every week.',
    },
    questions: [
      {
        key: 'personnes',
        label: { fr: 'Nombre de personnes', nl: 'Aantal personen', en: 'Number of people' },
        options: [
          { key: 'lt10', label: { fr: 'Moins de 10', nl: 'Minder dan 10', en: 'Under 10' } },
          { key: '10-30', label: { fr: '10 à 30', nl: '10 tot 30', en: '10 to 30' } },
          { key: '30-100', label: { fr: '30 à 100', nl: '30 tot 100', en: '30 to 100' } },
          { key: 'gt100', label: { fr: 'Plus de 100', nl: 'Meer dan 100', en: 'Over 100' } },
        ],
      },
      {
        key: 'frequence',
        label: { fr: 'Fréquence', nl: 'Frequentie', en: 'Frequency' },
        options: [
          { key: 'ponctuel', label: { fr: 'Une seule fois', nl: 'Eenmalig', en: 'One-off' } },
          { key: 'mensuel', label: { fr: 'Chaque mois', nl: 'Elke maand', en: 'Every month' } },
          { key: 'hebdo', label: { fr: 'Chaque semaine', nl: 'Elke week', en: 'Every week' } },
          { key: 'quotidien', label: { fr: 'Tous les jours ouvrables', nl: 'Elke werkdag', en: 'Every working day' } },
        ],
      },
      {
        key: 'service',
        label: { fr: 'Livraison', nl: 'Levering', en: 'Delivery' },
        options: [
          { key: 'livraison', label: { fr: 'Livraison seule', nl: 'Enkel levering', en: 'Delivery only' } },
          { key: 'installation', label: { fr: 'Livraison et mise en place', nl: 'Levering en opstelling', en: 'Delivery and set-up' } },
          { key: 'sur-place', label: { fr: 'Avec service sur place', nl: 'Met bediening ter plaatse', en: 'With staff on site' } },
        ],
      },
    ],
    ticket: { fr: '8 – 15\u00a0€ / personne', nl: '8 – 15\u00a0€ / persoon', en: '€8 – 15 / person' },
    leadPriceCents: 1000,
  },
  {
    slug: 'developpement-web',
    universe: 'entreprises',
    packet: 'indigo',
    // Done at a distance: the pro does not have to be in the client's region (see `remote` in catalog.js).
    remote: true,
    name: { fr: 'Sites web & développement', nl: 'Websites & webontwikkeling', en: 'Websites & web development' },
    short: { fr: 'Site web', nl: 'Website', en: 'Website' },
    services: [
      { key: 'site-vitrine', label: { fr: 'Site vitrine', nl: 'Bedrijfswebsite', en: 'Company website' } },
      { key: 'e-commerce', label: { fr: 'Boutique en ligne', nl: 'Webshop', en: 'Online shop' } },
      { key: 'application', label: { fr: 'Application web sur mesure', nl: 'Webapplicatie op maat', en: 'Custom web application' } },
      { key: 'refonte', label: { fr: 'Refonte d’un site existant', nl: 'Vernieuwing van een bestaande site', en: 'Redesign of an existing site' } },
      { key: 'maintenance', label: { fr: 'Maintenance & corrections', nl: 'Onderhoud & fixes', en: 'Maintenance & fixes' } },
      { key: 'seo', label: { fr: 'Référencement (SEO)', nl: 'Vindbaarheid (SEO)', en: 'Search optimisation (SEO)' } },
      { key: 'app-mobile', label: { fr: 'Application mobile', nl: 'Mobiele app', en: 'Mobile app' } },
    ],
    example: {
      fr: 'Site vitrine de 6 pages pour un cabinet de kinésithérapie à Namur, avec prise de rendez-vous en ligne',
      nl: 'Website van 6 pagina’s voor een kinepraktijk in Gent, met online afspraken',
      en: 'Six-page website for a physiotherapy practice in Namur, with online booking',
    },
    pitch: {
      fr: 'Site vitrine, boutique en ligne, application sur mesure, refonte : des développeurs et des agences web qui vous envoient un devis clair. Le travail se fait à distance : s’il n’y a personne dans votre pays, la demande part ailleurs en Europe.',
      nl: 'Bedrijfswebsite, webshop, applicatie op maat, vernieuwing: ontwikkelaars en webbureaus die u een duidelijke offerte bezorgen. Het werk gebeurt op afstand: is er niemand in uw land, dan gaat de aanvraag elders in Europa.',
      en: 'Company website, online shop, custom application, redesign: developers and web agencies who send you a clear quote. The work is done remotely: if nobody is available in your country, the request goes elsewhere in Europe.',
    },
    questions: [
      {
        key: 'taille',
        label: { fr: 'Taille du projet', nl: 'Omvang van het project', en: 'Size of the project' },
        options: [
          { key: 'petit', label: { fr: 'Quelques pages', nl: 'Enkele pagina’s', en: 'A few pages' } },
          { key: 'moyen', label: { fr: '10 à 30 pages ou une boutique', nl: '10 tot 30 pagina’s of een webshop', en: '10 to 30 pages or a shop' } },
          { key: 'grand', label: { fr: 'Plateforme ou application', nl: 'Platform of applicatie', en: 'Platform or application' } },
        ],
      },
      {
        key: 'contenu',
        label: { fr: 'Textes et images', nl: 'Teksten en beelden', en: 'Copy and images' },
        options: [
          { key: 'prets', label: { fr: 'Déjà prêts', nl: 'Al klaar', en: 'Ready' } },
          { key: 'mixte', label: { fr: 'En partie', nl: 'Gedeeltelijk', en: 'Partly' } },
          { key: 'a-faire', label: { fr: 'À créer', nl: 'Nog te maken', en: 'To be created' } },
        ],
      },
      {
        key: 'existant',
        label: { fr: 'Site actuel', nl: 'Huidige site', en: 'Current site' },
        options: [
          { key: 'aucun', label: { fr: 'Pas encore de site', nl: 'Nog geen site', en: 'No site yet' } },
          { key: 'a-refaire', label: { fr: 'Un site à refaire', nl: 'Een site om te vernieuwen', en: 'A site to rebuild' } },
          { key: 'a-ameliorer', label: { fr: 'Un site à améliorer', nl: 'Een site om te verbeteren', en: 'A site to improve' } },
        ],
      },
    ],
    ticket: { fr: '1\u00a0500 – 12\u00a0000\u00a0€', nl: '1.500 – 12.000\u00a0€', en: '€1,500 – 12,000' },
    leadPriceCents: 2500,
  },
  {
    slug: 'serrurerie',
    universe: 'quotidien',
    quick: true,
    packet: 'indigo',
    name: { fr: 'Serrurerie & ouverture de porte', nl: 'Slotenmaker & deuropening', en: 'Locksmith & door opening' },
    short: { fr: 'Serrurier', nl: 'Slotenmaker', en: 'Locksmith' },
    services: [
      { key: 'ouverture', label: { fr: 'Ouverture de porte', nl: 'Deur openen', en: 'Door opening' } },
      { key: 'cylindre', label: { fr: 'Changement de cylindre ou de serrure', nl: 'Cilinder of slot vervangen', en: 'Cylinder or lock replacement' } },
      { key: 'multipoint', label: { fr: 'Serrure 3 points', nl: 'Driepuntsslot', en: 'Multi-point lock' } },
      { key: 'porte-blindee', label: { fr: 'Porte blindée', nl: 'Veiligheidsdeur', en: 'Security door' } },
      { key: 'apres-effraction', label: { fr: 'Remise en état après effraction', nl: 'Herstel na inbraak', en: 'Repair after a break-in' } },
    ],
    example: { fr: 'Porte d’entrée claquée, clés à l’intérieur, maison 2 façades', nl: 'Voordeur dichtgevallen, sleutels binnen, rijwoning', en: 'Front door slammed shut with the keys inside, terraced house' },
    pitch: { fr: 'Porte claquée, clé perdue, serrure à changer après une effraction : des serruriers de ta région, avec leur prix avant de venir.', nl: 'Deur dichtgevallen, sleutel kwijt, slot vervangen na een inbraak: slotenmakers uit je regio, met hun prijs vooraf.', en: 'Door slammed shut, lost key, a lock to replace after a break-in: locksmiths near you, with their price before they come.' },
    questions: [
      {
        key: 'porte',
        label: { fr: 'La porte', nl: 'De deur', en: 'The door' },
        options: [
          { key: 'entree', label: { fr: 'Porte d’entrée de maison', nl: 'Voordeur van een woning', en: 'Front door of a house' } },
          { key: 'appartement', label: { fr: 'Porte d’appartement', nl: 'Appartementsdeur', en: 'Apartment door' } },
          { key: 'garage', label: { fr: 'Garage ou cave', nl: 'Garage of kelder', en: 'Garage or cellar' } },
          { key: 'commerce', label: { fr: 'Commerce ou bureau', nl: 'Winkel of kantoor', en: 'Shop or office' } },
        ],
      },
      {
        key: 'situation',
        label: { fr: 'La situation', nl: 'De situatie', en: 'The situation' },
        options: [
          { key: 'dehors', label: { fr: 'Je suis enfermé dehors', nl: 'Ik sta buitengesloten', en: 'Locked out' } },
          { key: 'cle', label: { fr: 'Clé cassée ou perdue', nl: 'Sleutel gebroken of kwijt', en: 'Key broken or lost' } },
          { key: 'effraction', label: { fr: 'Après une effraction', nl: 'Na een inbraak', en: 'After a break-in' } },
          { key: 'projet', label: { fr: 'Projet, pas urgent', nl: 'Project, niet dringend', en: 'Planned, not urgent' } },
        ],
      },
    ],
    ticket: { fr: '90 – 600\u00a0€', nl: '90 – 600\u00a0€', en: '€90 – 600' },
    leadPriceCents: 1500,
  },
  {
    slug: 'plomberie',
    universe: 'quotidien',
    quick: true,
    packet: 'pollen',
    name: { fr: 'Plomberie & débouchage', nl: 'Loodgieter & ontstopping', en: 'Plumbing & drain unblocking' },
    short: { fr: 'Plombier', nl: 'Loodgieter', en: 'Plumber' },
    services: [
      { key: 'fuite', label: { fr: 'Fuite d’eau', nl: 'Waterlek', en: 'Water leak' } },
      { key: 'debouchage', label: { fr: 'Débouchage (WC, évier, égout)', nl: 'Ontstopping (wc, gootsteen, riool)', en: 'Unblocking (toilet, sink, sewer)' } },
      { key: 'chauffe-eau', label: { fr: 'Chauffe-eau ou boiler', nl: 'Boiler of geiser', en: 'Water heater' } },
      { key: 'sanitaire', label: { fr: 'WC, lavabo, douche à poser', nl: 'Wc, lavabo, douche plaatsen', en: 'Toilet, basin or shower to fit' } },
      { key: 'salle-de-bain', label: { fr: 'Salle de bain à rénover', nl: 'Badkamer renoveren', en: 'Bathroom renovation' } },
      { key: 'canalisation', label: { fr: 'Canalisations à remplacer', nl: 'Leidingen vervangen', en: 'Pipes to replace' } },
    ],
    example: { fr: 'Fuite sous l’évier de la cuisine, l’eau coule dans le meuble', nl: 'Lek onder de gootsteen, het water loopt in de kast', en: 'Leak under the kitchen sink, water running into the cupboard' },
    pitch: { fr: 'Fuite, WC bouché, boiler en panne ou salle de bain à refaire : jusqu’à trois plombiers de ta région te répondent. Une urgence ? Coche-la dans ta demande.', nl: 'Lek, verstopte wc, boiler stuk of badkamer te vernieuwen: tot drie loodgieters uit je regio antwoorden je. Dringend? Vink het aan in je aanvraag.', en: 'A leak, a blocked toilet, a broken water heater or a bathroom to redo: up to three plumbers near you reply. Urgent? Tick it in your request.' },
    questions: [
      {
        key: 'lieu',
        label: { fr: 'Où ?', nl: 'Waar?', en: 'Where?' },
        options: [
          { key: 'maison', label: { fr: 'Maison', nl: 'Woning', en: 'House' } },
          { key: 'appartement', label: { fr: 'Appartement', nl: 'Appartement', en: 'Apartment' } },
          { key: 'commerce', label: { fr: 'Commerce, bureau ou immeuble', nl: 'Winkel, kantoor of gebouw', en: 'Shop, office or building' } },
        ],
      },
      {
        key: 'probleme',
        label: { fr: 'Le problème', nl: 'Het probleem', en: 'The problem' },
        options: [
          { key: 'fuite', label: { fr: 'Ça fuit', nl: 'Er is een lek', en: 'Something is leaking' } },
          { key: 'bouche', label: { fr: 'C’est bouché', nl: 'Het is verstopt', en: 'Something is blocked' } },
          { key: 'eau-chaude', label: { fr: 'Plus d’eau chaude', nl: 'Geen warm water meer', en: 'No hot water' } },
          { key: 'installation', label: { fr: 'Installation ou rénovation', nl: 'Plaatsing of renovatie', en: 'New fitting or renovation' } },
        ],
      },
    ],
    ticket: { fr: '100 – 2\u00a0500\u00a0€', nl: '100 – 2.500\u00a0€', en: '€100 – 2,500' },
    leadPriceCents: 1500,
  },
  {
    slug: 'electricite',
    universe: 'quotidien',
    quick: true,
    packet: 'leaf',
    name: { fr: 'Électricité & dépannage', nl: 'Elektriciteit & herstellingen', en: 'Electrical work & repairs' },
    short: { fr: 'Électricien', nl: 'Elektricien', en: 'Electrician' },
    services: [
      { key: 'panne', label: { fr: 'Panne de courant', nl: 'Stroomstoring', en: 'Power failure' } },
      { key: 'tableau', label: { fr: 'Tableau électrique', nl: 'Zekeringkast', en: 'Fuse box' } },
      { key: 'prises', label: { fr: 'Prises, interrupteurs, éclairage', nl: 'Stopcontacten, schakelaars, verlichting', en: 'Sockets, switches, lighting' } },
      { key: 'conformite', label: { fr: 'Mise en conformité', nl: 'In orde brengen voor de keuring', en: 'Bringing up to standard' } },
      { key: 'renovation', label: { fr: 'Installation complète (rénovation)', nl: 'Volledige installatie (renovatie)', en: 'Full rewiring' } },
      { key: 'domotique', label: { fr: 'Domotique', nl: 'Domotica', en: 'Home automation' } },
      { key: 'illuminations', label: { fr: 'Illuminations de Noël : pose et dépose', nl: 'Kerstverlichting: plaatsen en weghalen', en: 'Christmas lights: put up and take down' } },
    ],
    servicePriceCents: { illuminations: 1000 },
    example: { fr: 'Le différentiel saute dès qu’on allume le four, maison de 1970', nl: 'De verliesstroomschakelaar springt zodra de oven aangaat, woning uit 1970', en: 'The RCD trips as soon as the oven is switched on, house from 1970' },
    pitch: { fr: 'Une panne, des prises à ajouter, un tableau à remplacer ou une installation à mettre en ordre avant une vente : des électriciens de ta région.', nl: 'Een storing, stopcontacten bij te plaatsen, een zekeringkast te vervangen of een installatie in orde te brengen voor een verkoop: elektriciens uit je regio.', en: 'A fault, sockets to add, a fuse box to replace or wiring to bring up to standard before a sale: electricians near you.' },
    questions: [
      {
        key: 'besoin',
        label: { fr: 'Le besoin', nl: 'De vraag', en: 'What you need' },
        options: [
          { key: 'panne', label: { fr: 'Une panne', nl: 'Een storing', en: 'A fault' } },
          { key: 'ajout', label: { fr: 'Ajouter ou déplacer', nl: 'Bijplaatsen of verplaatsen', en: 'Add or move something' } },
          { key: 'conformite', label: { fr: 'Conformité, vente du bien', nl: 'Keuring, verkoop van de woning', en: 'Inspection or sale of the property' } },
          { key: 'renovation', label: { fr: 'Rénovation', nl: 'Renovatie', en: 'Renovation' } },
        ],
      },
      {
        key: 'batiment',
        label: { fr: 'Le bâtiment', nl: 'Het gebouw', en: 'The building' },
        options: [
          { key: 'maison', label: { fr: 'Maison', nl: 'Woning', en: 'House' } },
          { key: 'appartement', label: { fr: 'Appartement', nl: 'Appartement', en: 'Apartment' } },
          { key: 'pro', label: { fr: 'Commerce ou bureau', nl: 'Winkel of kantoor', en: 'Shop or office' } },
        ],
      },
    ],
    ticket: { fr: '150 – 8\u00a0000\u00a0€', nl: '150 – 8.000\u00a0€', en: '€150 – 8,000' },
    leadPriceCents: 1500,
  },
  {
    slug: 'chauffagiste',
    universe: 'quotidien',
    quick: true,
    packet: 'indigo',
    name: { fr: 'Chauffagiste : panne & entretien de chaudière', nl: 'Verwarmingstechnicus: panne & onderhoud van de ketel', en: 'Heating engineer: boiler repair & servicing' },
    short: { fr: 'Chauffagiste', nl: 'Verwarming', en: 'Heating' },
    services: [
      { key: 'panne', label: { fr: 'Chaudière en panne', nl: 'Ketel in panne', en: 'Boiler breakdown' } },
      { key: 'entretien', label: { fr: 'Entretien de chaudière', nl: 'Onderhoud van de ketel', en: 'Boiler servicing' } },
      { key: 'remplacement', label: { fr: 'Remplacer la chaudière', nl: 'Ketel vervangen', en: 'Boiler replacement' } },
      { key: 'radiateurs', label: { fr: 'Radiateurs, purge, vannes', nl: 'Radiatoren, ontluchten, kranen', en: 'Radiators, bleeding, valves' } },
      { key: 'conversion', label: { fr: 'Passer du mazout au gaz', nl: 'Van stookolie naar gas', en: 'Switch from oil to gas' } },
    ],
    example: { fr: 'Chaudière au gaz en sécurité depuis ce matin, plus d’eau chaude', nl: 'Gasketel staat sinds vanochtend in storing, geen warm water meer', en: 'Gas boiler locked out since this morning, no hot water' },
    pitch: { fr: 'Plus de chauffage, entretien à faire ou chaudière à remplacer : des chauffagistes de ta région, pour une maison, un appartement ou un immeuble.', nl: 'Geen verwarming, onderhoud nodig of een ketel te vervangen: verwarmingstechnici uit je regio, voor een woning, een appartement of een gebouw.', en: 'No heating, a service due or a boiler to replace: heating engineers near you, for a house, a flat or a building.' },
    questions: [
      {
        key: 'energie',
        label: { fr: 'La chaudière', nl: 'De ketel', en: 'The boiler' },
        options: [
          { key: 'gaz', label: { fr: 'Gaz', nl: 'Gas', en: 'Gas' } },
          { key: 'mazout', label: { fr: 'Mazout', nl: 'Stookolie', en: 'Heating oil' } },
          { key: 'autre', label: { fr: 'Autre ou je ne sais pas', nl: 'Andere of weet ik niet', en: 'Other or not sure' } },
        ],
      },
      {
        key: 'besoin',
        label: { fr: 'Le besoin', nl: 'De vraag', en: 'What you need' },
        options: [
          { key: 'panne', label: { fr: 'Plus de chauffage', nl: 'Geen verwarming meer', en: 'No heating' } },
          { key: 'entretien', label: { fr: 'Entretien', nl: 'Onderhoud', en: 'Servicing' } },
          { key: 'remplacement', label: { fr: 'Remplacement', nl: 'Vervanging', en: 'Replacement' } },
        ],
      },
    ],
    ticket: { fr: '120 – 6\u00a0000\u00a0€', nl: '120 – 6.000\u00a0€', en: '€120 – 6,000' },
    leadPriceCents: 1500,
  },
  {
    slug: 'demenagement',
    universe: 'quotidien',
    packet: 'pollen',
    name: { fr: 'Déménagement', nl: 'Verhuizen', en: 'Moving' },
    short: { fr: 'Déménagement', nl: 'Verhuizen', en: 'Moving' },
    services: [
      { key: 'complet', label: { fr: 'Déménagement complet', nl: 'Volledige verhuizing', en: 'Full move' } },
      { key: 'transport', label: { fr: 'Transport seul', nl: 'Enkel transport', en: 'Transport only' } },
      { key: 'monte-meubles', label: { fr: 'Lift ou monte-meubles', nl: 'Verhuislift', en: 'Furniture lift' } },
      { key: 'emballage', label: { fr: 'Emballage et cartons', nl: 'Inpakken en dozen', en: 'Packing and boxes' } },
      { key: 'garde-meubles', label: { fr: 'Garde-meubles', nl: 'Opslag', en: 'Storage' } },
      { key: 'bureaux', label: { fr: 'Bureaux ou commerce', nl: 'Kantoor of winkel', en: 'Office or shop' } },
    ],
    example: { fr: 'Déménagement d’un appartement 2 chambres au 3e étage sans ascenseur, fin du mois', nl: 'Verhuis van een appartement met 2 slaapkamers op de 3e verdieping zonder lift, eind van de maand', en: 'Moving a 2-bedroom flat on the 3rd floor with no lift, end of the month' },
    pitch: { fr: 'Un appartement, une maison ou des bureaux : des déménageurs de ta région chiffrent ton déménagement, lift compris si besoin.', nl: 'Een appartement, een woning of een kantoor: verhuizers uit je regio maken een prijs voor je verhuis, verhuislift inbegrepen als het nodig is.', en: 'A flat, a house or an office: movers near you price your move, furniture lift included if needed.' },
    questions: [
      {
        key: 'volume',
        label: { fr: 'Ce qu’il y a à déménager', nl: 'Wat er verhuisd moet worden', en: 'What needs moving' },
        options: [
          { key: 'studio', label: { fr: 'Studio ou 1 chambre', nl: 'Studio of 1 slaapkamer', en: 'Studio or 1 bedroom' } },
          { key: '2-3-ch', label: { fr: '2 ou 3 chambres', nl: '2 of 3 slaapkamers', en: '2 or 3 bedrooms' } },
          { key: 'maison', label: { fr: 'Maison complète', nl: 'Volledige woning', en: 'Whole house' } },
          { key: 'bureaux', label: { fr: 'Bureaux', nl: 'Kantoor', en: 'Offices' } },
        ],
      },
      {
        key: 'distance',
        label: { fr: 'La distance', nl: 'De afstand', en: 'The distance' },
        options: [
          { key: 'ville', label: { fr: 'Même ville', nl: 'Zelfde stad', en: 'Same town' } },
          { key: 'region', label: { fr: 'Même région', nl: 'Zelfde regio', en: 'Same region' } },
          { key: 'pays', label: { fr: 'Ailleurs dans le pays', nl: 'Elders in het land', en: 'Elsewhere in the country' } },
          { key: 'etranger', label: { fr: 'À l’étranger', nl: 'Naar het buitenland', en: 'Abroad' } },
        ],
      },
    ],
    ticket: { fr: '400 – 3\u00a0000\u00a0€', nl: '400 – 3.000\u00a0€', en: '€400 – 3,000' },
    leadPriceCents: 2000,
  },
]

export function findSector(slug: string | undefined): Sector | undefined {
  return SECTORS.find((s) => s.slug === slug)
}

/**
 * Countries YouSeed is open in: the 27 of the European Union, Belgium first, then seven outside it.
 * Keep in sync with COUNTRIES in functions/packages/site/api/catalog.js;
 * « Ouvrir un pays » in docs/strategie.md says what each country still needs.
 */
export const COUNTRIES = [
  { code: 'be', name: { fr: 'Belgique', nl: 'België', en: 'Belgium' } },
  { code: 'fr', name: { fr: 'France', nl: 'Frankrijk', en: 'France' } },
  { code: 'nl', name: { fr: 'Pays-Bas', nl: 'Nederland', en: 'Netherlands' } },
  { code: 'lu', name: { fr: 'Luxembourg', nl: 'Luxemburg', en: 'Luxembourg' } },
  { code: 'de', name: { fr: 'Allemagne', nl: 'Duitsland', en: 'Germany' } },
  { code: 'at', name: { fr: 'Autriche', nl: 'Oostenrijk', en: 'Austria' } },
  { code: 'it', name: { fr: 'Italie', nl: 'Italië', en: 'Italy' } },
  { code: 'es', name: { fr: 'Espagne', nl: 'Spanje', en: 'Spain' } },
  { code: 'pt', name: { fr: 'Portugal', nl: 'Portugal', en: 'Portugal' } },
  { code: 'ie', name: { fr: 'Irlande', nl: 'Ierland', en: 'Ireland' } },
  { code: 'dk', name: { fr: 'Danemark', nl: 'Denemarken', en: 'Denmark' } },
  { code: 'se', name: { fr: 'Suède', nl: 'Zweden', en: 'Sweden' } },
  { code: 'fi', name: { fr: 'Finlande', nl: 'Finland', en: 'Finland' } },
  { code: 'pl', name: { fr: 'Pologne', nl: 'Polen', en: 'Poland' } },
  { code: 'cz', name: { fr: 'Tchéquie', nl: 'Tsjechië', en: 'Czechia' } },
  { code: 'sk', name: { fr: 'Slovaquie', nl: 'Slowakije', en: 'Slovakia' } },
  { code: 'hu', name: { fr: 'Hongrie', nl: 'Hongarije', en: 'Hungary' } },
  { code: 'ro', name: { fr: 'Roumanie', nl: 'Roemenië', en: 'Romania' } },
  { code: 'bg', name: { fr: 'Bulgarie', nl: 'Bulgarije', en: 'Bulgaria' } },
  { code: 'gr', name: { fr: 'Grèce', nl: 'Griekenland', en: 'Greece' } },
  { code: 'hr', name: { fr: 'Croatie', nl: 'Kroatië', en: 'Croatia' } },
  { code: 'si', name: { fr: 'Slovénie', nl: 'Slovenië', en: 'Slovenia' } },
  { code: 'ee', name: { fr: 'Estonie', nl: 'Estland', en: 'Estonia' } },
  { code: 'lv', name: { fr: 'Lettonie', nl: 'Letland', en: 'Latvia' } },
  { code: 'lt', name: { fr: 'Lituanie', nl: 'Litouwen', en: 'Lithuania' } },
  { code: 'cy', name: { fr: 'Chypre', nl: 'Cyprus', en: 'Cyprus' } },
  { code: 'mt', name: { fr: 'Malte', nl: 'Malta', en: 'Malta' } },
  // Outside the EU (4 December 2026): company number checked on its format only, no VIES.
  { code: 'gb', name: { fr: 'Royaume-Uni', nl: 'Verenigd Koninkrijk', en: 'United Kingdom' } },
  { code: 'ch', name: { fr: 'Suisse', nl: 'Zwitserland', en: 'Switzerland' } },
  { code: 'no', name: { fr: 'Norvège', nl: 'Noorwegen', en: 'Norway' } },
  { code: 'is', name: { fr: 'Islande', nl: 'IJsland', en: 'Iceland' } },
  { code: 'us', name: { fr: 'États-Unis', nl: 'Verenigde Staten', en: 'United States' } },
  { code: 'ca', name: { fr: 'Canada', nl: 'Canada', en: 'Canada' } },
  { code: 'au', name: { fr: 'Australie', nl: 'Australië', en: 'Australia' } },
] as const
export type CountryCode = (typeof COUNTRIES)[number]['code']
export const DEFAULT_COUNTRY: CountryCode = 'be'

export interface Region {
  slug: string
  country: CountryCode
  name: Localized
}

/** Same function in catalog.js: a region's slug is its country code plus its name, plain ASCII. */
function slugOf(name: string): string {
  const plain: Record<string, string> = { ł: 'l', Ł: 'l', ø: 'o', Ø: 'o', æ: 'ae', Æ: 'ae', ß: 'ss', đ: 'd', Đ: 'd' }
  return name
    .replace(/[łŁøØæÆßđĐ]/g, (ch) => plain[ch])
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/** A country's regions under their local name; a country with a single region uses its code as slug. */
function local(country: CountryCode, names: string[]): Region[] {
  return names.map((name) => ({ slug: names.length === 1 ? country : `${country}-${slugOf(name)}`, country, name: { fr: name, nl: name, en: name } }))
}

/** Slugs are unique across countries: Belgium keeps its historical ones, the others are prefixed. */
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
  ...local('fr', ['Auvergne-Rhône-Alpes', 'Bourgogne-Franche-Comté', 'Bretagne', 'Centre-Val de Loire', 'Corse', 'Grand Est', 'Hauts-de-France', 'Île-de-France', 'Normandie', 'Nouvelle-Aquitaine', 'Occitanie', 'Pays de la Loire', 'Provence-Alpes-Côte d’Azur', 'Outre-mer']),
  ...local('nl', ['Drenthe', 'Flevoland', 'Friesland', 'Gelderland', 'Groningen', 'Limburg', 'Noord-Brabant', 'Noord-Holland', 'Overijssel', 'Utrecht', 'Zeeland', 'Zuid-Holland']),
  ...local('lu', ['Luxembourg']),
  ...local('de', ['Baden-Württemberg', 'Bayern', 'Berlin', 'Brandenburg', 'Bremen', 'Hamburg', 'Hessen', 'Mecklenburg-Vorpommern', 'Niedersachsen', 'Nordrhein-Westfalen', 'Rheinland-Pfalz', 'Saarland', 'Sachsen', 'Sachsen-Anhalt', 'Schleswig-Holstein', 'Thüringen']),
  ...local('at', ['Burgenland', 'Kärnten', 'Niederösterreich', 'Oberösterreich', 'Salzburg', 'Steiermark', 'Tirol', 'Vorarlberg', 'Wien']),
  ...local('it', ['Abruzzo', 'Basilicata', 'Calabria', 'Campania', 'Emilia-Romagna', 'Friuli-Venezia Giulia', 'Lazio', 'Liguria', 'Lombardia', 'Marche', 'Molise', 'Piemonte', 'Puglia', 'Sardegna', 'Sicilia', 'Toscana', 'Trentino-Alto Adige', 'Umbria', 'Valle d’Aosta', 'Veneto']),
  ...local('es', ['Andalucía', 'Aragón', 'Asturias', 'Illes Balears', 'Canarias', 'Cantabria', 'Castilla-La Mancha', 'Castilla y León', 'Cataluña', 'Comunidad Valenciana', 'Extremadura', 'Galicia', 'La Rioja', 'Comunidad de Madrid', 'Región de Murcia', 'Navarra', 'País Vasco']),
  ...local('pt', ['Norte', 'Centro', 'Lisboa', 'Alentejo', 'Algarve', 'Açores', 'Madeira']),
  ...local('ie', ['Connacht', 'Leinster', 'Munster', 'Ulster (Cavan, Donegal, Monaghan)']),
  ...local('dk', ['Hovedstaden', 'Sjælland', 'Syddanmark', 'Midtjylland', 'Nordjylland']),
  ...local('se', ['Götaland', 'Svealand', 'Norrland']),
  ...local('fi', ['Helsinki-Uusimaa', 'Etelä-Suomi', 'Länsi-Suomi', 'Pohjois- ja Itä-Suomi', 'Åland']),
  ...local('pl', ['Dolnośląskie', 'Kujawsko-Pomorskie', 'Lubelskie', 'Lubuskie', 'Łódzkie', 'Małopolskie', 'Mazowieckie', 'Opolskie', 'Podkarpackie', 'Podlaskie', 'Pomorskie', 'Śląskie', 'Świętokrzyskie', 'Warmińsko-Mazurskie', 'Wielkopolskie', 'Zachodniopomorskie']),
  ...local('cz', ['Praha', 'Středočeský', 'Jihočeský', 'Plzeňský', 'Karlovarský', 'Ústecký', 'Liberecký', 'Královéhradecký', 'Pardubický', 'Vysočina', 'Jihomoravský', 'Olomoucký', 'Zlínský', 'Moravskoslezský']),
  ...local('sk', ['Bratislavský', 'Trnavský', 'Trenčiansky', 'Nitriansky', 'Žilinský', 'Banskobystrický', 'Prešovský', 'Košický']),
  ...local('hu', ['Budapest', 'Pest', 'Közép-Dunántúl', 'Nyugat-Dunántúl', 'Dél-Dunántúl', 'Észak-Magyarország', 'Észak-Alföld', 'Dél-Alföld']),
  ...local('ro', ['Nord-Est', 'Sud-Est', 'Sud-Muntenia', 'Sud-Vest Oltenia', 'Vest', 'Nord-Vest', 'Centru', 'București-Ilfov']),
  ...local('bg', ['Severozapaden', 'Severen tsentralen', 'Severoiztochen', 'Yugoiztochen', 'Yugozapaden', 'Yuzhen tsentralen']),
  ...local('gr', ['Attica', 'Central Greece', 'Central Macedonia', 'Crete', 'Eastern Macedonia and Thrace', 'Epirus', 'Ionian Islands', 'North Aegean', 'Peloponnese', 'South Aegean', 'Thessaly', 'Western Greece', 'Western Macedonia']),
  ...local('hr', ['Panonska Hrvatska', 'Jadranska Hrvatska', 'Grad Zagreb', 'Sjeverna Hrvatska']),
  ...local('si', ['Vzhodna Slovenija', 'Zahodna Slovenija']),
  ...local('ee', ['Eesti']),
  ...local('lv', ['Latvija']),
  ...local('lt', ['Lietuva']),
  ...local('cy', ['Cyprus']),
  ...local('mt', ['Malta']),
  ...local('gb', ['North East', 'North West', 'Yorkshire and the Humber', 'East Midlands', 'West Midlands', 'East of England', 'London', 'South East', 'South West', 'Wales', 'Scotland', 'Northern Ireland']),
  ...local('ch', ['Région lémanique', 'Espace Mittelland', 'Nordwestschweiz', 'Zürich', 'Ostschweiz', 'Zentralschweiz', 'Ticino']),
  ...local('no', ['Oslo', 'Akershus', 'Østfold', 'Buskerud', 'Innlandet', 'Vestfold', 'Telemark', 'Agder', 'Rogaland', 'Vestland', 'Møre og Romsdal', 'Trøndelag', 'Nordland', 'Troms', 'Finnmark']),
  ...local('is', ['Ísland']),
  ...local('us', ['Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware', 'District of Columbia', 'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming']),
  ...local('ca', ['Alberta', 'British Columbia', 'Manitoba', 'New Brunswick', 'Newfoundland and Labrador', 'Nova Scotia', 'Ontario', 'Prince Edward Island', 'Québec', 'Saskatchewan', 'Northwest Territories', 'Nunavut', 'Yukon']),
  ...local('au', ['New South Wales', 'Victoria', 'Queensland', 'Western Australia', 'South Australia', 'Tasmania', 'Australian Capital Territory', 'Northern Territory']),
]

export const regionsOf = (country: string): Region[] => REGIONS.filter((r) => r.country === country)
export const countryOfRegion = (slug: string | undefined): CountryCode => REGIONS.find((r) => r.slug === slug)?.country ?? DEFAULT_COUNTRY

/** The visitor's likely country, from the browser's language tags (fr-FR → France); Belgium otherwise. */
// « en-US » is the default language of browsers everywhere: a far country is guessed only from its own time zone.
// Fuseau principal de chaque pays : un navigateur réglé en en-GB à Bruxelles reste en Belgique.
const ZONE: Record<string, string> = {
  be: 'Europe/Brussels', fr: 'Europe/Paris', nl: 'Europe/Amsterdam', lu: 'Europe/Luxembourg', de: 'Europe/Berlin',
  at: 'Europe/Vienna', it: 'Europe/Rome', es: 'Europe/Madrid', pt: 'Europe/Lisbon', ie: 'Europe/Dublin',
  dk: 'Europe/Copenhagen', se: 'Europe/Stockholm', fi: 'Europe/Helsinki', pl: 'Europe/Warsaw', cz: 'Europe/Prague',
  sk: 'Europe/Bratislava', hu: 'Europe/Budapest', ro: 'Europe/Bucharest', bg: 'Europe/Sofia', gr: 'Europe/Athens',
  hr: 'Europe/Zagreb', si: 'Europe/Ljubljana', ee: 'Europe/Tallinn', lv: 'Europe/Riga', lt: 'Europe/Vilnius',
  cy: 'Asia/Nicosia', mt: 'Europe/Malta', gb: 'Europe/London', ch: 'Europe/Zurich', no: 'Europe/Oslo',
  is: 'Atlantic/Reykjavik', us: 'America/New_York', ca: 'America/Toronto', au: 'Australia/Sydney',
}
const FAR: Partial<Record<CountryCode, string>> = { us: 'America/', ca: 'America/', au: 'Australia/' }

function offsetOf(zone: string, at: Date): number | null {
  try {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(at)
    const n = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0)
    return Math.round((Date.UTC(n('year'), n('month') - 1, n('day'), n('hour'), n('minute')) - at.getTime()) / 60000)
  } catch {
    return null
  }
}

export function guessCountry(): CountryCode {
  let zone = ''
  try {
    zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? ''
  } catch {
    zone = ''
  }
  const now = new Date()
  const here = zone ? offsetOf(zone, now) : null
  const tags = typeof navigator === 'undefined' ? [] : navigator.languages?.length ? navigator.languages : [navigator.language]
  const byZone = Object.keys(ZONE).find((code) => ZONE[code] === zone && COUNTRIES.some((c) => c.code === code)) as CountryCode | undefined
  for (const tag of tags) {
    const [lang = '', part = ''] = tag.toLowerCase().split('-')
    const region = part
    const found = COUNTRIES.find((c) => c.code === (region === 'el' ? 'gr' : region))
    if (!found || !zone.startsWith(FAR[found.code] ?? '')) continue
    // A language's home country (fr-FR, nl-NL, de-DE, en-GB, en-US…) is what most phones say by default: the clock's
    // country wins over it (fr-FR set on Brussels: Belgium). A chosen one (fr-BE, nl-BE, de-CH) still wins over the clock.
    if (byZone && byZone !== found.code && (lang === region || lang === 'en')) return byZone
    // La langue dit le pays seulement si l'heure du navigateur est celle de ce pays (fr-BE réglé sur Paris : Belgique ; en-GB à Bruxelles : non).
    const there = ZONE[found.code] ? offsetOf(ZONE[found.code], now) : null
    if (here === null || there === null || here === there) return found.code
  }
  return byZone ?? DEFAULT_COUNTRY
}

export const REQUESTER_TYPES = ['particulier', 'entreprise', 'public', 'association'] as const
export type RequesterType = (typeof REQUESTER_TYPES)[number]

export const TIMINGS = ['urgent', 'month', 'quarter', 'later'] as const
export type Timing = (typeof TIMINGS)[number]

/** 1 € top-up shown only to an account marked for testing — keep in sync with TEST_PACK in catalog.js. */
export const TEST_PACK = { id: 'essai', payCents: 100, creditCents: 100 } as const

/** Wallet top-ups for pros — keep in sync with PACKS in functions/packages/site/api/catalog.js. */
export const PACKS = [
  { id: 'graine', payCents: 15000, creditCents: 15000 },
  { id: 'pousse', payCents: 40000, creditCents: 44000, highlight: true },
  { id: 'arbre', payCents: 100000, creditCents: 120000 },
] as const

/** Free contacts given to a pro when their account is activated. */
export const WELCOME_LEADS = 2

/** What a pro pays for a visit on site the client agreed to (excl. VAT). Same value in catalog.js. */
export const VISIT_CENTS = 1000

/** A request is shared with at most this many pros. */
export const MAX_PROS_PER_REQUEST = 3

/**
 * Commission on a quote the client accepts through YouSeed, in basis points of
 * its amount excl. VAT (500 = 5 %). Keep in sync with catalog.js.
 */
/**
 * Price of a contact per country, in percent of the Belgian price of the sector
 * and rounded to the euro (five steps that follow Eurostat's 2025 price levels).
 * Same table as COUNTRY_PRICE_PCT in functions/packages/site/api/catalog.js.
 */
const COUNTRY_PRICE_PCT: Record<CountryCode, number> = {
  dk: 120, ie: 120, lu: 120,
  be: 100, se: 100, fi: 100, nl: 100, at: 100, de: 100, fr: 100,
  it: 85, ee: 85, es: 85, cy: 85, mt: 85, si: 85, cz: 85, gr: 85, pt: 85,
  lv: 70, lt: 70, sk: 70, hr: 70, hu: 70,
  pl: 60, ro: 60, bg: 60,
  ch: 120, no: 120, is: 120,
  gb: 100, us: 100, ca: 100, au: 100,
}
export function leadPriceFor(sector: Sector, country: CountryCode, services?: string[]): number {
  if (services?.length && services.every((k) => FREE_REQUEST_SERVICES.includes(k)) && Date.now() < SEASON_FREE_UNTIL) return 0
  const special = sector.servicePriceCents ?? {}
  const base = services?.length && services.every((k) => special[k]) ? Math.max(...services.map((k) => special[k])) : sector.leadPriceCents
  return Math.round((base * (COUNTRY_PRICE_PCT[country] ?? 100)) / 10000) * 100
}

export const COMMISSION_BP = 500

/** Rates a pro may choose: the base one, or a higher one that puts him first when requests are handed out. Same list in catalog.js. */
export const COMMISSION_STEPS_BP = [500, 700, 1000, 1500]

/** The top rate is the « au succès » formula: no contact fee, the commission only. Same value in catalog.js. */
export const COMMISSION_SUCCESS_BP = 1500

/** Days a pro has to pay a commission before new requests stop arriving. */
export const COMMISSION_DUE_DAYS = 14

/** "5 %", "2,5 %" — the commission as shown to pros. */
export function commissionLabel(locale: string, bp: number = COMMISSION_BP): string {
  const rate = new Intl.NumberFormat(locale === 'nl' ? 'nl-BE' : locale === 'en' ? 'en-BE' : 'fr-BE', { maximumFractionDigits: 2 }).format(bp / 100)
  return `${rate}\u00a0%`
}

export function euros(cents: number, locale: string): string {
  return new Intl.NumberFormat(locale === 'nl' ? 'nl-BE' : locale === 'en' ? 'en-BE' : 'fr-BE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100)
}
