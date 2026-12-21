import { TEST_ACHATS, type GuideContent } from '../guide'

const guide: GuideContent = {
  rows: [
    { label: { fr: 'Gaz, Bruxelles', nl: 'Gas, Brussel', en: 'Gas, Brussels' }, value: { fr: 'Tous les 2 ans', nl: 'Om de 2 jaar', en: 'Every 2 years' } },
    { label: { fr: 'Gaz, Flandre (dès 20 kW)', nl: 'Gas, Vlaanderen (vanaf 20 kW)', en: 'Gas, Flanders (from 20 kW)' }, value: { fr: 'Tous les 2 ans', nl: 'Om de 2 jaar', en: 'Every 2 years' } },
    { label: { fr: 'Gaz, Wallonie (moins de 100 kW)', nl: 'Gas, Wallonië (minder dan 100 kW)', en: 'Gas, Wallonia (under 100 kW)' }, value: { fr: 'Tous les 3 ans', nl: 'Om de 3 jaar', en: 'Every 3 years' } },
    { label: { fr: 'Mazout, les trois Régions', nl: 'Stookolie, de drie gewesten', en: 'Oil, all three Regions' }, value: { fr: 'Chaque année', nl: 'Elk jaar', en: 'Every year' } },
    { label: { fr: 'Prix pour le gaz', nl: 'Prijs voor gas', en: 'Price for gas' }, value: [180, 200] },
    { label: { fr: 'Prix pour le mazout', nl: 'Prijs voor stookolie', en: 'Price for oil' }, value: [200, 240] },
  ],
  sources: [
    { name: 'Bruxelles Environnement', url: 'https://environnement.brussels/citoyen/reglementation/obligations-et-autorisations/chaudiere-et-chauffe-eau-quels-sont-les-entretiens-obligatoires' },
    { name: 'Vlaanderen.be, verplicht onderhoud cv-installatie', url: 'https://www.vlaanderen.be/verplicht-onderhoud-van-uw-centrale-verwarmingsinstallatie' },
    { ...TEST_ACHATS, url: 'https://www.test-achats.be/maison-energie/chauffer-habitation-eau/dossier/entretien-des-chaudieres' },
  ],
  copy: {
    fr: {
      seoTitle: 'Entretien de chaudière obligatoire : fréquence par Région et prix',
      seoDescription: 'Gaz : tous les 2 ans à Bruxelles et en Flandre, tous les 3 ans en Wallonie. Mazout : chaque année partout. Qui paie, quelle attestation, quel prix.',
      answer: 'Une chaudière au gaz doit être contrôlée tous les 2 ans à Bruxelles et en Flandre, tous les 3 ans en Wallonie. Une chaudière au mazout, chaque année dans les trois Régions. Compte en moyenne 180 à 200 € pour le gaz et 200 à 240 € pour le mazout, déplacement et TVA compris.',
      table: { title: 'Fréquence et prix', note: 'Prix moyens relevés par Test-Achats. Les pièces remplacées s’ajoutent.' },
      sections: [
        { h: 'Contrôle et entretien ne sont pas la même chose', p: 'Le contrôle mesure la combustion et vérifie la sécurité ; l’entretien nettoie l’appareil. En Flandre et à Bruxelles, les deux sont obligatoires. En Wallonie, seul le contrôle l’est, mais l’entretien reste conseillé. Demande que le devis dise lequel des deux est fait.' },
        { h: 'Qui paie : locataire ou propriétaire ?', p: 'En général, c’est l’occupant qui fait faire et paie l’entretien périodique, donc le locataire, sauf si le bail dit autre chose. Le remplacement et les grosses réparations sont pour le propriétaire. Le locataire garde l’attestation et en donne une copie.' },
        { h: 'Bien préparer la visite', list: ['Choisis un technicien agréé dans ta Région : l’agrément est personnel, demande son numéro.', 'Prends rendez-vous au printemps ou en été : en décembre, les chauffagistes courent les pannes.', 'Garde les attestations des deux dernières visites au moins ; l’assurance peut les demander.', 'Profite du passage pour faire vérifier la pression, le vase d’expansion et le détecteur de CO.'] },
      ],
      ask: ['Gaz ou mazout, marque et puissance (sur l’étiquette).', 'La date du dernier entretien.', 'Où elle est : cave, cuisine, grenier.', 'Un souci à regarder en même temps : bruit, pression qui baisse, eau tiède.'],
      faq: [
        { q: 'Que se passe-t-il si je ne le fais pas ?', a: 'Tu risques une sanction selon la Région, et surtout un problème avec ton assurance en cas d’incendie ou d’intoxication au CO. Une chaudière mal réglée consomme aussi plus.' },
        { q: 'Une pompe à chaleur doit-elle être entretenue ?', a: 'Les règles ci-dessus visent la combustion. Une pompe à chaleur a ses propres contrôles, surtout pour l’étanchéité du fluide : demande à l’installateur ce que la garantie exige.' },
      ],
    },
    nl: {
      seoTitle: 'Onderhoud verwarmingsketel verplicht: hoe vaak en prijs',
      seoDescription: 'Gas: om de 2 jaar in Vlaanderen en Brussel, om de 3 jaar in Wallonië. Stookolie: elk jaar. Wie betaalt, welk attest en wat het kost.',
      answer: 'Een gasketel vanaf 20 kW moet in Vlaanderen om de 2 jaar onderhouden worden, in Brussel ook om de 2 jaar, in Wallonië om de 3 jaar. Een stookolieketel elk jaar, in de drie gewesten. Reken gemiddeld op 180 tot 200 € voor gas en 200 tot 240 € voor stookolie, verplaatsing en btw inbegrepen.',
      table: { title: 'Frequentie en prijs', note: 'Gemiddelde prijzen volgens Test-Aankoop. Vervangen onderdelen komen erbij.' },
      sections: [
        { h: 'Controle en onderhoud zijn niet hetzelfde', p: 'De controle meet de verbranding en kijkt de veiligheid na; het onderhoud reinigt het toestel. In Vlaanderen en Brussel zijn beide verplicht. In Wallonië enkel de controle, maar onderhoud blijft aangeraden. In Vlaanderen krijg je een reinigings- en een verbrandingsattest.' },
        { h: 'Wie betaalt: huurder of eigenaar?', p: 'De gebruiker van de ketel moet het onderhoud laten doen. In een huurwoning is dat de huurder, tenzij het contract iets anders zegt. Vervanging en grote herstellingen zijn voor de eigenaar. De huurder bewaart de attesten en geeft een kopie.' },
        { h: 'Het bezoek voorbereiden', list: ['Kies een erkende technicus: in Vlaanderen begint het nummer met GV (gas) of TV (stookolie). De erkenning is persoonlijk.', 'Maak een afspraak in de lente of zomer: in december lopen technici van panne naar panne.', 'Bewaar minstens de twee laatste attesten; de verzekering kan ze vragen.', 'Laat meteen de druk, het expansievat en de CO-melder nakijken.'] },
      ],
      ask: ['Gas of stookolie, merk en vermogen (op het typeplaatje).', 'De datum van het laatste onderhoud.', 'Waar de ketel staat: kelder, keuken, zolder.', 'Iets om mee na te kijken: lawaai, dalende druk, lauw water.'],
      faq: [
        { q: 'Wat als ik het niet doe?', a: 'Je riskeert een sanctie en vooral een probleem met je verzekering bij brand of CO-vergiftiging. Een slecht afgestelde ketel verbruikt ook meer.' },
        { q: 'En een ketel onder 20 kW?', a: 'In Vlaanderen is het onderhoud dan niet verplicht voor gas en stookolie, wel aangeraden.' },
      ],
    },
    en: {
      seoTitle: 'Boiler servicing in Belgium: how often, who pays, price',
      seoDescription: 'Gas: every 2 years in Brussels and Flanders, every 3 years in Wallonia. Oil: every year. Who pays, which certificate and what it costs.',
      answer: 'A gas boiler must be checked every 2 years in Brussels and Flanders, every 3 years in Wallonia. An oil boiler every year in all three Regions. Expect €180 to €200 on average for gas and €200 to €240 for oil, call-out and VAT included.',
      table: { title: 'Frequency and price', note: 'Average prices noted by Test-Achats. Replaced parts are extra.' },
      sections: [
        { h: 'A check and a service are two things', p: 'The check measures combustion and safety; the service cleans the appliance. Flanders and Brussels require both. Wallonia requires only the check, though servicing is still advised. Have the quote say which one is done.' },
        { h: 'Who pays: tenant or landlord?', p: 'The occupant usually arranges and pays for the periodic service, so the tenant does, unless the lease says otherwise. Replacement and major repairs are for the landlord. The tenant keeps the certificate and passes on a copy.' },
        { h: 'Preparing the visit', list: ['Choose a technician certified in your Region: the certificate is personal, ask for the number.', 'Book in spring or summer: in December engineers run from breakdown to breakdown.', 'Keep at least the last two certificates; your insurer may ask.', 'Have the pressure, expansion vessel and CO detector looked at too.'] },
      ],
      ask: ['Gas or oil, make and power (on the label).', 'Date of the last service.', 'Where it is: cellar, kitchen, attic.', 'Anything to look at: noise, falling pressure, lukewarm water.'],
      faq: [
        { q: 'What if I skip it?', a: 'You risk a penalty depending on the Region and, above all, trouble with your insurer after a fire or CO poisoning. A badly set boiler also burns more.' },
        { q: 'Does a heat pump need servicing?', a: 'The rules above are about combustion. A heat pump has its own checks, mainly for refrigerant leaks: ask the installer what the warranty requires.' },
      ],
    },
  },
}

export default guide
