import type { Localized } from '../i18n/types'

/**
 * What the Region changes for a trade (rules, support), shown on its province pages: Belgian Regions make their own
 * energy, housing and planning rules. Checked with the guides (GUIDES_CHECKED), which give the detail and sources.
 */
type Region = 'bxl' | 'wal' | 'vla'

const REGION_OF: Record<string, Region> = {
  bruxelles: 'bxl',
  'brabant-wallon': 'wal',
  hainaut: 'wal',
  liege: 'wal',
  luxembourg: 'wal',
  namur: 'wal',
  'vlaams-brabant': 'vla',
  antwerpen: 'vla',
  limburg: 'vla',
  'oost-vlaanderen': 'vla',
  'west-vlaanderen': 'vla',
}

export const REGION_NAMES: Record<Region, Localized> = {
  bxl: { fr: 'à Bruxelles', nl: 'in Brussel', en: 'in Brussels' },
  wal: { fr: 'en Wallonie', nl: 'in Wallonië', en: 'in Wallonia' },
  vla: { fr: 'en Flandre', nl: 'in Vlaanderen', en: 'in Flanders' },
}

interface Rule {
  guide: string
  text: Record<Region, Localized>
}

const LOANS_WAL: Localized = {
  fr: 'La Prime habitation est fermée depuis le 30 septembre 2026. L’aide passe par un prêt, Rénopack ou Rénoprêt, avec un audit de moins d’un an, et rien ne peut commencer avant la signature du crédit.',
  nl: 'De Prime habitation is gesloten sinds 30 september 2026. De steun loopt via een lening, Rénopack of Rénoprêt, met een audit van minder dan een jaar oud, en de werken mogen pas starten na de ondertekening van het krediet.',
  en: 'The Prime habitation closed on 30 September 2026. Support now comes as a loan, Rénopack or Rénoprêt, with an audit less than a year old, and nothing may start before the loan is signed.',
}
const CREDIT_BXL: Localized = {
  fr: 'Les primes RENOLUTION sont suspendues. Le crédit ECORENO, à un taux de 2,5 à 3,5 %, va jusqu’à 25 000 €, et Homegrade conseille gratuitement.',
  nl: 'De RENOLUTION-premies zijn geschorst. Het ECORENO-krediet, aan 2,5 tot 3,5 %, gaat tot 25.000 €, en Homegrade geeft gratis advies.',
  en: 'RENOLUTION grants are suspended. The ECORENO credit, at 2.5 to 3.5%, goes up to €25,000, and Homegrade gives free advice.',
}
/** Mijn VerbouwPremie since March 2026: the amounts are ceilings for income categories 3 and 4. */
const flemishGrant = (low: string, high: string, work: Localized): Localized => ({
  fr: `Mijn VerbouwPremie aide encore ${work.fr} pour les catégories de revenus 3 et 4, avec un plafond de ${low} ou ${high} €. Les revenus plus élevés n’y ont plus droit pour ces travaux depuis mars 2026.`,
  nl: `Mijn VerbouwPremie steunt nog ${work.nl} voor inkomenscategorie 3 en 4, met een maximum van ${low.replace(/\s/, '.')} of ${high.replace(/\s/, '.')} €. Hogere inkomens krijgen er sinds maart 2026 niets meer voor.`,
  en: `Mijn VerbouwPremie still supports ${work.en} for income categories 3 and 4, up to €${low.replace(/\s/, ',')} or €${high.replace(/\s/, ',')}. Higher incomes have no longer qualified for this work since March 2026.`,
})

