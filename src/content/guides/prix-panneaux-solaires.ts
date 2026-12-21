import { TRUSTUP, type GuideContent } from '../guide'

const guide: GuideContent = {
  rows: [
    { label: { fr: '3 kWc, environ 7 panneaux', nl: '3 kWp, ongeveer 7 panelen', en: '3 kWp, about 7 panels' }, value: [3800, 4500] },
    { label: { fr: '4,5 kWc, environ 10 panneaux', nl: '4,5 kWp, ongeveer 10 panelen', en: '4.5 kWp, about 10 panels' }, value: [5400, 6500] },
    { label: { fr: '6 kWc, environ 14 panneaux', nl: '6 kWp, ongeveer 14 panelen', en: '6 kWp, about 14 panels' }, value: [6900, 8500] },
    { label: { fr: '10 kWc, environ 22 panneaux', nl: '10 kWp, ongeveer 22 panelen', en: '10 kWp, about 22 panels' }, value: [10800, 14000] },
    { label: { fr: 'Remplacer l’onduleur', nl: 'Omvormer vervangen', en: 'Replacing the inverter' }, value: [800, 1500] },
    { label: { fr: 'Ajouter une batterie de 5 à 15 kWh', nl: 'Batterij van 5 tot 15 kWh toevoegen', en: 'Adding a 5–15 kWh battery' }, value: [4000, 9000] },
  ],
  sources: [TRUSTUP, { name: 'CallMePower, aides par Région', url: 'https://callmepower.be/fr/energie/guides/environnement/panneau-solaire/prix' }],
  copy: {
    fr: {
      seoTitle: 'Prix des panneaux solaires en Belgique, règles par Région',
      seoDescription: 'Compte 5 400 à 6 500 € pour 10 panneaux posés, TVA à 6 % comprise. Ce qui reste comme aide à Bruxelles, en Wallonie et en Flandre, et comment dimensionner.',
      answer: 'Une installation de 10 panneaux (4,5 kWc) coûte en général 5 400 à 6 500 € en Belgique, pose et TVA à 6 % comprises. Pour 14 panneaux, compte 6 900 à 8 500 €. Le compteur ne tourne plus à l’envers pour les nouvelles installations : ce qui compte, c’est l’électricité que tu consommes au moment où tu la produis.',
      table: { title: 'Le prix selon la taille', note: 'Pose et TVA à 6 % comprises, pour un logement de plus de dix ans. Fourchettes indicatives.' },
      sections: [
        { h: 'Ce qui change selon ta Région', list: ['Bruxelles : les certificats verts existent toujours. Depuis 2026, une petite installation doit être posée par un installateur certifié RESCert pour y avoir droit.', 'Wallonie : plus d’aide pour les petites installations. Depuis 2024, tu paies l’électricité prélevée et tu reçois un petit montant par kWh injecté.', 'Flandre : plus de prime pour les nouvelles installations. Compteur numérique et tarif d’injection.'] },
        { h: 'Combien de panneaux ?', p: 'Pars de ta consommation annuelle, écrite sur ta facture. En Belgique, 1 kWc produit à peu près 900 à 1 000 kWh par an sur un toit bien orienté. Pour 3 500 kWh, 4 kWc suffisent souvent. Prévois plus seulement si une voiture électrique ou une pompe à chaleur arrive : l’électricité injectée est peu payée.' },
        { h: 'Avant de signer', list: ['Fais vérifier l’état du toit : démonter les panneaux dans cinq ans pour refaire les tuiles coûte cher.', 'Compare les garanties de production, d’onduleur et de pose séparément.', 'Demande qui fait le contrôle de l’installation et la déclaration au gestionnaire de réseau.', 'Méfie-toi d’une offre « à signer aujourd’hui » faite à la porte.'] },
      ],
      ask: ['Ta consommation annuelle en kWh.', 'Type, orientation et année du toit, ombres éventuelles.', 'Monophasé ou triphasé, si tu le sais.', 'Voiture électrique, pompe à chaleur ou batterie prévues.'],
      faq: [
        { q: 'Est, ouest ou sud ?', a: 'Le sud produit le plus au total. Un toit est-ouest produit un peu moins, mais mieux réparti matin et soir, quand tu consommes. Les deux se défendent aujourd’hui.' },
        { q: 'Faut-il nettoyer les panneaux ?', a: 'La pluie suffit le plus souvent. Un nettoyage se justifie près d’une ferme, d’arbres ou d’une route très fréquentée, ou quand la production baisse sans autre raison.' },
      ],
    },
    nl: {
      seoTitle: 'Prijs zonnepanelen in België en regels per gewest',
      seoDescription: 'Reken op 5.400 tot 6.500 € voor 10 panelen, plaatsing en 6 % btw inbegrepen. Wat er nog bestaat in Vlaanderen, Brussel en Wallonië, en hoeveel panelen je nodig hebt.',
      answer: 'Een installatie van 10 panelen (4,5 kWp) kost in België meestal 5.400 tot 6.500 €, plaatsing en 6 % btw inbegrepen. Voor 14 panelen reken je op 6.900 tot 8.500 €. De teller draait niet meer terug voor nieuwe installaties: vooral de stroom die je meteen zelf verbruikt brengt op.',
      table: { title: 'De prijs volgens de grootte', note: 'Plaatsing en 6 % btw inbegrepen, voor een woning ouder dan tien jaar. Richtprijzen.' },
      sections: [
        { h: 'Wat verschilt per gewest', list: ['Vlaanderen: geen premie meer voor nieuwe installaties. Digitale meter en een injectietarief van je leverancier.', 'Brussel: groenestroomcertificaten bestaan nog. Sinds 2026 moet een kleine installatie door een RESCert-installateur geplaatst zijn.', 'Wallonië: geen steun meer voor kleine installaties. Sinds 2024 betaal je wat je afneemt en krijg je een klein bedrag per geïnjecteerde kWh.'] },
        { h: 'Hoeveel panelen?', p: 'Vertrek van je jaarverbruik op je factuur. In België levert 1 kWp ongeveer 900 tot 1.000 kWh per jaar op een goed gericht dak. Voor 3.500 kWh volstaat vaak 4 kWp. Neem enkel meer als er een elektrische wagen of warmtepomp komt: geïnjecteerde stroom brengt weinig op.' },
        { h: 'Voor je tekent', list: ['Laat de staat van het dak nakijken: panelen over vijf jaar afhalen voor nieuwe pannen is duur.', 'Vergelijk de garanties op opbrengst, omvormer en plaatsing apart.', 'Vraag wie de keuring en de aanmelding bij de netbeheerder doet.', 'Wantrouw een aanbod “enkel vandaag” aan de deur.'] },
      ],
      ask: ['Je jaarverbruik in kWh.', 'Type, richting en bouwjaar van het dak, schaduw.', 'Eenfasig of driefasig, als je het weet.', 'Elektrische wagen, warmtepomp of batterij gepland.'],
      faq: [
        { q: 'Oost, west of zuid?', a: 'Zuid levert het meeste. Oost-west levert iets minder, maar beter verspreid over ochtend en avond, wanneer je verbruikt. Beide zijn vandaag verdedigbaar.' },
        { q: 'Moet je panelen reinigen?', a: 'Regen volstaat meestal. Reinigen heeft zin bij een boerderij, bomen of een drukke weg, of als de opbrengst zonder andere reden daalt.' },
      ],
    },
    en: {
      seoTitle: 'Solar panel cost in Belgium and the rules by Region',
      seoDescription: 'Expect €5,400 to €6,500 for 10 panels fitted, 6% VAT included. What support remains in Brussels, Wallonia and Flanders, and how many panels you need.',
      answer: 'A 10-panel system (4.5 kWp) usually costs €5,400 to €6,500 in Belgium, installation and 6% VAT included. For 14 panels, expect €6,900 to €8,500. The meter no longer runs backwards for new systems: what pays is the electricity you use as you produce it.',
      table: { title: 'Price by size', note: 'Installation and 6% VAT included, for a home over ten years old. Indicative ranges.' },
      sections: [
        { h: 'What changes by Region', list: ['Brussels: green certificates still exist. Since 2026 a small system must be fitted by a RESCert-certified installer to qualify.', 'Wallonia: no more support for small systems. Since 2024 you pay for what you draw and get a small amount per kWh fed in.', 'Flanders: no grant for new systems. Digital meter and a feed-in tariff from your supplier.'] },
        { h: 'How many panels?', p: 'Start from the yearly use on your bill. In Belgium 1 kWp yields roughly 900 to 1,000 kWh a year on a well-facing roof. For 3,500 kWh, 4 kWp is often enough. Go bigger only if an electric car or heat pump is coming: exported power earns little.' },
        { h: 'Before you sign', list: ['Have the roof checked: taking panels off in five years to redo the tiles is expensive.', 'Compare the output, inverter and workmanship warranties separately.', 'Ask who handles the inspection and the declaration to the grid operator.', 'Be wary of a “today only” offer on your doorstep.'] },
      ],
      ask: ['Your yearly use in kWh.', 'Type, direction and age of the roof, any shade.', 'Single or three-phase, if you know.', 'Electric car, heat pump or battery planned.'],
      faq: [
        { q: 'East, west or south?', a: 'South yields the most overall. East-west yields a little less but spreads it over morning and evening, when you use it. Both make sense today.' },
        { q: 'Do panels need cleaning?', a: 'Rain is usually enough. Cleaning is worth it near a farm, trees or a busy road, or if output drops for no other reason.' },
      ],
    },
  },
}

export default guide
