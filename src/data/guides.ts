import type { Localized } from '../i18n/types'

/**
 * Guides (/guides/:slug): one page per real question people type before they look for a pro — a price, a breakdown,
 * a rule. This index (titles, trade, need) is in the main file; each guide's text is its own file, downloaded only
 * by who opens it (src/content/guides/<slug>.ts, in the three languages).
 */
export type GuideKind = 'price' | 'problem' | 'rules'

export interface Guide {
  slug: string
  kind: GuideKind
  /** The trade and need the request form opens on. */
  sector: string
  service: string
  /** Other trades whose pages link here too. */
  also?: readonly string[]
  /** Organisations are the readers: the page says « vous ». */
  formal?: boolean
  /** The question, as the page's title and the text of every link to it. */
  title: Localized
}

/** Day the figures and rules were last checked against their sources (shown on the page, sent to search engines). */
export const GUIDES_CHECKED = '2026-12-21'

const ENERGY = ['pompe-a-chaleur', 'toiture', 'chassis', 'isolation-facade'] as const

export const GUIDES: readonly Guide[] = [
  { slug: 'prix-plombier', kind: 'price', sector: 'plomberie', service: 'fuite', title: { fr: 'Prix d’un plombier en Belgique', nl: 'Wat kost een loodgieter in België?', en: 'What does a plumber cost in Belgium?' } },
  { slug: 'prix-debouchage', kind: 'price', sector: 'plomberie', service: 'debouchage', title: { fr: 'Prix d’un débouchage : évier, WC, canalisation', nl: 'Prijs ontstopping: gootsteen, wc, riolering', en: 'Unblocking a sink, toilet or drain: prices' } },
  { slug: 'plus-d-eau-chaude', kind: 'problem', sector: 'plomberie', service: 'chauffe-eau', also: ['chauffagiste'], title: { fr: 'Plus d’eau chaude : que vérifier ?', nl: 'Geen warm water: wat controleren?', en: 'No hot water: what to check' } },
  { slug: 'prix-serrurier', kind: 'price', sector: 'serrurerie', service: 'ouverture', title: { fr: 'Prix d’un serrurier en Belgique', nl: 'Wat kost een slotenmaker in België?', en: 'What does a locksmith cost in Belgium?' } },
  { slug: 'prix-electricien', kind: 'price', sector: 'electricite', service: 'tableau', title: { fr: 'Prix d’un électricien en Belgique', nl: 'Wat kost een elektricien in België?', en: 'What does an electrician cost in Belgium?' } },
  { slug: 'disjoncteur-qui-saute', kind: 'problem', sector: 'electricite', service: 'panne', title: { fr: 'Disjoncteur ou différentiel qui saute : que faire ?', nl: 'Zekering of verliesstroomschakelaar springt: wat nu?', en: 'Breaker or RCD keeps tripping: what to do' } },
  { slug: 'controle-electrique-vente-maison', kind: 'rules', sector: 'electricite', service: 'conformite', title: { fr: 'Contrôle électrique pour vendre une maison', nl: 'Elektrische keuring bij de verkoop van een woning', en: 'Electrical inspection when selling a home' } },
  { slug: 'entretien-chaudiere-obligatoire', kind: 'rules', sector: 'chauffagiste', service: 'entretien', title: { fr: 'Entretien de chaudière : obligatoire tous les combien ?', nl: 'Onderhoud verwarmingsketel: hoe vaak verplicht?', en: 'Boiler servicing in Belgium: how often is it required?' } },
  { slug: 'prix-chaudiere', kind: 'price', sector: 'chauffagiste', service: 'remplacement', title: { fr: 'Prix du remplacement d’une chaudière', nl: 'Verwarmingsketel vervangen: prijs', en: 'Boiler replacement: prices in Belgium' } },
  { slug: 'radiateur-froid', kind: 'problem', sector: 'chauffagiste', service: 'radiateurs', title: { fr: 'Radiateur froid : les causes et quoi faire', nl: 'Radiator blijft koud: oorzaken en oplossingen', en: 'Cold radiator: causes and what to do' } },
  { slug: 'prix-demenagement', kind: 'price', sector: 'demenagement', service: 'complet', title: { fr: 'Prix d’un déménagement en Belgique', nl: 'Wat kost een verhuis in België?', en: 'What does moving house cost in Belgium?' } },
  { slug: 'fuite-toiture', kind: 'problem', sector: 'toiture', service: 'reparation', title: { fr: 'Fuite de toiture : que faire, et combien ça coûte', nl: 'Daklek: wat doen, en wat kost het', en: 'Roof leak: what to do and what it costs' } },
  { slug: 'prix-renovation-toiture', kind: 'price', sector: 'toiture', service: 'renovation', title: { fr: 'Prix d’une toiture au m²', nl: 'Prijs van een dak per m²', en: 'Roof renovation: price per m²' } },
  { slug: 'prix-isolation-toiture', kind: 'price', sector: 'toiture', service: 'isolation', also: ['isolation-facade'], title: { fr: 'Prix de l’isolation du toit au m²', nl: 'Prijs dakisolatie per m²', en: 'Roof insulation: price per m²' } },
  { slug: 'prix-panneaux-solaires', kind: 'price', sector: 'panneaux-solaires', service: 'panneaux', title: { fr: 'Prix des panneaux solaires en Belgique', nl: 'Prijs van zonnepanelen in België', en: 'Solar panel prices in Belgium' } },
  { slug: 'batterie-domestique', kind: 'price', sector: 'panneaux-solaires', service: 'batterie', title: { fr: 'Batterie domestique : prix, et est-ce que ça vaut le coup ?', nl: 'Thuisbatterij: prijs, en is het de moeite?', en: 'Home battery: price, and is it worth it?' } },
  { slug: 'prix-pompe-a-chaleur', kind: 'price', sector: 'pompe-a-chaleur', service: 'pac-air-eau', also: ['chauffagiste'], title: { fr: 'Prix d’une pompe à chaleur en Belgique', nl: 'Prijs van een warmtepomp in België', en: 'Heat pump prices in Belgium' } },
  { slug: 'pompe-a-chaleur-maison-ancienne', kind: 'problem', sector: 'pompe-a-chaleur', service: 'pac-air-eau', title: { fr: 'Pompe à chaleur dans une maison ancienne : possible ?', nl: 'Warmtepomp in een oude woning: kan dat?', en: 'A heat pump in an older house: does it work?' } },
  { slug: 'prix-borne-de-recharge', kind: 'price', sector: 'bornes-de-recharge', service: 'maison', title: { fr: 'Prix d’une borne de recharge à domicile', nl: 'Prijs van een laadpaal thuis', en: 'Home EV charger: prices in Belgium' } },
  { slug: 'prix-chassis', kind: 'price', sector: 'chassis', service: 'fenetres', title: { fr: 'Prix des châssis : PVC, aluminium ou bois', nl: 'Prijs van ramen: pvc, aluminium of hout', en: 'Window prices: PVC, aluminium or timber' } },
  { slug: 'condensation-fenetres', kind: 'problem', sector: 'chassis', service: 'vitrage', title: { fr: 'Buée sur les fenêtres : d’où ça vient et que faire', nl: 'Condens op de ramen: oorzaak en oplossing', en: 'Condensation on windows: causes and fixes' } },
  { slug: 'prix-isolation-facade', kind: 'price', sector: 'isolation-facade', service: 'murs-ext', title: { fr: 'Prix de l’isolation des murs : façade ou murs creux', nl: 'Prijs muurisolatie: buitengevel of spouwmuur', en: 'Wall insulation prices: external or cavity' } },
  { slug: 'murs-humides', kind: 'problem', sector: 'isolation-facade', service: 'humidite', title: { fr: 'Mur humide : trouver la cause et le bon traitement', nl: 'Vochtige muur: oorzaak en juiste behandeling', en: 'Damp wall: find the cause and the right treatment' } },
  { slug: 'primes-renovation', kind: 'rules', sector: 'isolation-facade', service: 'audit', also: ENERGY, title: { fr: 'Primes rénovation : ce qui existe encore dans ta Région', nl: 'Renovatiepremies: wat bestaat er nog in jouw gewest?', en: 'Renovation grants in Belgium: what is left in each Region' } },
  { slug: 'tva-6-travaux', kind: 'rules', sector: 'chassis', service: 'fenetres', also: [...ENERGY, 'electricite', 'plomberie', 'panneaux-solaires', 'bornes-de-recharge', 'chauffagiste'], title: { fr: 'TVA à 6 % sur les travaux : qui y a droit ?', nl: 'Renoveren met 6 % btw: wie heeft er recht op?', en: '6% VAT on building work: who qualifies?' } },
  { slug: 'abattre-un-arbre', kind: 'rules', sector: 'jardin', service: 'abattage', title: { fr: 'Abattre un arbre : permis et prix', nl: 'Een boom kappen: vergunning en prijs', en: 'Felling a tree: permit and price' } },
  { slug: 'prix-jardinier', kind: 'price', sector: 'jardin', service: 'entretien', title: { fr: 'Prix d’un jardinier : tonte, haie, contrat à l’année', nl: 'Wat kost een tuinman: gras, haag, jaarcontract', en: 'Gardener prices: lawn, hedge, yearly contract' } },
  { slug: 'prix-nettoyage-bureaux', kind: 'price', sector: 'nettoyage', service: 'bureaux', formal: true, title: { fr: 'Prix du nettoyage de bureaux', nl: 'Prijs voor kantoorschoonmaak', en: 'Office cleaning: prices in Belgium' } },
  { slug: 'prix-traiteur-entreprise', kind: 'price', sector: 'traiteur', service: 'petit-dejeuner', formal: true, title: { fr: 'Petit-déjeuner et lunch d’entreprise : quel budget ?', nl: 'Bedrijfsontbijt en lunch: welk budget?', en: 'Company breakfast and lunch: what budget?' } },
  { slug: 'prix-site-web', kind: 'price', sector: 'developpement-web', service: 'site-vitrine', formal: true, title: { fr: 'Prix d’un site web en Belgique', nl: 'Wat kost een website in België?', en: 'What does a website cost in Belgium?' } },
]

export const findGuide = (slug?: string) => GUIDES.find((g) => g.slug === slug)

/** The guides a trade's pages link to: its own first, then the shared ones (grants, VAT). */
export const guidesOf = (sector: string) => [
  ...GUIDES.filter((g) => g.sector === sector),
  ...GUIDES.filter((g) => g.sector !== sector && g.also?.includes(sector)),
]
