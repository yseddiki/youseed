import type { Localized, Translatable } from '../i18n/types'

/**
 * Markets YouSeed covers: three high-ticket building trades where demand
 * outruns supply, then three recurring office services (fruit, bakery, coffee).
 * Slugs are canonical (sent by the forms, validated by the API):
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
  /** Typical project value, shown to reassure pros (euros). Localized when it carries words (« / an »). */
  ticket: Translatable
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
  // Office services: recurring supply for companies (B2B), smaller tickets.
  {
    slug: 'fruits-au-bureau',
    packet: 'leaf',
    name: { fr: 'Fruits frais au bureau', nl: 'Vers fruit op kantoor', en: 'Fresh fruit at the office' },
    short: { fr: 'Fruits au bureau', nl: 'Fruit op kantoor', en: 'Office fruit' },
    services: [
      { key: 'panier-hebdo', label: { fr: 'Panier livré chaque semaine', nl: 'Wekelijkse fruitmand', en: 'Weekly basket' } },
      { key: 'ponctuel', label: { fr: 'Livraison ponctuelle (réunion, événement)', nl: 'Eenmalige levering (vergadering, event)', en: 'One-off delivery (meeting, event)' } },
      { key: 'bio-local', label: { fr: 'Fruits bio ou locaux', nl: 'Bio- of lokaal fruit', en: 'Organic or local fruit' } },
      { key: 'snacks-sains', label: { fr: 'Snacks sains & légumes', nl: 'Gezonde snacks & groenten', en: 'Healthy snacks & veggies' } },
    ],
    example: {
      fr: 'Deux paniers de 8 kg par semaine pour nos 20 employés à Namur, livrés le lundi',
      nl: 'Twee fruitmanden van 8 kg per week voor onze 20 medewerkers in Namen, levering op maandag',
      en: 'Two 8 kg baskets a week for our 20 staff in Namur, delivered on Mondays',
    },
    pitch: {
      fr: 'Des paniers de fruits frais livrés au bureau : des fournisseurs de ta province, qui s’adaptent à la taille de l’équipe et au rythme voulu.',
      nl: 'Verse fruitmanden op kantoor geleverd: leveranciers uit je provincie die zich aanpassen aan de grootte van je team en het ritme dat je wilt.',
      en: 'Fresh fruit baskets delivered to the office: suppliers in your province who fit your team size and the rhythm you want.',
    },
    questions: [
      {
        key: 'personnes',
        label: { fr: 'Personnes sur place', nl: 'Aantal personen ter plaatse', en: 'People on site' },
        options: [
          { key: 'lt10', label: { fr: 'Moins de 10', nl: 'Minder dan 10', en: 'Under 10' } },
          { key: '10-25', label: { fr: '10 à 25', nl: '10 tot 25', en: '10 to 25' } },
          { key: '25-50', label: { fr: '25 à 50', nl: '25 tot 50', en: '25 to 50' } },
          { key: '50-100', label: { fr: '50 à 100', nl: '50 tot 100', en: '50 to 100' } },
          { key: 'gt100', label: { fr: 'Plus de 100', nl: 'Meer dan 100', en: 'Over 100' } },
        ],
      },
      {
        key: 'frequence',
        label: { fr: 'Fréquence de livraison', nl: 'Leveringsfrequentie', en: 'Delivery frequency' },
        options: [
          { key: 'plusieurs-semaine', label: { fr: 'Plusieurs fois par semaine', nl: 'Meerdere keren per week', en: 'Several times a week' } },
          { key: 'hebdo', label: { fr: 'Une fois par semaine', nl: 'Eén keer per week', en: 'Once a week' } },
          { key: 'quinzaine', label: { fr: 'Toutes les deux semaines', nl: 'Om de twee weken', en: 'Every two weeks' } },
          { key: 'ponctuel', label: { fr: 'Une seule fois', nl: 'Eenmalig', en: 'Just once' } },
        ],
      },
      {
        key: 'sites',
        label: { fr: 'Adresses de livraison', nl: 'Leveradressen', en: 'Delivery addresses' },
        options: [
          { key: '1', label: { fr: 'Une seule', nl: 'Eén', en: 'One' } },
          { key: '2-5', label: { fr: '2 à 5', nl: '2 tot 5', en: '2 to 5' } },
          { key: 'gt5', label: { fr: 'Plus de 5', nl: 'Meer dan 5', en: 'Over 5' } },
        ],
      },
    ],
    ticket: { fr: '1 000 – 5 000 € / an', nl: '1 000 – 5 000 € / jaar', en: '€1,000 – 5,000 / year' },
    leadPriceCents: 1500,
  },
  {
    slug: 'boulangerie-du-matin',
    packet: 'pollen',
    name: { fr: 'Boulangerie & petits-déjeuners livrés', nl: 'Bakker & ontbijtlevering', en: 'Bakery & breakfast delivery' },
    short: { fr: 'Boulangerie du matin', nl: 'Ochtendbakker', en: 'Morning bakery' },
    services: [
      { key: 'petit-dejeuner-reunion', label: { fr: 'Petit-déjeuner de réunion', nl: 'Ontbijt voor een vergadering', en: 'Meeting breakfast' } },
      { key: 'livraison-reguliere', label: { fr: 'Viennoiseries livrées chaque semaine', nl: 'Wekelijkse levering koffiekoeken', en: 'Weekly pastry delivery' } },
      { key: 'horeca', label: { fr: 'Pain pour hôtel, B&B ou café', nl: 'Brood voor hotel, B&B of café', en: 'Bread for a hotel, B&B or café' } },
      { key: 'evenement', label: { fr: 'Événement ou séminaire', nl: 'Event of seminarie', en: 'Event or seminar' } },
    ],
    example: {
      fr: 'Croissants et pains au chocolat pour 30 personnes, chaque vendredi à 8 h, à Ixelles',
      nl: 'Koffiekoeken voor 30 personen, elke vrijdag om 8 uur, in Elsene',
      en: 'Croissants and pains au chocolat for 30 people, every Friday at 8 am, in Ixelles',
    },
    pitch: {
      fr: 'Viennoiseries pour la réunion de 8 h, pain frais pour ton hôtel ou ton B&B : des boulangers qui livrent tôt, près de chez toi.',
      nl: 'Koffiekoeken voor de vergadering van 8 uur, vers brood voor je hotel of B&B: bakkers die vroeg leveren, in je buurt.',
      en: 'Pastries for the 8 am meeting, fresh bread for your hotel or B&B: bakers who deliver early, near you.',
    },
    questions: [
      {
        key: 'personnes',
        label: { fr: 'Nombre de personnes', nl: 'Aantal personen', en: 'Number of people' },
        options: [
          { key: 'lt10', label: { fr: 'Moins de 10', nl: 'Minder dan 10', en: 'Under 10' } },
          { key: '10-25', label: { fr: '10 à 25', nl: '10 tot 25', en: '10 to 25' } },
          { key: '25-50', label: { fr: '25 à 50', nl: '25 tot 50', en: '25 to 50' } },
          { key: '50-100', label: { fr: '50 à 100', nl: '50 tot 100', en: '50 to 100' } },
          { key: 'gt100', label: { fr: 'Plus de 100', nl: 'Meer dan 100', en: 'Over 100' } },
        ],
      },
      {
        key: 'frequence',
        label: { fr: 'Fréquence', nl: 'Frequentie', en: 'Frequency' },
        options: [
          { key: 'quotidien', label: { fr: 'Tous les jours', nl: 'Elke dag', en: 'Every day' } },
          { key: 'hebdo', label: { fr: 'Chaque semaine', nl: 'Elke week', en: 'Every week' } },
          { key: 'mensuel', label: { fr: 'Chaque mois', nl: 'Elke maand', en: 'Every month' } },
          { key: 'ponctuel', label: { fr: 'Une seule fois', nl: 'Eenmalig', en: 'Just once' } },
        ],
      },
      {
        key: 'heure',
        label: { fr: 'Livraison souhaitée', nl: 'Gewenste levering', en: 'Delivery time' },
        options: [
          { key: 'avant-7h', label: { fr: 'Avant 7 h', nl: 'Voor 7 uur', en: 'Before 7 am' } },
          { key: '7h-9h', label: { fr: 'Entre 7 h et 9 h', nl: 'Tussen 7 en 9 uur', en: 'Between 7 and 9 am' } },
          { key: 'apres-9h', label: { fr: 'Après 9 h', nl: 'Na 9 uur', en: 'After 9 am' } },
        ],
      },
    ],
    ticket: { fr: '150 € – 15 000 € / an', nl: '150 € – 15 000 € / jaar', en: '€150 – 15,000 / year' },
    leadPriceCents: 1200,
  },
  {
    slug: 'cafe-entreprise',
    packet: 'indigo',
    name: { fr: 'Café en entreprise', nl: 'Koffieservice voor bedrijven', en: 'Office coffee service' },
    short: { fr: 'Café au bureau', nl: 'Koffie op kantoor', en: 'Office coffee' },
    services: [
      { key: 'machine', label: { fr: 'Machine à café (location ou achat)', nl: 'Koffiemachine (huur of aankoop)', en: 'Coffee machine (rent or buy)' } },
      { key: 'full-service', label: { fr: 'Service complet : café, entretien, réassort', nl: 'Volledige service: koffie, onderhoud, bijvullen', en: 'Full service: coffee, upkeep, restocking' } },
      { key: 'distributeur', label: { fr: 'Distributeur de boissons et snacks', nl: 'Drank- en snackautomaat', en: 'Drinks and snack vending' } },
      { key: 'fontaine', label: { fr: 'Fontaine à eau', nl: 'Waterfontein', en: 'Water cooler' } },
    ],
    example: {
      fr: 'Une machine à grains avec lait frais pour 40 personnes, café et entretien compris, à Wavre',
      nl: 'Een bonenmachine met verse melk voor 40 personen, koffie en onderhoud inbegrepen, in Waver',
      en: 'A bean-to-cup machine with fresh milk for 40 people, coffee and upkeep included, in Wavre',
    },
    pitch: {
      fr: 'Machine à grains, service complet, distributeur, fontaine à eau : des fournisseurs qui installent, entretiennent et réapprovisionnent ton bureau.',
      nl: 'Bonenmachine, volledige service, automaat, waterfontein: leveranciers die je kantoor uitrusten, onderhouden en bevoorraden.',
      en: 'Bean-to-cup machines, full service, vending, water coolers: suppliers who install, maintain and restock your office.',
    },
    questions: [
      {
        key: 'personnes',
        label: { fr: 'Personnes sur place', nl: 'Aantal personen ter plaatse', en: 'People on site' },
        options: [
          { key: 'lt10', label: { fr: 'Moins de 10', nl: 'Minder dan 10', en: 'Under 10' } },
          { key: '10-25', label: { fr: '10 à 25', nl: '10 tot 25', en: '10 to 25' } },
          { key: '25-50', label: { fr: '25 à 50', nl: '25 tot 50', en: '25 to 50' } },
          { key: '50-100', label: { fr: '50 à 100', nl: '50 tot 100', en: '50 to 100' } },
          { key: 'gt100', label: { fr: 'Plus de 100', nl: 'Meer dan 100', en: 'Over 100' } },
        ],
      },
      {
        key: 'tasses',
        label: { fr: 'Tasses par jour', nl: 'Kopjes per dag', en: 'Cups a day' },
        options: [
          { key: 'lt25', label: { fr: 'Moins de 25', nl: 'Minder dan 25', en: 'Under 25' } },
          { key: '25-100', label: { fr: '25 à 100', nl: '25 tot 100', en: '25 to 100' } },
          { key: '100-300', label: { fr: '100 à 300', nl: '100 tot 300', en: '100 to 300' } },
          { key: 'gt300', label: { fr: 'Plus de 300', nl: 'Meer dan 300', en: 'Over 300' } },
        ],
      },
      {
        key: 'formule',
        label: { fr: 'Formule souhaitée', nl: 'Gewenste formule', en: 'Preferred deal' },
        options: [
          { key: 'location', label: { fr: 'Location', nl: 'Huur', en: 'Rental' } },
          { key: 'achat', label: { fr: 'Achat', nl: 'Aankoop', en: 'Purchase' } },
          { key: 'tout-compris', label: { fr: 'Tout compris (café inclus)', nl: 'All-in (koffie inbegrepen)', en: 'All-inclusive (coffee included)' } },
          { key: 'inconnu', label: { fr: 'Je ne sais pas', nl: 'Weet ik niet', en: 'Not sure' } },
        ],
      },
    ],
    ticket: { fr: '1 500 – 10 000 € / an', nl: '1 500 – 10 000 € / jaar', en: '€1,500 – 10,000 / year' },
    leadPriceCents: 2500,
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
