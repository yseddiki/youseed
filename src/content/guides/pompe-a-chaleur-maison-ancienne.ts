import type { GuideContent } from '../guide'

const guide: GuideContent = {
  sources: [
    { name: 'Test-Achats, coût et rentabilité des pompes à chaleur air-eau', url: 'https://www.test-achats.be/maison-energie/chauffer-habitation-eau/dossier/pompes-a-chaleur-air-eau/cout-et-primes' },
    { name: 'Test-Achats, situations intéressantes', url: 'https://www.test-achats.be/maison-energie/chauffer-habitation-eau/dossier/pompes-a-chaleur-air-eau/situations-interessantes' },
  ],
  copy: {
    fr: {
      seoTitle: 'Pompe à chaleur dans une maison ancienne : le test à faire',
      seoDescription: 'Une pompe à chaleur peut chauffer une maison ancienne si l’eau des radiateurs n’a pas besoin d’être très chaude. Le test à 50 °C à faire toi-même cet hiver.',
      answer: 'Oui, si ta maison se chauffe avec une eau à 50 ou 55 °C au plus par grand froid. Ce n’est pas l’âge de la maison qui décide, mais ses pertes de chaleur et la taille des radiateurs. Tu peux le vérifier toi-même avec ta chaudière actuelle, un jour où il gèle.',
      sections: [
        { h: 'Le test à 50 °C, avec ta chaudière', list: ['Choisis un jour froid, autour de 0 °C ou moins.', 'Règle la température de départ du chauffage à 50 °C (pas celle de l’eau chaude).', 'Ouvre toutes les vannes et laisse tourner 24 heures.', 'Il fait bon partout ? Une pompe à chaleur a de bonnes chances de suffire.', 'Une ou deux pièces restent froides ? De plus grands radiateurs dans ces pièces suffisent peut-être.', 'Toute la maison est froide ? Isole d’abord.'] },
        { h: 'Dans quel ordre faire les travaux', p: 'Le toit d’abord, puis les murs et les vitrages, puis la pompe à chaleur. Une maison isolée demande une machine plus petite : Test-Achats compte environ 11 000 € pour 10 kW, et plus de 16 000 € pour les 25 kW qu’il faudrait dans une maison mal isolée. L’isolation se paie donc en partie sur la pompe.' },
        { h: 'Si la chaudière lâche avant', p: 'Tu n’es pas obligé de choisir entre tout et rien. Une pompe hybride garde une petite chaudière pour les jours de gel. Une ou deux unités air-air chauffent les pièces de vie et soulagent la chaudière. Demande un prix pour chaque solution, avec la consommation prévue.' },
      ],
      ask: ['Le résultat de ton test à 50 °C, même approximatif.', 'Année de la maison, surface et ce qui est déjà isolé.', 'Consommation annuelle et type de chauffage.', 'Nombre et taille des radiateurs, avec quelques photos.'],
      faq: [
        { q: 'Faut-il un chauffage au sol ?', a: 'Non. Il est idéal parce qu’il chauffe avec une eau tiède, mais de grands radiateurs ou des ventilo-convecteurs font aussi l’affaire.' },
        { q: 'Une pompe « haute température » règle-t-elle le problème ?', a: 'Elle peut chauffer l’eau à 65 °C ou plus, mais son rendement baisse. Elle convient quand on ne peut pas isoler ni changer les radiateurs, avec une facture d’électricité plus élevée.' },
      ],
    },
    nl: {
      seoTitle: 'Warmtepomp in een oude woning: doe eerst deze test',
      seoDescription: 'Een warmtepomp kan een oude woning verwarmen als het water in de radiatoren niet heel heet moet zijn. De 50 °C-test die je deze winter zelf doet.',
      answer: 'Ja, als je woning bij strenge kou genoeg heeft aan water van 50 tot 55 °C. Niet de leeftijd van het huis beslist, wel het warmteverlies en de grootte van de radiatoren. Je kunt het zelf nagaan met je huidige ketel, op een dag dat het vriest.',
      sections: [
        { h: 'De 50 °C-test met je ketel', list: ['Kies een koude dag, rond 0 °C of minder.', 'Zet de aanvoertemperatuur van de verwarming op 50 °C (niet die van het warm water).', 'Zet alle kranen open en laat 24 uur draaien.', 'Overal warm genoeg? Dan volstaat een warmtepomp wellicht.', 'Een of twee kamers blijven koud? Grotere radiatoren daar volstaan misschien.', 'Heel het huis koud? Isoleer eerst.'] },
        { h: 'In welke volgorde', p: 'Eerst het dak, dan muren en glas, dan de warmtepomp. Een geïsoleerde woning heeft een kleiner toestel nodig: Test-Aankoop rekent ongeveer 11.000 € voor 10 kW en meer dan 16.000 € voor de 25 kW die een slecht geïsoleerde woning zou vragen. Isolatie verdien je dus deels terug op de pomp.' },
        { h: 'Als de ketel het eerder begeeft', p: 'Het is niet alles of niets. Een hybride pomp houdt een kleine ketel voor de vriesdagen. Een of twee lucht-luchtunits verwarmen de leefruimtes en ontlasten de ketel. Vraag voor elke oplossing een prijs, met het verwachte verbruik.' },
      ],
      ask: ['Het resultaat van je 50 °C-test, ook ongeveer.', 'Bouwjaar, oppervlakte en wat al geïsoleerd is.', 'Jaarverbruik en type verwarming.', 'Aantal en grootte van de radiatoren, met enkele foto’s.'],
      faq: [
        { q: 'Is vloerverwarming nodig?', a: 'Nee. Het is ideaal omdat lauw water volstaat, maar grote radiatoren of ventiloconvectoren kunnen ook.' },
        { q: 'Lost een hogetemperatuurwarmtepomp het op?', a: 'Ze kan water tot 65 °C of meer opwarmen, maar het rendement daalt. Ze past als je niet kunt isoleren of radiatoren vervangen, met een hogere stroomfactuur.' },
      ],
    },
    en: {
      seoTitle: 'Heat pump in an old house: the test to do first',
      seoDescription: 'A heat pump can heat an old house if the radiators do not need very hot water. The 50 °C test you can do yourself this winter.',
      answer: 'Yes, if your home stays warm with water at 50 to 55 °C in very cold weather. The age of the house does not decide it; heat loss and radiator size do. You can check it yourself with your current boiler on a freezing day.',
      sections: [
        { h: 'The 50 °C test with your boiler', list: ['Pick a cold day, around 0 °C or below.', 'Set the heating flow temperature to 50 °C (not the hot water).', 'Open every valve and leave it for 24 hours.', 'Warm everywhere? A heat pump will probably do.', 'One or two rooms cold? Larger radiators there may be enough.', 'The whole house cold? Insulate first.'] },
        { h: 'In what order to do the work', p: 'Roof first, then walls and glazing, then the heat pump. An insulated home needs a smaller machine: Test-Achats puts 10 kW at about €11,000 and the 25 kW a poorly insulated house would need at over €16,000. Part of the insulation pays for itself on the pump.' },
        { h: 'If the boiler fails first', p: 'It is not all or nothing. A hybrid pump keeps a small boiler for freezing days. One or two air-to-air units heat the living rooms and relieve the boiler. Ask for a price for each option, with expected consumption.' },
      ],
      ask: ['The result of your 50 °C test, even roughly.', 'Year, floor area and what is already insulated.', 'Yearly consumption and type of heating.', 'Number and size of radiators, with a few photos.'],
      faq: [
        { q: 'Do I need underfloor heating?', a: 'No. It is ideal because lukewarm water is enough, but large radiators or fan convectors work too.' },
        { q: 'Does a high-temperature heat pump solve it?', a: 'It can heat water to 65 °C or more, but efficiency drops. It suits homes where you cannot insulate or change radiators, with a higher electricity bill.' },
      ],
    },
  },
}

export default guide