const RULES: Record<string, Rule> = {
  chauffagiste: {
    guide: 'entretien-chaudiere-obligatoire',
    text: {
      bxl: {
        fr: 'L’entretien est obligatoire tous les deux ans pour une chaudière au gaz, chaque année au mazout, par un technicien agréé. Les chauffe-eau au gaz sont aussi concernés. On ne peut plus installer de nouvelle chaudière au mazout depuis juin 2025.',
        nl: 'Onderhoud is verplicht om de twee jaar voor een gasketel en elk jaar voor stookolie, door een erkende technicus. Ook gasgeisers vallen eronder. Sinds juni 2025 mag er geen nieuwe stookolieketel meer geplaatst worden.',
        en: 'Servicing is mandatory every two years for a gas boiler and every year for oil, by a certified technician. Gas water heaters are covered too. No new oil boiler may be installed since June 2025.',
      },
      wal: {
        fr: 'Le contrôle est obligatoire tous les trois ans pour une chaudière au gaz de moins de 100 kW, chaque année au mazout. Le mazout est exclu des constructions neuves depuis mars 2025.',
        nl: 'De controle is verplicht om de drie jaar voor een gasketel onder 100 kW en elk jaar voor stookolie. Stookolie is sinds maart 2025 uitgesloten in nieuwbouw.',
        en: 'A check is mandatory every three years for a gas boiler under 100 kW and every year for oil. Oil has been excluded from new buildings since March 2025.',
      },
      vla: {
        fr: 'L’entretien est obligatoire tous les deux ans pour une chaudière au gaz dès 20 kW, chaque année au mazout. Le technicien remet une attestation de nettoyage et une attestation de combustion : garde les deux dernières.',
        nl: 'Onderhoud is verplicht om de twee jaar voor een gasketel vanaf 20 kW en elk jaar voor stookolie. De technicus geeft een reinigings- en een verbrandingsattest: bewaar de twee laatste.',
        en: 'Servicing is mandatory every two years for a gas boiler from 20 kW and every year for oil. The technician gives a cleaning and a combustion certificate: keep the last two.',
      },
    },
  },
  'pompe-a-chaleur': {
    guide: 'primes-renovation',
    text: {
      bxl: CREDIT_BXL,
      wal: LOANS_WAL,
      vla: {
        fr: 'La prime pour une pompe à chaleur reste ouverte à tous les revenus jusqu’au 31 décembre 2027 : 1 500 € pour une air-eau et 4 000 € pour une géothermie dans les catégories de revenus 1 et 2, davantage dans les autres.',
        nl: 'De premie voor een warmtepomp blijft voor alle inkomens open tot 31 december 2027: 1.500 € voor lucht-water en 4.000 € voor geothermie in inkomenscategorie 1 en 2, meer in de andere.',
        en: 'The heat pump grant stays open to all incomes until 31 December 2027: €1,500 for air-to-water and €4,000 for ground-source in income categories 1 and 2, more in the others.',
      },
    },
  },
  toiture: {
    guide: 'primes-renovation',
    text: { bxl: CREDIT_BXL, wal: LOANS_WAL, vla: flemishGrant('4 025', '5 750', { fr: 'l’isolation du toit', nl: 'dakisolatie', en: 'roof insulation' }) },
  },
  chassis: {
    guide: 'primes-renovation',
    text: { bxl: CREDIT_BXL, wal: LOANS_WAL, vla: flemishGrant('3 675', '5 250', { fr: 'les châssis', nl: 'ramen en deuren', en: 'windows and doors' }) },
  },
  'isolation-facade': {
    guide: 'primes-renovation',
    text: { bxl: CREDIT_BXL, wal: LOANS_WAL, vla: flemishGrant('3 500', '5 000', { fr: 'l’isolation des murs', nl: 'muurisolatie', en: 'wall insulation' }) },
  },
  'panneaux-solaires': {
    guide: 'prix-panneaux-solaires',
    text: {
      bxl: {
        fr: 'C’est la seule Région où les certificats verts existent encore pour une petite installation neuve. Depuis janvier 2026, jusqu’à 5 kWc, elle doit être posée par un installateur certifié RESCert.',
        nl: 'Enkel hier bestaan nog groenestroomcertificaten voor een nieuwe kleine installatie. Sinds januari 2026 moet ze tot 5 kWp door een RESCert-installateur geplaatst zijn.',
        en: 'This is the only Region where green certificates still exist for a new small system. Since January 2026, up to 5 kWp, it must be fitted by a RESCert-certified installer.',
      },
      wal: {
        fr: 'Il n’y a plus d’aide pour une installation de moins de 10 kW. Le compteur ne tourne à l’envers que pour celles mises en service avant 2024, jusqu’à fin 2030 : pour une neuve, mieux vaut consommer sur le moment.',
        nl: 'Voor een installatie onder 10 kW is er geen steun meer. De teller draait enkel terug voor installaties van voor 2024, tot eind 2030: bij een nieuwe verbruik je de stroom best meteen zelf.',
        en: 'There is no more support for a system under 10 kW. The meter only runs backwards for those commissioned before 2024, until the end of 2030: with a new one, it pays to use the power as you make it.',
      },
      vla: {
        fr: 'Il n’y a plus de prime pour une installation neuve. Avec le compteur numérique, l’électricité injectée est payée par le fournisseur à un tarif plus bas que celle que tu achètes.',
        nl: 'Voor een nieuwe installatie is er geen premie meer. Met de digitale meter betaalt je leverancier voor geïnjecteerde stroom minder dan wat je zelf voor stroom betaalt.',
        en: 'There is no grant for a new system. With the digital meter, your supplier pays less for the power you feed in than you pay for the power you buy.',
      },
    },
  },
  'bornes-de-recharge': {
    guide: 'prix-borne-de-recharge',
    text: {
      bxl: {
        fr: 'Une borne se déclare chez Sibelga. L’oubli peut coûter jusqu’à 460 €, après un rappel.',
        nl: 'Een laadpaal meld je aan bij Sibelga. Vergeten kan tot 460 € kosten, na een herinnering.',
        en: 'A charger is declared to Sibelga. Forgetting can cost up to €460, after a reminder.',
      },
      wal: {
        fr: 'Une borne se déclare chez ton gestionnaire de réseau, ORES ou RESA selon l’adresse. L’amende pour un oubli est d’au moins 250 €.',
        nl: 'Een laadpaal meld je aan bij de netbeheerder, ORES of RESA volgens het adres. De boete als je het vergeet is minstens 250 €.',
        en: 'A charger is declared to the grid operator, ORES or RESA depending on the address. The fine for forgetting is at least €250.',
      },
      vla: {
        fr: 'Une borne se déclare chez Fluvius, qui fait des contrôles. L’amende pour un oubli est de 117,68 €.',
        nl: 'Een laadpaal meld je aan bij Fluvius, dat controles uitvoert. De boete als je het vergeet is 117,68 €.',
        en: 'A charger is declared to Fluvius, which carries out checks. The fine for forgetting is €117.68.',
      },
    },
  },
  jardin: {
    guide: 'abattre-un-arbre',
    text: {
      bxl: {
        fr: 'Abattre un arbre demande en général un permis dès 40 cm de tour de tronc et 4 m de haut. L’abattage et l’élagage sont interdits du 1er avril au 15 août, sauf dérogation.',
        nl: 'Een boom kappen vraagt meestal een vergunning vanaf 40 cm stamomtrek en 4 m hoogte. Kappen en snoeien is verboden van 1 april tot 15 augustus, behalve met een afwijking.',
        en: 'Felling a tree usually needs a permit from 40 cm trunk girth and 4 m in height. Felling and pruning are banned from 1 April to 15 August, unless you get a derogation.',
      },
      wal: {
        fr: 'Le permis vise surtout les arbres et haies remarquables, et les arbres isolés à haute tige en zone d’espaces verts. La commune peut avoir ses propres règles : demande-lui avant d’abattre.',
        nl: 'De vergunning geldt vooral voor merkwaardige bomen en hagen, en voor alleenstaande hoogstammen in groengebied. De gemeente kan eigen regels hebben: vraag het voor je kapt.',
        en: 'Permits mostly concern remarkable trees and hedges, and isolated tall trees in green zones. The municipality may have its own rules: ask before felling.',
      },
      vla: {
        fr: 'Un arbre d’au moins 1 m de tour, mesuré à 1 m du sol, demande un permis. Beaucoup d’arbres de jardin en zone d’habitat, à moins de 15 m de la maison, en sont dispensés, sauf règle plus stricte de la commune.',
        nl: 'Een boom van minstens 1 m omtrek, gemeten op 1 m hoogte, vraagt een vergunning. Veel tuinbomen in woongebied, op maximaal 15 m van de woning, zijn vrijgesteld, tenzij de gemeente strenger is.',
        en: 'A tree at least 1 m in girth, measured 1 m from the ground, needs a permit. Many garden trees in residential zones, within 15 m of the house, are exempt unless the municipality is stricter.',
      },
    },
  },
}

/** The rule of the province's Region for a trade, and the guide that details it. */
export function regionalRule(sector: string, province: string | undefined): { where: Localized; text: Localized; guide: string } | null {
  const region = province ? REGION_OF[province] : undefined
  const rule = RULES[sector]
  return region && rule ? { where: REGION_NAMES[region], text: rule.text[region], guide: rule.guide } : null
}
