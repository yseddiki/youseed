import { OWN_RANGE, type GuideContent } from '../guide'

const guide: GuideContent = {
  rows: [
    { label: { fr: 'Petit-déjeuner livré', nl: 'Ontbijt aan huis', en: 'Delivered breakfast' }, value: [8, 15], unit: 'person' },
    { label: { fr: '15 personnes, une fois', nl: '15 personen, één keer', en: '15 people, once' }, value: [120, 225] },
    { label: { fr: '30 personnes, une fois', nl: '30 personen, één keer', en: '30 people, once' }, value: [240, 450] },
    { label: { fr: '15 personnes, chaque semaine', nl: '15 personen, elke week', en: '15 people, every week' }, value: [520, 975], unit: 'month' },
  ],
  sources: [OWN_RANGE],
  copy: {
    fr: {
      seoTitle: 'Petit-déjeuner d’entreprise : prix par personne et budget',
      seoDescription: 'Un petit-déjeuner livré au bureau coûte en général 8 à 15 € par personne hors TVA. Budget pour 15 ou 30 personnes, quantités et questions à poser au traiteur.',
      answer: 'Un petit-déjeuner d’entreprise livré coûte en général 8 à 15 € par personne hors TVA en Belgique, soit 120 à 225 € pour 15 personnes. La livraison, le minimum de commande et la vaisselle font la différence entre deux offres. Un lunch se chiffre selon la formule : demandez un prix par personne tout compris.',
      table: { title: 'Le budget selon le groupe', note: 'Hors TVA, calculé sur 8 à 15 € par personne. Livraison et service à vérifier dans le devis.' },
      sections: [
        { h: 'Combien commander', list: ['Petit-déjeuner : deux petites viennoiseries ou une et un pain garni, un fruit, une boisson chaude et un jus.', 'Lunch sandwichs : trois petits ou un grand et demi par personne, avec une salade.', 'Comptez les absents habituels : pour 30 inscrits, 27 à 28 parts suffisent souvent.', 'Prévoyez au moins une option végétarienne pour cinq personnes, plus si vous ne connaissez pas le groupe.'] },
        { h: 'Ce qui fait varier le prix', p: 'L’heure de livraison avant 8 h, l’étage sans ascenseur, la vaisselle réutilisable, le café sur place et le service. Une commande régulière se négocie mieux qu’une commande isolée : donnez un rythme et une durée, même approximatifs.' },
        { h: 'Allergènes et chaîne du froid', p: 'Le traiteur doit pouvoir vous dire quels allergènes contient chaque plat. Demandez la liste avec l’offre et transmettez-la à l’équipe. Pour un buffet, demandez combien de temps les plats froids peuvent rester sur la table.' },
      ],
      ask: ['Le nombre de personnes et la date, ou la fréquence.', 'L’adresse, l’étage et l’heure à laquelle tout doit être prêt.', 'Les régimes : végétarien, halal, sans gluten, allergies.', 'Avec ou sans vaisselle, boissons chaudes et service.'],
      faq: [
        { q: 'Combien de temps à l’avance réserver ?', a: 'Pour un petit groupe, quelques jours suffisent souvent. Pour un événement ou les semaines de décembre, demandez plusieurs semaines à l’avance.' },
        { q: 'Est-ce déductible ?', a: 'Cela dépend du but : une réunion, un événement pour le personnel et un repas avec des clients ne se traitent pas de la même façon. Posez la question à votre comptable.' },
      ],
    },
    nl: {
      seoTitle: 'Bedrijfsontbijt: prijs per persoon en budget',
      seoDescription: 'Een ontbijt op kantoor kost meestal 8 tot 15 € per persoon excl. btw. Budget voor 15 of 30 personen, hoeveelheden en vragen voor de traiteur.',
      answer: 'Een geleverd bedrijfsontbijt kost in België meestal 8 tot 15 € per persoon zonder btw, dus 120 tot 225 € voor 15 personen. Levering, minimumbestelling en servies maken het verschil tussen twee offertes. Voor een lunch hangt de prijs af van de formule: vraag een prijs per persoon, alles inbegrepen.',
      table: { title: 'Het budget volgens de groep', note: 'Zonder btw, berekend op 8 tot 15 € per persoon. Controleer levering en bediening op de offerte.' },
      sections: [
        { h: 'Hoeveel bestellen', list: ['Ontbijt: twee kleine koffiekoeken, of één en een belegd broodje, een stuk fruit, een warme drank en sap.', 'Broodjeslunch: drie kleine of anderhalf groot per persoon, met een salade.', 'Reken op afwezigen: voor 30 inschrijvingen volstaan vaak 27 tot 28 porties.', 'Voorzie minstens één vegetarische optie per vijf personen, meer als u de groep niet kent.'] },
        { h: 'Wat de prijs beïnvloedt', p: 'Levering voor 8 uur, een verdieping zonder lift, herbruikbaar servies, koffie ter plaatse en bediening. Over een vaste bestelling valt beter te onderhandelen: geef een ritme en een duur, ook ongeveer.' },
        { h: 'Allergenen en koeling', p: 'De traiteur moet u kunnen zeggen welke allergenen elk gerecht bevat. Vraag de lijst bij de offerte en geef ze door aan het team. Vraag bij een buffet hoelang koude gerechten op tafel mogen blijven.' },
      ],
      ask: ['Aantal personen en datum, of de frequentie.', 'Adres, verdieping en het uur waarop alles klaar moet staan.', 'Diëten: vegetarisch, halal, glutenvrij, allergieën.', 'Met of zonder servies, warme dranken en bediening.'],
      faq: [
        { q: 'Hoe lang vooraf reserveren?', a: 'Voor een kleine groep volstaan vaak enkele dagen. Vraag voor een evenement of de weken van december meerdere weken vooraf.' },
        { q: 'Is het aftrekbaar?', a: 'Dat hangt af van het doel: een vergadering, een personeelsfeest en een maaltijd met klanten worden niet gelijk behandeld. Vraag het aan uw boekhouder.' },
      ],
    },
    en: {
      seoTitle: 'Company breakfast in Belgium: price per person and budget',
      seoDescription: 'Breakfast delivered to the office usually costs €8 to €15 per person before VAT. Budget for 15 or 30 people, quantities and questions for the caterer.',
      answer: 'A delivered company breakfast usually costs €8 to €15 per person before VAT in Belgium, so €120 to €225 for 15 people. Delivery, minimum order and tableware make the difference between two offers. Lunch depends on the formula: ask for an all-in price per person.',
      table: { title: 'Budget by group', note: 'Before VAT, based on €8 to €15 per person. Check delivery and service in the quote.' },
      sections: [
        { h: 'How much to order', list: ['Breakfast: two small pastries, or one and a filled roll, a piece of fruit, a hot drink and juice.', 'Sandwich lunch: three small or one and a half large per person, with a salad.', 'Allow for no-shows: for 30 sign-ups, 27 to 28 portions are often enough.', 'Plan at least one vegetarian option per five people, more if you do not know the group.'] },
        { h: 'What moves the price', p: 'Delivery before 8 am, a floor with no lift, reusable tableware, coffee on site and service. A regular order is easier to negotiate than a one-off: give a rhythm and a duration, even roughly.' },
        { h: 'Allergens and keeping food cold', p: 'The caterer must be able to tell you which allergens each dish contains. Ask for the list with the offer and pass it on. For a buffet, ask how long cold dishes can stay on the table.' },
      ],
      ask: ['Number of people and date, or the frequency.', 'Address, floor and the time everything must be ready.', 'Diets: vegetarian, halal, gluten-free, allergies.', 'With or without tableware, hot drinks and service.'],
      faq: [
        { q: 'How far ahead should we book?', a: 'A few days are often enough for a small group. For an event or the weeks of December, ask several weeks ahead.' },
        { q: 'Is it tax-deductible?', a: 'It depends on the purpose: a meeting, a staff event and a client meal are not treated alike. Ask your accountant.' },
      ],
    },
  },
}

export default guide
