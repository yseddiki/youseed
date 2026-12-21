import { TRUSTUP, type GuideContent } from '../guide'

const guide: GuideContent = {
  rows: [
    { label: { fr: 'Chaudière gaz murale, posée', nl: 'Wandketel op gas, geplaatst', en: 'Wall-hung gas boiler, fitted' }, value: [2500, 5000] },
    { label: { fr: 'Chaudière gaz au sol, posée', nl: 'Staande gasketel, geplaatst', en: 'Floor-standing gas boiler, fitted' }, value: [3500, 6500] },
    { label: { fr: 'dont main-d’œuvre pour un remplacement', nl: 'waarvan werkuren bij vervanging', en: 'of which labour for a replacement' }, value: [500, 1000] },
    { label: { fr: 'Tubage de la cheminée', nl: 'Schoorsteen tuberen', en: 'Flue lining' }, value: [500, 1500] },
    { label: { fr: 'Dépose de l’ancienne chaudière', nl: 'Oude ketel weghalen', en: 'Removing the old boiler' }, value: [100, 300] },
    { label: { fr: 'Évacuation des condensats', nl: 'Afvoer van condenswater', en: 'Condensate drain' }, value: [100, 300] },
  ],
  sources: [TRUSTUP, { name: 'Circulaire 2025/C/47, SPF Finances (analyse CallMePower)', url: 'https://callmepower.be/fr/energie/actualites/tva-21-pourcent-remplacement-chauffage-gaz-entretien-6' }],
  copy: {
    fr: {
      seoTitle: 'Prix d’une nouvelle chaudière en Belgique, pose et TVA comprises ?',
      seoDescription: 'Remplacer une chaudière gaz coûte en général 2 500 à 6 500 € en Belgique, plus le tubage. TVA à 21 % depuis juillet 2025. Réparer, remplacer ou passer à la pompe à chaleur.',
      answer: 'Remplacer une chaudière au gaz par une chaudière à condensation coûte en général 2 500 à 6 500 €, pose comprise. Ajoute 500 à 1 500 € si la cheminée doit être tubée. Depuis le 29 juillet 2025, la TVA est de 21 % sur une chaudière au gaz ou au mazout, même dans un logement ancien.',
      table: { title: 'Le prix, poste par poste', note: 'Fourchettes indicatives pour une maison ou un appartement. Demande si la TVA de 21 % est comprise.' },
      sections: [
        { h: 'Réparer ou remplacer ?', list: ['Moins de dix ans et une pièce courante en panne : répare.', 'Plus de quinze ans, des pannes répétées ou des pièces introuvables : compare avec un remplacement.', 'L’entretien et la réparation restent à 6 % de TVA dans un logement de plus de dix ans, le remplacement est à 21 %.', 'Un corps de chauffe percé se répare rarement à bon prix.'] },
        { h: 'Et la pompe à chaleur ?', p: 'Une pompe à chaleur air-eau coûte plus cher à l’achat (8 000 à 18 000 €), mais la TVA est de 6 % jusqu’en 2030. Elle est intéressante surtout si la maison est isolée ou si tu quittes le mazout. Demande les deux devis avant que la chaudière ne lâche : en plein hiver, on prend ce qui est en stock.' },
        { h: 'Gaz et mazout : ce qui n’est plus permis', p: 'À Bruxelles, on ne peut plus installer de nouvelle chaudière au mazout depuis juin 2025. En Wallonie, le mazout est exclu des constructions neuves depuis mars 2025. En Flandre, les constructions neuves ne se raccordent plus au gaz. Les règles changent vite : fais confirmer ton cas par le chauffagiste.' },
      ],
      ask: ['Combustible, marque, âge et puissance de la chaudière actuelle.', 'Maison ou appartement, surface, nombre de radiateurs et de salles de bain.', 'Le type de cheminée ou de sortie de fumée.', 'Si tu veux aussi un prix pour une pompe à chaleur.'],
      faq: [
        { q: 'Combien de temps dure le remplacement ?', a: 'Souvent une à deux journées pour une chaudière du même type. Un tubage, un changement de combustible ou de place prend plus longtemps : fais-le écrire dans le devis.' },
        { q: 'Le propriétaire doit-il payer la nouvelle chaudière ?', a: 'Oui en principe : le remplacement est à la charge du propriétaire, sauf si la panne vient d’un défaut d’entretien du locataire.' },
      ],
    },
    nl: {
      seoTitle: 'Nieuwe verwarmingsketel: prijs, plaatsing en btw in België',
      seoDescription: 'Een gasketel vervangen kost in België meestal 2.500 tot 6.500 €, plus het tuberen. Sinds juli 2025 geldt 21 % btw. Herstellen, vervangen of een warmtepomp?',
      answer: 'Een gasketel vervangen door een condensatieketel kost meestal 2.500 tot 6.500 €, plaatsing inbegrepen. Tel er 500 tot 1.500 € bij als de schoorsteen getubeerd moet worden. Sinds 29 juli 2025 betaal je 21 % btw op een gas- of stookolieketel, ook in een oude woning.',
      table: { title: 'De prijs, post per post', note: 'Richtprijzen voor een huis of appartement. Vraag of de 21 % btw inbegrepen is.' },
      sections: [
        { h: 'Herstellen of vervangen?', list: ['Jonger dan tien jaar en een gewoon onderdeel stuk: herstellen.', 'Ouder dan vijftien jaar, telkens defect of geen onderdelen meer: vergelijk met vervangen.', 'Onderhoud en herstelling blijven aan 6 % btw in een woning ouder dan tien jaar, vervangen is 21 %.', 'Een lekke warmtewisselaar is zelden goedkoop te herstellen.'] },
        { h: 'En een warmtepomp?', p: 'Een lucht-waterwarmtepomp is duurder in aankoop (8.000 tot 18.000 €), maar de btw is 6 % tot 2030. Ze is vooral interessant in een geïsoleerde woning of als je van stookolie afstapt. Vraag beide offertes voor de ketel het begeeft: midden in de winter neem je wat op voorraad is.' },
        { h: 'Gas en stookolie: wat niet meer mag', p: 'In Vlaanderen krijgt nieuwbouw geen aansluiting op aardgas meer. In Brussel mag sinds juni 2025 geen nieuwe stookolieketel meer geplaatst worden. In Wallonië is stookolie sinds maart 2025 uitgesloten in nieuwbouw. De regels veranderen snel: laat je situatie bevestigen door de installateur.' },
      ],
      ask: ['Brandstof, merk, leeftijd en vermogen van de huidige ketel.', 'Huis of appartement, oppervlakte, aantal radiatoren en badkamers.', 'Het type schoorsteen of rookafvoer.', 'Of je ook een prijs voor een warmtepomp wilt.'],
      faq: [
        { q: 'Hoelang duurt de vervanging?', a: 'Vaak een tot twee dagen voor hetzelfde type ketel. Tuberen, een andere brandstof of een andere plaats duurt langer: laat het op de offerte zetten.' },
        { q: 'Moet de eigenaar de nieuwe ketel betalen?', a: 'In principe wel: vervangen is voor de eigenaar, tenzij de huurder het onderhoud verwaarloosde.' },
      ],
    },
    en: {
      seoTitle: 'New boiler cost in Belgium: installation and VAT',
      seoDescription: 'Replacing a gas boiler usually costs €2,500 to €6,500 in Belgium, plus flue lining. VAT is 21% since July 2025. Repair, replace or switch to a heat pump?',
      answer: 'Replacing a gas boiler with a condensing one usually costs €2,500 to €6,500 including installation. Add €500 to €1,500 if the flue needs lining. Since 29 July 2025 VAT on a gas or oil boiler is 21%, even in an older home.',
      table: { title: 'The price, item by item', note: 'Indicative ranges for a house or flat. Ask whether the 21% VAT is included.' },
      sections: [
        { h: 'Repair or replace?', list: ['Under ten years old with a common part broken: repair.', 'Over fifteen, repeated breakdowns or no spare parts: compare with replacement.', 'Servicing and repair stay at 6% VAT in a home over ten years old; replacement is at 21%.', 'A leaking heat exchanger is rarely cheap to repair.'] },
        { h: 'What about a heat pump?', p: 'An air-to-water heat pump costs more to buy (€8,000 to €18,000), but VAT is 6% until 2030. It makes most sense in an insulated home or if you are leaving oil. Get both quotes before the boiler fails: in midwinter you take what is in stock.' },
        { h: 'Gas and oil: what is no longer allowed', p: 'In Brussels no new oil boiler can be installed since June 2025. Wallonia has excluded oil from new buildings since March 2025. In Flanders new buildings no longer get a gas connection. Rules change quickly: have the installer confirm your case.' },
      ],
      ask: ['Fuel, make, age and power of the current boiler.', 'House or flat, floor area, number of radiators and bathrooms.', 'The type of chimney or flue.', 'Whether you also want a heat pump price.'],
      faq: [
        { q: 'How long does it take?', a: 'Often one to two days for a like-for-like boiler. Flue lining, a new fuel or a new location takes longer: have it written in the quote.' },
        { q: 'Does the landlord pay for a new boiler?', a: 'In principle yes: replacement is for the landlord, unless the tenant neglected the servicing.' },
      ],
    },
  },
}

export default guide
