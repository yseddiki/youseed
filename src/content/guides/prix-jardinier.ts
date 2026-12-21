import { TRUSTUP, type GuideContent } from '../guide'

const guide: GuideContent = {
  rows: [
    { label: { fr: 'Heure de travail', nl: 'Uurloon', en: 'Hourly rate' }, value: [25, 50], unit: 'h' },
    { label: { fr: 'Tonte, moins de 200 m²', nl: 'Gras maaien, minder dan 200 m²', en: 'Mowing, under 200 m²' }, value: [30, 50] },
    { label: { fr: 'Tonte, 200 à 500 m²', nl: 'Gras maaien, 200 tot 500 m²', en: 'Mowing, 200 to 500 m²' }, value: [50, 90] },
    { label: { fr: 'Haie de moins de 2 m', nl: 'Haag lager dan 2 m', en: 'Hedge under 2 m' }, value: [5, 10], unit: 'm' },
    { label: { fr: 'Haie de plus de 3 m', nl: 'Haag hoger dan 3 m', en: 'Hedge over 3 m' }, value: [20, 40], unit: 'm' },
    { label: { fr: 'Contrat annuel, petit jardin (moins de 100 m²)', nl: 'Jaarcontract, kleine tuin (minder dan 100 m²)', en: 'Yearly contract, small garden (under 100 m²)' }, value: [600, 900], unit: 'year' },
    { label: { fr: 'Contrat annuel, 300 à 800 m²', nl: 'Jaarcontract, 300 tot 800 m²', en: 'Yearly contract, 300 to 800 m²' }, value: [1500, 2500], unit: 'year' },
    { label: { fr: 'Évacuation des déchets verts', nl: 'Groenafval afvoeren', en: 'Green waste removal' }, value: [30, 80], unit: 'trip' },
  ],
  sources: [TRUSTUP],
  copy: {
    fr: {
      seoTitle: 'Prix d’un jardinier en Belgique : heure, tonte, haie, contrat',
      seoDescription: 'Un jardinier coûte en général 25 à 50 € de l’heure hors TVA en Belgique. Tonte dès 30 €, haie 5 à 40 € le mètre, contrat annuel 600 à 2 500 €. À l’heure ou au forfait ?',
      answer: 'Un jardinier facture en général 25 à 50 € de l’heure hors TVA en Belgique. Une tonte coûte 30 à 90 € jusqu’à 500 m², une haie 5 à 40 € le mètre selon la hauteur, et un contrat annuel 600 à 2 500 € pour un jardin courant. La TVA est de 21 %.',
      table: { title: 'Les prix courants', note: 'Hors TVA. Fourchettes indicatives ; un jardin laissé à l’abandon se chiffre à part.' },
      sections: [
        { h: 'À l’heure, au forfait ou à l’année ?', list: ['À l’heure : pour un travail difficile à mesurer, comme un jardin à remettre en état. Fixe un maximum.', 'Au forfait : pour une haie, une tonte ou un nettoyage de printemps. Tu connais le prix d’avance.', 'À l’année : pour ne plus y penser. Vérifie le nombre de passages et ce qui se passe s’il pleut.'] },
        { h: 'Ce qui se cache dans le prix', p: 'L’évacuation des déchets verts est le premier oubli : elle se paie par voyage. Si tu as un compost ou un coin où laisser les tontes, dis-le. Vient ensuite l’accès : une tondeuse autoportée qui ne passe pas la barrière, c’est du temps en plus.' },
        { h: 'Quand s’y prendre', p: 'Demande tes prix en hiver pour le printemps : les jardiniers remplissent leurs tournées à ce moment-là. Pour les haies, évite la période où les oiseaux nichent, en gros du printemps au milieu de l’été, et taille avant ou après.' },
      ],
      ask: ['La surface de pelouse et la longueur et hauteur des haies.', 'Un seul passage ou un entretien régulier.', 'Accès pour les machines, point d’eau, prise de courant.', 'Quelques photos du jardin tel qu’il est.'],
      faq: [
        { q: 'Peut-on payer un jardinier en titres-services ?', a: 'Non : les titres-services visent l’aide-ménagère, pas le jardin. Pour de petits travaux, renseigne-toi aussi auprès de l’agence locale pour l’emploi (ALE) de ta commune.' },
        { q: 'La TVA est-elle à 6 % ?', a: 'Non, l’entretien et l’aménagement du jardin sont à 21 %. Seule une terrasse qui touche une maison d’au moins dix ans peut passer à 6 %.' },
      ],
    },
    nl: {
      seoTitle: 'Prijs tuinman in België: uurloon, gras, haag, contract',
      seoDescription: 'Een tuinman kost in België meestal 25 tot 50 € per uur excl. btw. Gras maaien vanaf 30 €, haag 5 tot 40 € per meter, jaarcontract 600 tot 2.500 €. Per uur of vaste prijs?',
      answer: 'Een tuinman rekent in België meestal 25 tot 50 € per uur zonder btw. Gras maaien kost 30 tot 90 € tot 500 m², een haag 5 tot 40 € per meter volgens de hoogte, en een jaarcontract 600 tot 2.500 € voor een gewone tuin. De btw is 21 %.',
      table: { title: 'Gangbare prijzen', note: 'Zonder btw. Richtprijzen; een verwilderde tuin wordt apart berekend.' },
      sections: [
        { h: 'Per uur, vaste prijs of per jaar?', list: ['Per uur: voor werk dat moeilijk te schatten is, zoals een verwilderde tuin. Spreek een maximum af.', 'Vaste prijs: voor een haag, een maaibeurt of een lentebeurt. Je kent de prijs vooraf.', 'Per jaar: om er niet meer aan te denken. Kijk hoeveel beurten er zijn en wat bij regen gebeurt.'] },
        { h: 'Wat in de prijs verstopt zit', p: 'Groenafval afvoeren wordt het vaakst vergeten: dat betaal je per rit. Heb je een composthoop of een plek voor het gras, zeg het dan. Daarna komt de toegang: een zitmaaier die niet door het poortje kan, kost extra tijd.' },
        { h: 'Wanneer je het best vraagt', p: 'Vraag je prijzen in de winter voor de lente: dan vullen tuinmannen hun rondes. Vermijd voor hagen de broedtijd, ruwweg van de lente tot midden in de zomer, en snoei ervoor of erna.' },
      ],
      ask: ['Oppervlakte van het gras, lengte en hoogte van de hagen.', 'Eén beurt of regelmatig onderhoud.', 'Toegang voor machines, water, stroom.', 'Enkele foto’s van de tuin zoals hij nu is.'],
      faq: [
        { q: 'Kan ik betalen met dienstencheques?', a: 'Nee: dienstencheques zijn voor huishoudhulp, niet voor de tuin. Vraag voor kleine klussen eens bij je gemeente naar wijk-werken.' },
        { q: 'Is de btw 6 %?', a: 'Nee, tuinonderhoud en tuinaanleg zijn 21 %. Enkel een terras tegen een woning van minstens tien jaar kan aan 6 %.' },
      ],
    },
    en: {
      seoTitle: 'Gardener cost in Belgium: hourly, mowing, hedge, contract',
      seoDescription: 'A gardener usually costs €25 to €50 an hour before VAT in Belgium. Mowing from €30, hedges €5 to €40 a metre, yearly contract €600 to €2,500. Hourly or fixed price?',
      answer: 'A gardener usually charges €25 to €50 an hour before VAT in Belgium. Mowing costs €30 to €90 up to 500 m², a hedge €5 to €40 a metre depending on height, and a yearly contract €600 to €2,500 for an ordinary garden. VAT is 21%.',
      table: { title: 'Common prices', note: 'Before VAT. Indicative ranges; an overgrown garden is priced separately.' },
      sections: [
        { h: 'Hourly, fixed price or yearly?', list: ['Hourly: for work that is hard to measure, such as an overgrown garden. Set a maximum.', 'Fixed price: for a hedge, a mow or a spring clean-up. You know the price beforehand.', 'Yearly: so you can forget about it. Check the number of visits and what happens when it rains.'] },
        { h: 'What hides in the price', p: 'Green waste removal is the first thing people forget: it is charged per trip. If you have a compost heap or a corner for clippings, say so. Then comes access: a ride-on mower that will not fit through the gate means extra time.' },
        { h: 'When to ask', p: 'Ask for prices in winter for the spring: that is when gardeners fill their rounds. For hedges, avoid nesting season, roughly spring to midsummer, and trim before or after.' },
      ],
      ask: ['Lawn area, hedge length and height.', 'One visit or regular upkeep.', 'Access for machines, water, power.', 'A few photos of the garden as it is.'],
      faq: [
        { q: 'Can I pay with service vouchers?', a: 'No: service vouchers cover household help, not gardening. For small jobs, ask your municipality about local employment schemes (ALE).' },
        { q: 'Is VAT 6%?', a: 'No, garden upkeep and landscaping are at 21%. Only a terrace adjoining a home at least ten years old can be at 6%.' },
      ],
    },
  },
}

export default guide
