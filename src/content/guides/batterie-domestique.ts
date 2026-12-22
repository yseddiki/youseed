import { TRUSTUP, type GuideContent } from '../guide'

const guide: GuideContent = {
  rows: [
    { label: { fr: 'Batterie de 5 à 15 kWh', nl: 'Batterij van 5 tot 15 kWh', en: '5–15 kWh battery' }, value: [4000, 9000] },
    { label: { fr: 'Onduleur hybride, si le tien ne convient pas', nl: 'Hybride omvormer, als de jouwe niet past', en: 'Hybrid inverter, if yours does not fit' }, value: [1500, 3000] },
  ],
  sources: [
    TRUSTUP,
    { name: 'KBC, autoconsommation avec une batterie', url: 'https://www.kbc.be/particuliers/fr/themes/myhome/artikels/augmenter-l-autoconsommation-de-30-pourcent-a-60-pourcent-pourquoi-les-menages-sont-ils-de-plus-en-plus-nombreux-a-opter-pour-une-batterie-domestique.html?zone=topnav' },
    { name: 'Test-Achats, déclaration au gestionnaire de réseau', url: 'https://www.test-achats.be/mobilite/autos/news/declarer-borne-recharge-electrique-domicile-amende' },
  ],
  copy: {
    fr: {
      seoTitle: 'Batterie domestique : prix en Belgique et quand ça vaut le coup',
      seoDescription: 'Une batterie de 5 à 15 kWh coûte 4 000 à 9 000 € en Belgique. Elle peut faire passer l’autoconsommation d’environ 30 à 60 %. Le calcul à faire avant d’acheter.',
      answer: 'Une batterie domestique de 5 à 15 kWh coûte en général 4 000 à 9 000 €. Avec des panneaux solaires, elle fait passer la part d’électricité que tu consommes toi-même d’environ 30 à 60 %. Elle se défend surtout si tu injectes beaucoup, si tu consommes le soir et si ton compteur est numérique.',
      table: { title: 'Le budget', note: 'Fourchettes indicatives. La pose et le contrôle de l’installation sont à vérifier dans le devis.' },
      sections: [
        { h: 'Le calcul, avec tes chiffres', p: 'Prends les kWh que la batterie peut te faire garder par an, et multiplie par la différence entre le prix auquel tu achètes l’électricité et celui auquel tu la revends. Exemple : 1 500 kWh gardés, avec 0,30 € à l’achat et 0,04 € à l’injection, font 390 € par an. Divise le prix de la batterie par ce montant : à 5 000 €, c’est un peu moins de treize ans.' },
        { h: 'Elle est intéressante si…', list: ['Ton compteur numérique montre une grosse injection en journée et des achats le soir.', 'Tu as un contrat à prix variable selon l’heure : tu charges quand c’est bon marché.', 'Tu habites en Flandre, où une partie de la facture dépend de tes pointes de puissance.', 'Tu remplaces de toute façon l’onduleur.'] },
        { h: 'Elle l’est moins si…', list: ['Ton compteur tourne encore à l’envers : le réseau te sert déjà de batterie, gratuitement.', 'Tu consommes surtout en journée ou tu charges ta voiture à midi.', 'On te la vend trop grande : une batterie qui ne se vide jamais la nuit est à moitié inutile.'] },
      ],
      ask: ['La puissance de tes panneaux et la marque de l’onduleur.', 'Tes kWh injectés et prélevés sur un an (compteur ou facture).', 'Où la placer : garage, cave, local technique.', 'Si tu veux du courant pendant une coupure : ça demande un équipement en plus.'],
      faq: [
        { q: 'Marche-t-elle pendant une panne de courant ?', a: 'Pas automatiquement. Il faut une fonction de secours prévue dès l’installation. Demande-la explicitement si c’est important pour toi.' },
        { q: 'Faut-il la déclarer ?', a: 'Oui, dans les trois Régions, auprès de ton gestionnaire de réseau : Fluvius, Sibelga, ORES, RESA… Convenez par écrit de qui s’en charge.' },
      ],
    },
    nl: {
      seoTitle: 'Thuisbatterij: prijs in België en wanneer ze loont',
      seoDescription: 'Een batterij van 5 tot 15 kWh kost 4.000 tot 9.000 € in België. Je zelfverbruik kan van zo’n 30 naar 60 % gaan. De berekening voor je koopt.',
      answer: 'Een thuisbatterij van 5 tot 15 kWh kost meestal 4.000 tot 9.000 €. Met zonnepanelen stijgt het deel van je stroom dat je zelf verbruikt van zo’n 30 naar 60 %. Ze is vooral te verdedigen als je veel injecteert, ’s avonds verbruikt en een digitale meter hebt.',
      table: { title: 'Het budget', note: 'Richtprijzen. Controleer op de offerte of plaatsing en keuring inbegrepen zijn.' },
      sections: [
        { h: 'De berekening, met jouw cijfers', p: 'Neem de kWh die de batterie je per jaar laat houden en vermenigvuldig met het verschil tussen je aankoopprijs en je injectieprijs. Voorbeeld: 1.500 kWh, met 0,30 € aankoop en 0,04 € injectie, is 390 € per jaar. Deel de prijs van de batterij door dat bedrag: bij 5.000 € is dat iets minder dan dertien jaar.' },
        { h: 'Interessant als…', list: ['Je digitale meter overdag veel injectie toont en ’s avonds afname.', 'Je een dynamisch contract hebt: je laadt wanneer stroom goedkoop is.', 'Je in Vlaanderen woont, waar een deel van de factuur van je piekvermogen afhangt.', 'Je de omvormer toch vervangt.'] },
        { h: 'Minder interessant als…', list: ['Je teller nog terugdraait: het net is dan al je gratis batterij.', 'Je vooral overdag verbruikt of je wagen ’s middags laadt.', 'Men je een te grote verkoopt: een batterij die ’s nachts nooit leeg raakt, is half nutteloos.'] },
      ],
      ask: ['Het vermogen van je panelen en het merk van de omvormer.', 'Je injectie en afname in kWh over een jaar.', 'Waar ze komt: garage, kelder, technische ruimte.', 'Of je stroom wilt bij een panne: dat vraagt extra materiaal.'],
      faq: [
        { q: 'Werkt ze bij een stroompanne?', a: 'Niet automatisch. Je hebt een noodstroomfunctie nodig die van bij de plaatsing voorzien is. Vraag er uitdrukkelijk naar.' },
        { q: 'Moet ik ze aanmelden?', a: 'Ja, in de drie gewesten, bij je netbeheerder: Fluvius, Sibelga, ORES, RESA… Spreek schriftelijk af wie het doet.' },
      ],
    },
    en: {
      seoTitle: 'Home battery: price in Belgium and when it pays',
      seoDescription: 'A 5 to 15 kWh battery costs €4,000 to €9,000 in Belgium. It can lift self-consumption from about 30 to 60%. The sum to do before you buy.',
      answer: 'A home battery of 5 to 15 kWh usually costs €4,000 to €9,000. With solar panels it raises the share of power you use yourself from about 30 to 60%. It makes most sense if you export a lot, use power in the evening and have a digital meter.',
      table: { title: 'The budget', note: 'Indicative ranges. Check in the quote whether installation and inspection are included.' },
      sections: [
        { h: 'The sum, with your figures', p: 'Take the kWh the battery lets you keep per year and multiply by the gap between your purchase and feed-in prices. Example: 1,500 kWh, at €0.30 bought and €0.04 fed in, is €390 a year. Divide the battery price by that: at €5,000 it is a little under thirteen years.' },
        { h: 'It is worth a look if…', list: ['Your digital meter shows high daytime export and evening purchases.', 'You have an hourly tariff: you charge when power is cheap.', 'You live in Flanders, where part of the bill depends on your power peaks.', 'You are replacing the inverter anyway.'] },
        { h: 'Less so if…', list: ['Your meter still runs backwards: the grid is already your free battery.', 'You use most power in the day or charge your car at noon.', 'You are sold one that is too big: a battery that never empties overnight is half wasted.'] },
      ],
      ask: ['The power of your panels and the inverter make.', 'Your yearly export and import in kWh.', 'Where it would go: garage, cellar, utility room.', 'Whether you want power during an outage: that needs extra equipment.'],
      faq: [
        { q: 'Does it work in a power cut?', a: 'Not automatically. It needs a backup function planned from the start. Ask for it explicitly.' },
        { q: 'Must it be declared?', a: 'Yes, in all three Regions, to your grid operator: Fluvius, Sibelga, ORES, RESA… Agree in writing who does it.' },
      ],
    },
  },
}

export default guide
