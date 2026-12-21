import { BOBEX, type GuideContent } from '../guide'

const guide: GuideContent = {
  rows: [
    { label: { fr: 'Diagnostic, parfois gratuit', nl: 'Diagnose, soms gratis', en: 'Survey, sometimes free' }, value: [150, 400] },
    { label: { fr: 'Humidité ascensionnelle : injection', nl: 'Opstijgend vocht: injectie', en: 'Rising damp: injection' }, value: [100, 200], unit: 'm' },
    { label: { fr: 'Façade : traitement hydrofuge', nl: 'Gevel: waterafstotende behandeling', en: 'Façade: water-repellent treatment' }, value: [8, 25], unit: 'm2' },
    { label: { fr: 'Façade : refaire les joints', nl: 'Gevel: opnieuw voegen', en: 'Façade: repointing' }, value: [40, 60], unit: 'm2' },
    { label: { fr: 'Cave : cuvelage', nl: 'Kelder: kuipen', en: 'Cellar: tanking' }, value: [50, 300], unit: 'm2' },
    { label: { fr: 'Condensation : ventilation simple flux', nl: 'Condens: ventilatie systeem C', en: 'Condensation: extract ventilation' }, value: [1500, 3500] },
  ],
  sources: [BOBEX],
  copy: {
    fr: {
      seoTitle: 'Mur humide : reconnaître la cause, traitement et prix',
      seoDescription: 'Tache au bas du mur, dans un coin ou après la pluie : trois causes, trois traitements. Prix de l’injection, du cuvelage et de la ventilation en Belgique.',
      answer: 'Regarde où est la tache. En bas du mur, jusqu’à un mètre environ, toute l’année : humidité ascensionnelle. Après la pluie, sur un mur exposé : infiltration. Dans les coins, derrière les armoires, en hiver : condensation. Chaque cause a son traitement, et payer le mauvais ne sert à rien.',
      table: { title: 'Le prix selon le traitement', note: 'Prix indicatifs hors TVA.' },
      sections: [
        { h: 'Trois tests simples', list: ['Colle un carré d’aluminium ménager sur le mur avec du ruban étanche, deux jours. De l’eau côté pièce : condensation. De l’eau côté mur : l’humidité vient du mur.', 'Note la tache au crayon et regarde-la après une grosse pluie : si elle grandit, cherche un joint, une gouttière ou un tuyau.', 'Ferme l’eau une nuit et lis le compteur : s’il bouge, c’est une fuite, pas de l’humidité.'] },
        { h: 'Ce qu’il faut faire, cause par cause', list: ['Ascensionnelle : injecter un produit au bas du mur pour bloquer l’eau, puis laisser sécher. Le mur met souvent des mois à sécher : ne replâtre pas trop tôt.', 'Infiltration : réparer d’abord ce qui laisse entrer l’eau (joints, gouttière, seuil), puis protéger la façade.', 'Condensation : ventiler, chauffer régulièrement et isoler les parois froides. L’injection n’y changera rien.'] },
        { h: 'Le piège du diagnostic gratuit', p: 'Une société qui ne vend que de l’injection risque de voir de l’humidité ascensionnelle partout. Fais venir au moins deux entreprises, demande une mesure et la cause écrite dans le devis, et la durée de la garantie. Un diagnostic payant par quelqu’un qui ne vend pas de travaux vaut souvent son prix.' },
      ],
      ask: ['Où est la tache : bas, haut, coin, cave, et sa hauteur.', 'Quand elle grandit : pluie, hiver, toute l’année.', 'Sel blanc, moisissure ou peinture qui cloque.', 'Des photos dedans et du mur dehors au même endroit.'],
      faq: [
        { q: 'La peinture anti-humidité suffit-elle ?', a: 'Elle cache la tache quelques mois. Sur un mur qui prend l’eau, elle l’enferme et la tache ressort plus loin. Traite la cause d’abord.' },
        { q: 'L’humidité est-elle dangereuse ?', a: 'Les moisissures irritent les voies respiratoires, surtout chez les enfants et les personnes asthmatiques. Aère, nettoie les petites surfaces et ne laisse pas traîner la cause.' },
      ],
    },
    nl: {
      seoTitle: 'Vochtige muur: oorzaak herkennen, behandeling en prijs',
      seoDescription: 'Vlek onderaan, in een hoek of na regen: drie oorzaken, drie behandelingen. Prijs van injectie, kelder kuipen en ventilatie in België.',
      answer: 'Kijk waar de vlek zit. Onderaan de muur, tot ongeveer een meter, het hele jaar: opstijgend vocht. Na regen, op een blootgestelde muur: doorslaand vocht. In hoeken, achter kasten, in de winter: condens. Elke oorzaak heeft haar behandeling, de verkeerde betalen helpt niets.',
      table: { title: 'De prijs volgens de behandeling', note: 'Richtprijzen zonder btw.' },
      sections: [
        { h: 'Drie eenvoudige tests', list: ['Kleef twee dagen een stuk aluminiumfolie luchtdicht op de muur. Water aan de kamerkant: condens. Water aan de muurkant: het vocht komt uit de muur.', 'Teken de vlek af met potlood en kijk na zware regen: wordt ze groter, zoek dan een voeg, goot of buis.', 'Draai een nacht het water dicht en lees de meter af: beweegt die, dan is het een lek.'] },
        { h: 'Wat te doen per oorzaak', list: ['Opstijgend: een product onderaan de muur injecteren en dan laten drogen. Dat duurt vaak maanden: pleister niet te vroeg.', 'Doorslaand: herstel eerst waar het water binnenkomt (voegen, goot, dorpel) en bescherm dan de gevel.', 'Condens: ventileer, verwarm regelmatig en isoleer koude vlakken. Injectie verandert hier niets.'] },
        { h: 'De val van de gratis diagnose', p: 'Een bedrijf dat enkel injectie verkoopt, ziet al snel overal opstijgend vocht. Laat minstens twee bedrijven komen, vraag een meting en de oorzaak op papier, en de duur van de garantie. Een betaalde diagnose door iemand die geen werken verkoopt is vaak haar geld waard.' },
      ],
      ask: ['Waar de vlek zit: onder, boven, hoek, kelder, en hoe hoog.', 'Wanneer ze groeit: regen, winter, het hele jaar.', 'Wit zout, schimmel of afbladderende verf.', 'Foto’s binnen en van dezelfde plek buiten.'],
      faq: [
        { q: 'Volstaat vochtwerende verf?', a: 'Ze verbergt de vlek enkele maanden. Op een natte muur sluit ze het vocht op en komt de vlek ernaast terug. Pak eerst de oorzaak aan.' },
        { q: 'Is vocht gevaarlijk?', a: 'Schimmel irriteert de luchtwegen, vooral bij kinderen en mensen met astma. Verlucht, maak kleine plekken schoon en laat de oorzaak niet aanslepen.' },
      ],
    },
    en: {
      seoTitle: 'Damp wall: finding the cause, treatment and price',
      seoDescription: 'Stain at the foot of the wall, in a corner or after rain: three causes, three treatments. Prices for injection, cellar tanking and ventilation in Belgium.',
      answer: 'Look at where the stain is. At the foot of the wall, up to about a metre, all year: rising damp. After rain on an exposed wall: penetration. In corners and behind wardrobes in winter: condensation. Each cause has its own treatment, and paying for the wrong one achieves nothing.',
      table: { title: 'Price by treatment', note: 'Indicative prices before VAT.' },
      sections: [
        { h: 'Three simple tests', list: ['Tape a square of kitchen foil airtight to the wall for two days. Water on the room side: condensation. On the wall side: the damp comes from the wall.', 'Pencil round the stain and check after heavy rain: if it grows, look for a joint, gutter or pipe.', 'Turn the water off overnight and read the meter: if it moves, it is a leak.'] },
        { h: 'What to do for each cause', list: ['Rising: inject a product at the foot of the wall, then let it dry. That often takes months: do not replaster too soon.', 'Penetrating: first repair where water gets in (joints, gutter, sill), then protect the façade.', 'Condensation: ventilate, heat regularly and insulate cold surfaces. Injection will change nothing.'] },
        { h: 'The free-survey trap', p: 'A company that only sells injection tends to see rising damp everywhere. Have at least two companies in, ask for a measurement and the cause in writing, and the length of the guarantee. A paid survey by someone who sells no work is often worth it.' },
      ],
      ask: ['Where the stain is: low, high, corner, cellar, and its height.', 'When it grows: rain, winter, all year.', 'White salts, mould or blistering paint.', 'Photos inside, and of the same spot outside.'],
      faq: [
        { q: 'Is damp-proof paint enough?', a: 'It hides the stain for a few months. On a wet wall it traps the water and the stain returns next to it. Treat the cause first.' },
        { q: 'Is damp dangerous?', a: 'Mould irritates the airways, especially in children and people with asthma. Air the room, clean small patches and do not leave the cause.' },
      ],
    },
  },
}

export default guide
