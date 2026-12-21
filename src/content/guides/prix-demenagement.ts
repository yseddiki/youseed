import { TRUSTUP, type GuideContent } from '../guide'

const guide: GuideContent = {
  rows: [
    { label: { fr: 'Studio (10 – 15 m³)', nl: 'Studio (10 – 15 m³)', en: 'Studio (10–15 m³)' }, value: [400, 700] },
    { label: { fr: 'Appartement 1 chambre (15 – 25 m³)', nl: 'Appartement 1 slaapkamer (15 – 25 m³)', en: 'One-bedroom flat (15–25 m³)' }, value: [600, 1000] },
    { label: { fr: 'Appartement 2 – 3 chambres (25 – 40 m³)', nl: 'Appartement 2 – 3 slaapkamers (25 – 40 m³)', en: 'Two or three-bedroom flat (25–40 m³)' }, value: [900, 1600] },
    { label: { fr: 'Maison 3 chambres (40 – 60 m³)', nl: 'Huis 3 slaapkamers (40 – 60 m³)', en: 'Three-bedroom house (40–60 m³)' }, value: [1400, 2500] },
    { label: { fr: 'Déménageur, camion compris', nl: 'Verhuizer, vrachtwagen inbegrepen', en: 'Mover, lorry included' }, value: [35, 60], unit: 'h' },
    { label: { fr: 'Monte-meubles, demi-journée', nl: 'Verhuislift, halve dag', en: 'Furniture lift, half a day' }, value: [100, 300] },
    { label: { fr: 'Garde-meubles', nl: 'Meubelbewaring', en: 'Storage' }, value: [50, 150], unit: 'month' },
    { label: { fr: 'Autorisation de stationnement', nl: 'Parkeervergunning voor de verhuis', en: 'Parking permit for the lorry' }, value: [15, 150] },
  ],
  sources: [TRUSTUP],
  copy: {
    fr: {
      seoTitle: 'Prix d’un déménagement en Belgique selon le volume (m³)',
      seoDescription: 'De 400 à 700 € pour un studio, 1 400 à 2 500 € pour une maison de trois chambres. Lift, emballage, stationnement : comment estimer ton volume et comparer.',
      answer: 'Un déménagement dans la même région coûte en général 400 à 700 € pour un studio, 900 à 1 600 € pour un appartement de deux ou trois chambres et 1 400 à 2 500 € pour une maison de trois chambres. Le volume, les étages et l’accès du camion font le prix, bien plus que la distance.',
      table: { title: 'Le prix selon le logement', note: 'Formule standard, déménagement local ou régional. Fourchettes indicatives.' },
      sections: [
        { h: 'Estimer ton volume sans te tromper', p: 'Compte grossièrement 1 m³ par grand meuble et 1 m³ pour dix cartons, puis ajoute la cave, le grenier et la terrasse : ce sont eux qu’on oublie. Un volume sous-estimé, c’est un deuxième voyage facturé le jour même.' },
        { h: 'Payer moins sans mauvaise surprise', list: ['Évite la fin du mois, le week-end et l’été : tout le monde déménage à ce moment-là.', 'Fais les cartons toi-même : l’emballage complet ajoute souvent 20 à 40 %.', 'Trie avant de demander les prix, pas après.', 'Compare toujours sur la même liste : volume, étages, lift, démontage, assurance.'] },
        { h: 'Le stationnement, l’oubli classique', p: 'En ville, réserve l’emplacement du camion auprès de la commune, au départ et à l’arrivée. Les délais et les prix changent d’une commune à l’autre : renseigne-toi dès que ta date est fixée. Certains déménageurs s’en chargent, demande-le dans le devis.' },
      ],
      ask: ['Les deux adresses, les étages, l’ascenseur et la distance jusqu’au camion.', 'Le volume ou la liste des gros meubles.', 'Ce qui est lourd ou fragile : piano, coffre, œuvre d’art.', 'La date, et si elle peut bouger de quelques jours.'],
      faq: [
        { q: 'Prix à l’heure ou forfait ?', a: 'Le forfait te protège si ça traîne ; l’heure est intéressante pour un petit volume bien préparé. Pour un forfait, le volume doit être écrit, sinon il peut être discuté le jour même.' },
        { q: 'Qui paie si un meuble est abîmé ?', a: 'Le déménageur est responsable de ce qu’il transporte, avec des limites écrites dans ses conditions. Note les dégâts sur le bon avant de signer, et demande le montant assuré dans le devis.' },
      ],
    },
    nl: {
      seoTitle: 'Prijs verhuis in België volgens volume (m³)',
      seoDescription: 'Van 400 tot 700 € voor een studio, 1.400 tot 2.500 € voor een huis met drie slaapkamers. Lift, inpakken, parkeren: zo schat je je volume en vergelijk je.',
      answer: 'Een verhuis binnen dezelfde regio kost meestal 400 tot 700 € voor een studio, 900 tot 1.600 € voor een appartement met twee of drie slaapkamers en 1.400 tot 2.500 € voor een huis met drie slaapkamers. Het volume, de verdiepingen en de toegang voor de vrachtwagen bepalen de prijs, veel meer dan de afstand.',
      table: { title: 'De prijs volgens de woning', note: 'Standaardformule, lokale of regionale verhuis. Richtprijzen.' },
      sections: [
        { h: 'Je volume juist schatten', p: 'Reken ruwweg 1 m³ per groot meubel en 1 m³ per tien dozen, en tel dan kelder, zolder en terras erbij: die vergeet iedereen. Een te laag volume betekent een tweede rit, op de dag zelf aangerekend.' },
        { h: 'Minder betalen zonder verrassingen', list: ['Vermijd het einde van de maand, het weekend en de zomer.', 'Pak zelf in: volledig laten inpakken kost vaak 20 tot 40 % extra.', 'Sorteer voor je prijzen vraagt, niet erna.', 'Vergelijk altijd op dezelfde lijst: volume, verdiepingen, lift, demontage, verzekering.'] },
        { h: 'Parkeren, wat iedereen vergeet', p: 'Reserveer in de stad de plaats voor de vrachtwagen bij de gemeente, bij vertrek en aankomst. Termijn en prijs verschillen per gemeente: vraag het na zodra je datum vastligt. Sommige verhuizers regelen het, vraag het in de offerte.' },
      ],
      ask: ['Beide adressen, verdiepingen, lift en de afstand tot de vrachtwagen.', 'Het volume of de lijst van grote meubels.', 'Wat zwaar of breekbaar is: piano, kluis, kunst.', 'De datum, en of die enkele dagen kan schuiven.'],
      faq: [
        { q: 'Uurprijs of vaste prijs?', a: 'Een vaste prijs beschermt je als het langer duurt; per uur is interessant voor een klein, goed voorbereid volume. Bij een vaste prijs moet het volume op papier staan.' },
        { q: 'Wie betaalt bij schade?', a: 'De verhuizer is verantwoordelijk voor wat hij vervoert, met grenzen in zijn voorwaarden. Noteer schade op de bon voor je tekent en vraag het verzekerde bedrag in de offerte.' },
      ],
    },
    en: {
      seoTitle: 'Moving cost in Belgium by volume (m³)',
      seoDescription: 'From €400 to €700 for a studio, €1,400 to €2,500 for a three-bedroom house. Lift, packing, parking: how to estimate your volume and compare.',
      answer: 'A move within the same region usually costs €400 to €700 for a studio, €900 to €1,600 for a two or three-bedroom flat and €1,400 to €2,500 for a three-bedroom house. Volume, floors and lorry access set the price far more than distance.',
      table: { title: 'Price by home', note: 'Standard service, local or regional move. Indicative ranges.' },
      sections: [
        { h: 'Estimating your volume', p: 'Count roughly 1 m³ per large item and 1 m³ per ten boxes, then add the cellar, attic and terrace: those are what people forget. An underestimate means a second trip billed on the day.' },
        { h: 'Paying less without surprises', list: ['Avoid month-ends, weekends and summer.', 'Pack yourself: full packing often adds 20 to 40%.', 'Sort things out before asking for prices, not after.', 'Always compare on the same list: volume, floors, lift, dismantling, insurance.'] },
        { h: 'Parking, the classic oversight', p: 'In town, reserve the lorry’s space with the municipality at both ends. Notice and price vary: ask as soon as your date is fixed. Some movers handle it, so ask in the quote.' },
      ],
      ask: ['Both addresses, floors, lift, and distance to the lorry.', 'The volume or a list of large items.', 'Anything heavy or fragile: piano, safe, artwork.', 'The date, and whether it can shift by a few days.'],
      faq: [
        { q: 'Hourly or fixed price?', a: 'A fixed price protects you if it drags on; hourly suits a small, well-prepared load. With a fixed price the volume must be in writing.' },
        { q: 'Who pays for damage?', a: 'The mover is responsible for what they carry, within limits set in their terms. Note any damage on the slip before signing, and ask for the insured amount in the quote.' },
      ],
    },
  },
}

export default guide
