import { TRUSTUP, type GuideContent } from '../guide'

const guide: GuideContent = {
  rows: [
    { label: { fr: 'Borne 7,4 kW près du tableau, posée', nl: 'Laadpaal 7,4 kW dicht bij de kast, geplaatst', en: '7.4 kW charger near the fuse box, fitted' }, value: [1500, 2200] },
    { label: { fr: 'Installation à domicile, tous cas', nl: 'Installatie thuis, alle gevallen', en: 'Home installation, all cases' }, value: [1200, 4500] },
    { label: { fr: 'dont la borne seule', nl: 'waarvan enkel de laadpaal', en: 'of which the charger alone' }, value: [500, 2500] },
    { label: { fr: 'dont la pose', nl: 'waarvan de plaatsing', en: 'of which installation' }, value: [400, 1500] },
    { label: { fr: 'Contrôle par un organisme agréé', nl: 'Keuring door een erkend organisme', en: 'Inspection by an approved body' }, value: [150, 250] },
    { label: { fr: 'En copropriété, par place', nl: 'In mede-eigendom, per plaats', en: 'In a shared building, per space' }, value: [2500, 5000] },
  ],
  sources: [TRUSTUP, { name: 'Test-Achats, déclarer sa borne', url: 'https://www.test-achats.be/mobilite/autos/news/declarer-borne-recharge-electrique-domicile-amende' }],
  copy: {
    fr: {
      seoTitle: 'Prix d’une borne de recharge à domicile en Belgique, posée',
      seoDescription: 'Une borne à la maison coûte 1 200 à 4 500 € posée, plus 150 à 250 € de contrôle. Déclaration obligatoire dans les trois Régions, amendes et erreurs à éviter.',
      answer: 'Une borne de recharge à domicile coûte en général 1 200 à 4 500 € posée en Belgique, dont 1 500 à 2 200 € pour une borne simple de 7,4 kW proche du tableau. Il faut y ajouter 150 à 250 € de contrôle obligatoire. La borne doit aussi être déclarée au gestionnaire de réseau.',
      table: { title: 'Le budget', note: 'Fourchettes indicatives. La TVA est de 6 % pour une borne liée à un logement de plus de dix ans, sinon 21 %.' },
      sections: [
        { h: 'Ce qui fait la différence de prix', list: ['La distance entre le tableau et la voiture, et ce qu’il faut percer ou creuser.', 'L’état du tableau : un vieux tableau est à compléter d’abord.', 'Le réglage automatique de puissance, qui évite de tout faire sauter quand le four tourne. Prends-le d’office.', 'La mesure des kWh pour l’employeur, si c’est une voiture de société.'] },
        { h: '7,4, 11 ou 22 kW ?', p: 'Une voiture garée dix heures la nuit récupère environ 70 kWh avec 7,4 kW, soit bien plus qu’un trajet quotidien. Le 11 kW demande du triphasé. Le 22 kW sert rarement à la maison : beaucoup de voitures ne chargent pas si vite en courant alternatif, et le réseau doit suivre.' },
        { h: 'La déclaration, vite oubliée', p: 'Elle est obligatoire dans les trois Régions : Fluvius en Flandre, Sibelga à Bruxelles, ORES, RESA ou un autre gestionnaire en Wallonie. L’oubli coûte une amende : 117,68 € en Flandre, au moins 250 € en Wallonie, jusqu’à 460 € à Bruxelles. Convenez par écrit de qui la fait, toi ou l’installateur.' },
      ],
      ask: ['Garage, allée ou parking, et la distance jusqu’au tableau.', 'Une photo du tableau et du compteur.', 'Le modèle de la voiture.', 'Voiture de société ou privée : la refacturation change la borne.'],
      faq: [
        { q: 'Une prise normale ne suffit-elle pas ?', a: 'Pour dépanner, oui. Pour charger chaque nuit, non : elle chauffe et recharge lentement, autour de 2 kW. Fais au moins vérifier la ligne par un électricien.' },
        { q: 'J’habite en appartement : par où commencer ?', a: 'Par le syndic. Demande que le point soit mis à l’assemblée générale, avec un devis individuel et un devis collectif : une infrastructure commune coûte souvent moins cher par place quand plusieurs voisins suivent.' },
      ],
    },
    nl: {
      seoTitle: 'Prijs laadpaal thuis in België, geplaatst en gekeurd',
      seoDescription: 'Een laadpaal thuis kost 1.200 tot 4.500 € geplaatst, plus 150 tot 250 € keuring. Aanmelden is verplicht in de drie gewesten: boetes en fouten om te vermijden.',
      answer: 'Een laadpaal thuis kost in België meestal 1.200 tot 4.500 € geplaatst, waarvan 1.500 tot 2.200 € voor een eenvoudige paal van 7,4 kW dicht bij de zekeringkast. Tel er 150 tot 250 € bij voor de verplichte keuring. Je moet de laadpaal ook aanmelden bij de netbeheerder.',
      table: { title: 'Het budget', note: 'Richtprijzen. De btw is 6 % voor een laadpaal bij een woning ouder dan tien jaar, anders 21 %.' },
      sections: [
        { h: 'Wat het prijsverschil maakt', list: ['De afstand tussen kast en wagen, en wat er geboord of gegraven moet worden.', 'De staat van de zekeringkast: een oude kast moet eerst aangevuld worden.', 'Automatische vermogensregeling, zodat niet alles uitvalt als de oven draait. Neem die altijd.', 'kWh-meting voor de werkgever, bij een bedrijfswagen.'] },
        { h: '7,4, 11 of 22 kW?', p: 'Een wagen die ’s nachts tien uur stilstaat, laadt met 7,4 kW ongeveer 70 kWh, veel meer dan een dagelijkse rit. Voor 11 kW heb je driefasige stroom nodig. 22 kW heeft thuis zelden zin: veel wagens laden niet zo snel op wisselstroom en het net moet volgen.' },
        { h: 'De aanmelding, snel vergeten', p: 'Ze is verplicht in de drie gewesten: Fluvius in Vlaanderen, Sibelga in Brussel, ORES, RESA of een andere beheerder in Wallonië. Vergeten kost een boete: 117,68 € in Vlaanderen, minstens 250 € in Wallonië, tot 460 € in Brussel. Spreek schriftelijk af wie het doet, jij of de installateur.' },
      ],
      ask: ['Garage, oprit of parking, en de afstand tot de kast.', 'Een foto van de zekeringkast en de meter.', 'Het model van de wagen.', 'Bedrijfswagen of privé: de terugbetaling bepaalt de laadpaal.'],
      faq: [
        { q: 'Volstaat een gewoon stopcontact niet?', a: 'Af en toe wel. Elke nacht niet: het wordt warm en laadt traag, rond 2 kW. Laat minstens de leiding nakijken door een elektricien.' },
        { q: 'Ik woon in een appartement: waar begin ik?', a: 'Bij de syndicus. Vraag het punt op de algemene vergadering, met een individuele en een collectieve offerte: een gedeelde installatie kost per plaats vaak minder als meerdere buren meedoen.' },
      ],
    },
    en: {
      seoTitle: 'Home EV charger cost in Belgium, fitted and inspected',
      seoDescription: 'A home charger costs €1,200 to €4,500 fitted, plus €150 to €250 for inspection. Declaring it is mandatory in all three Regions: fines and mistakes to avoid.',
      answer: 'A home charger usually costs €1,200 to €4,500 fitted in Belgium, including €1,500 to €2,200 for a simple 7.4 kW unit near the fuse box. Add €150 to €250 for the mandatory inspection. You must also declare it to the grid operator.',
      table: { title: 'The budget', note: 'Indicative ranges. VAT is 6% for a charger attached to a home over ten years old, otherwise 21%.' },
      sections: [
        { h: 'What makes the difference', list: ['The distance from fuse box to car, and what must be drilled or dug.', 'The state of the fuse box: an old one needs work first.', 'Automatic load balancing, so nothing trips when the oven is on. Always take it.', 'kWh metering for your employer, if it is a company car.'] },
        { h: '7.4, 11 or 22 kW?', p: 'A car parked ten hours overnight takes in about 70 kWh at 7.4 kW, far more than a daily commute. 11 kW needs three-phase power. 22 kW rarely makes sense at home: many cars do not charge that fast on AC, and the grid has to follow.' },
        { h: 'The declaration people forget', p: 'It is mandatory in all three Regions: Fluvius in Flanders, Sibelga in Brussels, ORES, RESA or another operator in Wallonia. Forgetting it brings a fine: €117.68 in Flanders, at least €250 in Wallonia, up to €460 in Brussels. Agree in writing who does it, you or the installer.' },
      ],
      ask: ['Garage, drive or car park, and distance to the fuse box.', 'A photo of the fuse box and meter.', 'The car model.', 'Company or private car: reimbursement affects the charger.'],
      faq: [
        { q: 'Is an ordinary socket not enough?', a: 'Now and then, yes. Every night, no: it heats up and charges slowly, around 2 kW. At least have an electrician check the circuit.' },
        { q: 'I live in a flat: where do I start?', a: 'With the building manager. Ask for it to go on the general meeting’s agenda, with an individual and a collective quote: shared infrastructure often costs less per space when several neighbours join.' },
      ],
    },
  },
}

export default guide
