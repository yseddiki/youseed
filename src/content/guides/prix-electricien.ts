import { TRUSTUP, type GuideContent } from '../guide'

const guide: GuideContent = {
  rows: [
    { label: { fr: 'Heure de travail, en journée', nl: 'Uurloon, overdag', en: 'Hourly rate, daytime' }, value: [45, 70], unit: 'h' },
    { label: { fr: 'Heure en urgence', nl: 'Uurloon bij spoed', en: 'Hourly rate, emergency' }, value: [70, 120], unit: 'h' },
    { label: { fr: 'Déplacement', nl: 'Verplaatsing', en: 'Call-out' }, value: [30, 75] },
    { label: { fr: 'Disjoncteur qui saute, dépannage simple', nl: 'Zekering die springt, eenvoudige herstelling', en: 'Tripping breaker, simple repair' }, value: [80, 150] },
    { label: { fr: 'Remplacer une prise ou un interrupteur', nl: 'Stopcontact of schakelaar vervangen', en: 'Replace a socket or switch' }, value: [90, 180] },
    { label: { fr: 'Chercher un court-circuit', nl: 'Kortsluiting opsporen', en: 'Trace a short circuit' }, value: [150, 300] },
    { label: { fr: 'Remplacer le tableau d’une maison', nl: 'Zekeringkast van een huis vervangen', en: 'Replace a house fuse box' }, value: [650, 3500] },
  ],
  sources: [TRUSTUP],
  copy: {
    fr: {
      seoTitle: 'Prix d’un électricien en Belgique : heure, dépannage, tableau',
      seoDescription: 'Un électricien coûte en général 45 à 70 € de l’heure hors TVA en Belgique, un dépannage simple 80 à 150 €, un tableau 650 à 3 500 €. Ce qu’il faut comparer.',
      answer: 'Un électricien facture en général 45 à 70 € de l’heure hors TVA en Belgique, plus 30 à 75 € de déplacement. Un dépannage simple en journée revient à 80 à 150 €. Remplacer le tableau d’une maison coûte de 650 à 3 500 € selon le nombre de circuits.',
      table: { title: 'Les prix courants', note: 'Fourchettes indicatives. Les tarifs à l’heure sont hors TVA.' },
      sections: [
        { h: 'Pourquoi un tableau coûte de 650 à 3 500 €', p: 'Le nombre de circuits fait le prix, puis l’état de ce qui arrive dedans. Une maison sans prise de terre ou avec de vieux fils demande plus que le tableau. Demande un devis qui sépare le tableau, la terre, le câblage et le contrôle par un organisme agréé.' },
        { h: 'Regrouper les petits travaux', p: 'Le déplacement se paie une fois. Trois prises, un luminaire et un détecteur le même jour coûtent bien moins que trois visites. Fais la liste pièce par pièce avant d’envoyer ta demande.' },
        { h: 'Ce que le devis doit dire', list: ['Les heures prévues et le prix de l’heure en plus.', 'La marque du matériel (disjoncteurs, prises).', 'Qui rebouche les saignées et repeint.', 'Si les schémas et le passage de l’organisme de contrôle sont compris.'] },
      ],
      ask: ['La liste des travaux, pièce par pièce.', 'L’âge de la maison et la date du dernier contrôle, si tu l’as.', 'Une photo du tableau, porte ouverte, sans rien toucher.', 'Si le logement est occupé pendant les travaux.'],
      faq: [
        { q: 'Faut-il un contrôle après les travaux ?', a: 'Oui pour une nouvelle installation ou une modification importante : un organisme agréé la vérifie. Demande si le prix du contrôle est dans le devis.' },
        { q: 'Puis-je acheter le matériel moi-même ?', a: 'Oui, mais tu paies alors 21 % de TVA dessus, même dans un logement ancien, et l’électricien ne garantit en général pas ce qu’il n’a pas fourni.' },
      ],
    },
    nl: {
      seoTitle: 'Prijs elektricien in België: uurloon, herstelling, zekeringkast',
      seoDescription: 'Een elektricien kost in België meestal 45 tot 70 € per uur excl. btw, een eenvoudige herstelling 80 tot 150 €, een zekeringkast 650 tot 3.500 €.',
      answer: 'Een elektricien rekent in België meestal 45 tot 70 € per uur zonder btw, plus 30 tot 75 € verplaatsing. Een eenvoudige herstelling overdag kost 80 tot 150 €. De zekeringkast van een huis vervangen kost 650 tot 3.500 €, naargelang het aantal kringen.',
      table: { title: 'Gangbare prijzen', note: 'Richtprijzen. De uurtarieven zijn zonder btw.' },
      sections: [
        { h: 'Waarom een zekeringkast 650 tot 3.500 € kost', p: 'Het aantal kringen bepaalt de prijs, en daarna de staat van wat erin toekomt. Een woning zonder aarding of met oude draden vraagt meer dan enkel een kast. Vraag een offerte die kast, aarding, bekabeling en keuring apart vermeldt.' },
        { h: 'Bundel kleine klussen', p: 'De verplaatsing betaal je maar één keer. Drie stopcontacten, een lamp en een detector op dezelfde dag kosten veel minder dan drie bezoeken. Maak een lijst per kamer voor je je aanvraag verstuurt.' },
        { h: 'Wat op de offerte moet staan', list: ['De voorziene uren en de prijs van een extra uur.', 'Het merk van het materiaal.', 'Wie de sleuven dichtmaakt en schildert.', 'Of de schema’s en de keuring inbegrepen zijn.'] },
      ],
      ask: ['De lijst van de werken, kamer per kamer.', 'De leeftijd van de woning en de datum van de laatste keuring.', 'Een foto van de zekeringkast, deur open, zonder iets aan te raken.', 'Of de woning bewoond is tijdens de werken.'],
      faq: [
        { q: 'Is een keuring nodig na de werken?', a: 'Ja, bij een nieuwe installatie of een belangrijke wijziging: een erkend organisme controleert ze. Vraag of de keuring in de prijs zit.' },
        { q: 'Mag ik het materiaal zelf kopen?', a: 'Ja, maar dan betaal je er 21 % btw op, ook in een oude woning, en de elektricien geeft meestal geen garantie op wat hij niet leverde.' },
      ],
    },
    en: {
      seoTitle: 'Electrician cost in Belgium: hourly rate, repair, fuse box',
      seoDescription: 'An electrician usually charges €45 to €70 an hour before VAT in Belgium, €80 to €150 for a simple repair, €650 to €3,500 for a fuse box.',
      answer: 'An electrician usually charges €45 to €70 an hour before VAT in Belgium, plus €30 to €75 for the call-out. A simple daytime repair comes to €80 to €150. Replacing a house fuse box costs €650 to €3,500 depending on the number of circuits.',
      table: { title: 'Common prices', note: 'Indicative ranges. Hourly rates are before VAT.' },
      sections: [
        { h: 'Why a fuse box costs €650 to €3,500', p: 'The number of circuits sets the price, then the state of the wiring that feeds it. A house with no earth or with old cables needs more than a box. Ask for a quote that separates the box, the earthing, the wiring and the official inspection.' },
        { h: 'Group small jobs', p: 'You pay the call-out once. Three sockets, a light and a detector on the same day cost far less than three visits. List the work room by room before sending your request.' },
        { h: 'What the quote should say', list: ['Hours planned and the price of an extra hour.', 'The make of the equipment.', 'Who fills the channels and repaints.', 'Whether the diagrams and the inspection are included.'] },
      ],
      ask: ['The list of work, room by room.', 'The age of the house and the date of the last inspection.', 'A photo of the fuse box with its door open, touching nothing.', 'Whether the home is lived in during the work.'],
      faq: [
        { q: 'Is an inspection needed afterwards?', a: 'Yes for a new installation or a major change: an approved body checks it. Ask whether that cost is in the quote.' },
        { q: 'Can I buy the equipment myself?', a: 'Yes, but you then pay 21% VAT on it, even in an old home, and the electrician does not usually guarantee what they did not supply.' },
      ],
    },
  },
}

export default guide
