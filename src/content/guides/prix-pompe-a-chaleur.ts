import { TRUSTUP, type GuideContent } from '../guide'

const guide: GuideContent = {
  rows: [
    { label: { fr: 'Air-air (climatisation réversible)', nl: 'Lucht-lucht (omkeerbare airco)', en: 'Air-to-air (reversible AC)' }, value: [3000, 8000] },
    { label: { fr: 'Air-eau, posée', nl: 'Lucht-water, geplaatst', en: 'Air-to-water, fitted' }, value: [8000, 18000] },
    { label: { fr: 'Production d’eau chaude en plus', nl: 'Extra voor sanitair warm water', en: 'Extra for hot water' }, value: [1000, 3000] },
    { label: { fr: 'Entretien, par visite', nl: 'Onderhoud, per bezoek', en: 'Servicing, per visit' }, value: [120, 300] },
  ],
  sources: [TRUSTUP, { name: 'Test-Achats, pompes à chaleur air-eau', url: 'https://www.test-achats.be/maison-energie/chauffer-habitation-eau/dossier/pompes-a-chaleur-air-eau/cout-et-primes' }],
  copy: {
    fr: {
      seoTitle: 'Prix d’une pompe à chaleur en Belgique : achat, pose, TVA',
      seoDescription: 'Une pompe à chaleur air-eau coûte 8 000 à 18 000 € posée en Belgique, une air-air 3 000 à 8 000 €. TVA à 6 % jusqu’en 2030, ce qui s’ajoute et quand c’est rentable.',
      answer: 'Une pompe à chaleur air-eau coûte en général 8 000 à 18 000 € posée en Belgique, une air-air 3 000 à 8 000 €. La TVA est de 6 % jusqu’à fin 2030, même dans une maison récente. Ajoute 1 000 à 3 000 € si elle produit aussi l’eau chaude, et le prix des radiateurs à changer s’il y en a.',
      table: { title: 'Les prix courants', note: 'Fourchettes indicatives. La géothermie se chiffre au cas par cas, à cause du forage ou du captage.' },
      sections: [
        { h: 'Est-ce rentable ?', p: 'Ça dépend de ce que tu remplaces. Face au mazout ou au propane, une pompe à chaleur est en général moins chère à l’usage dans une maison isolée. Face au gaz naturel, Test-Achats, sur base d’une étude de la CREG de 2025, constate que le gaz reste le moins cher à Bruxelles et en Wallonie. Des panneaux solaires et un prix de l’électricité plus bas changent le calcul.' },
        { h: 'La bonne puissance, le poste qui décide de tout', p: 'Trop petite, elle tourne sur sa résistance électrique ; trop grande, elle coûte cher et s’use à démarrer sans arrêt. Un installateur sérieux calcule les pertes de chaleur de ta maison avant de proposer un modèle. S’il chiffre à la surface, sans visite, demande le calcul.' },
        { h: 'Ce que le devis doit contenir', list: ['Le calcul des pertes de chaleur et la température d’eau prévue.', 'L’unité extérieure : place, bruit, distance des voisins.', 'Les radiateurs à agrandir, le ballon tampon, le tableau électrique.', 'La dépose de l’ancienne chaudière et de la cuve à mazout.', 'La mise en service et le contrat d’entretien.'] },
      ],
      ask: ['Surface, année, isolation du toit, des murs et vitrage.', 'Chauffage actuel et consommation par an, en litres ou en m³ ou kWh.', 'Radiateurs, chauffage au sol ou les deux.', 'Où mettre l’unité extérieure.'],
      faq: [
        { q: 'Une pompe à chaleur hybride a-t-elle aussi la TVA à 6 % ?', a: 'Dans un logement récent, l’avantage ne vaut pas pour une pompe combinée à une chaudière au gaz. Et la chaudière elle-même est à 21 % partout. Demande à l’installateur de séparer les postes.' },
        { q: 'Y a-t-il encore une prime ?', a: 'En Flandre, oui jusqu’à fin 2027, avec un montant qui dépend de tes revenus. En Wallonie, l’aide passe par un prêt depuis octobre 2026. À Bruxelles, les primes sont suspendues. Voir notre guide des primes.' },
      ],
    },
    nl: {
      seoTitle: 'Prijs warmtepomp in België: aankoop, plaatsing, btw',
      seoDescription: 'Een lucht-waterwarmtepomp kost 8.000 tot 18.000 € geplaatst in België, een lucht-lucht 3.000 tot 8.000 €. 6 % btw tot 2030, wat erbij komt en wanneer ze loont.',
      answer: 'Een lucht-waterwarmtepomp kost in België meestal 8.000 tot 18.000 € geplaatst, een lucht-luchtwarmtepomp 3.000 tot 8.000 €. De btw is 6 % tot eind 2030, ook in een recente woning. Tel er 1.000 tot 3.000 € bij voor sanitair warm water, en eventueel nieuwe radiatoren.',
      table: { title: 'Gangbare prijzen', note: 'Richtprijzen. Geothermie wordt geval per geval berekend, door de boring of captatie.' },
      sections: [
        { h: 'Loont het?', p: 'Dat hangt af van wat je vervangt. Tegenover stookolie of propaan is een warmtepomp in een geïsoleerde woning meestal goedkoper in gebruik. Tegenover aardgas ziet Test-Aankoop, op basis van een CREG-studie uit 2025, dat ze in Vlaanderen kan lonen in een goed geïsoleerde woning met de hoogste steun; in Brussel en Wallonië blijft gas het goedkoopst. Zonnepanelen veranderen de berekening.' },
        { h: 'Het juiste vermogen beslist alles', p: 'Te klein draait ze op haar elektrische weerstand; te groot is ze duur en slijt ze door telkens te starten. Een ernstige installateur berekent eerst het warmteverlies van je woning. Rekent hij enkel op oppervlakte, zonder bezoek, vraag dan die berekening.' },
        { h: 'Wat op de offerte moet staan', list: ['De warmteverliesberekening en de voorziene watertemperatuur.', 'De buitenunit: plaats, geluid, afstand tot de buren.', 'Radiatoren, buffervat, zekeringkast.', 'Het weghalen van de oude ketel en stookolietank.', 'De indienststelling en het onderhoudscontract.'] },
      ],
      ask: ['Oppervlakte, bouwjaar, isolatie van dak en muren, beglazing.', 'Huidige verwarming en jaarverbruik in liter, m³ of kWh.', 'Radiatoren, vloerverwarming of beide.', 'Waar de buitenunit kan komen.'],
      faq: [
        { q: 'Geldt 6 % btw ook voor een hybride warmtepomp?', a: 'In een recente woning geldt het voordeel niet voor een pomp gecombineerd met een gasketel. En de ketel zelf is overal 21 %. Vraag de installateur om de posten te splitsen.' },
        { q: 'Is er nog een premie?', a: 'In Vlaanderen wel, voor elke inkomenscategorie; voor de hogere inkomens tot eind 2027. In Wallonië loopt de steun sinds oktober 2026 via een lening. In Brussel zijn de premies geschorst. Zie onze premiegids.' },
      ],
    },
    en: {
      seoTitle: 'Heat pump cost in Belgium: purchase, installation, VAT',
      seoDescription: 'An air-to-water heat pump costs €8,000 to €18,000 fitted in Belgium, air-to-air €3,000 to €8,000. 6% VAT until 2030, the extras, and when it pays.',
      answer: 'An air-to-water heat pump usually costs €8,000 to €18,000 fitted in Belgium, an air-to-air one €3,000 to €8,000. VAT is 6% until the end of 2030, even in a recent home. Add €1,000 to €3,000 if it also makes hot water, plus any radiators to change.',
      table: { title: 'Common prices', note: 'Indicative ranges. Ground-source systems are priced case by case because of the drilling.' },
      sections: [
        { h: 'Does it pay?', p: 'It depends on what you replace. Against oil or propane, a heat pump is usually cheaper to run in an insulated home. Against natural gas, Test-Achats, drawing on a 2025 study by the regulator CREG, finds gas still cheapest in Brussels and Wallonia. Solar panels change the sum.' },
        { h: 'The right size decides everything', p: 'Too small and it runs on its electric element; too big and it is expensive and wears out by constantly starting. A serious installer calculates your heat loss first. If they price by floor area without a visit, ask for the calculation.' },
        { h: 'What the quote should contain', list: ['The heat-loss calculation and planned water temperature.', 'The outdoor unit: place, noise, distance to neighbours.', 'Radiators, buffer tank, fuse box.', 'Removal of the old boiler and oil tank.', 'Commissioning and the service contract.'] },
      ],
      ask: ['Floor area, year, roof and wall insulation, glazing.', 'Current heating and yearly use in litres, m³ or kWh.', 'Radiators, underfloor heating or both.', 'Where the outdoor unit could go.'],
      faq: [
        { q: 'Does a hybrid heat pump get 6% VAT too?', a: 'In a recent home the benefit does not cover a pump combined with a gas boiler, and the boiler itself is at 21% everywhere. Ask the installer to separate the items.' },
        { q: 'Is there still a grant?', a: 'In Flanders yes, for every income category, until the end of 2027 for higher incomes. In Wallonia support has come through a loan since October 2026. In Brussels grants are suspended. See our grants guide.' },
      ],
    },
  },
}

export default guide
