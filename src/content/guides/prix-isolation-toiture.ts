import { BOBEX, TRUSTUP, type GuideContent } from '../guide'

const guide: GuideContent = {
  rows: [
    { label: { fr: 'Plancher du grenier, isolant soufflé', nl: 'Zoldervloer, ingeblazen isolatie', en: 'Attic floor, blown insulation' }, value: [20, 50], unit: 'm2' },
    { label: { fr: 'Plancher du grenier, panneaux ou rouleaux', nl: 'Zoldervloer, platen of rollen', en: 'Attic floor, boards or rolls' }, value: [30, 60], unit: 'm2' },
    { label: { fr: 'Entre les chevrons, par l’intérieur', nl: 'Tussen de kepers, langs binnen', en: 'Between the rafters, from inside' }, value: [30, 60], unit: 'm2' },
    { label: { fr: 'Combles à aménager, avec finition', nl: 'Bewoonbare zolder, met afwerking', en: 'Loft to live in, with finishing' }, value: [50, 100], unit: 'm2' },
    { label: { fr: 'Par l’extérieur (sarking), sans la couverture', nl: 'Langs buiten (sarking), zonder dakbedekking', en: 'From outside (sarking), without the covering' }, value: [80, 150], unit: 'm2' },
    { label: { fr: 'Toit plat, par l’extérieur', nl: 'Plat dak, langs buiten', en: 'Flat roof, from outside' }, value: [45, 110], unit: 'm2' },
  ],
  sources: [TRUSTUP, BOBEX],
  copy: {
    fr: {
      seoTitle: 'Prix de l’isolation du toit au m² en Belgique (2026)',
      seoDescription: 'Isoler un toit coûte 20 à 60 € le m² par le plancher du grenier, 30 à 100 € par l’intérieur, 80 à 150 € par l’extérieur. Quelle technique choisir chez toi.',
      answer: 'Isoler un toit coûte en général 20 à 60 € le m² si tu isoles le plancher d’un grenier non habité, 30 à 100 € par l’intérieur entre les chevrons, et 80 à 150 € par l’extérieur (sarking). Si le grenier ne sert à rien, isoler son plancher est presque toujours le choix le moins cher.',
      table: { title: 'Le prix selon la technique', note: 'Fourchettes indicatives au m², fourniture et pose. La finition n’est pas toujours comprise.' },
      sections: [
        { h: 'Quelle technique pour ton toit ?', list: ['Grenier vide ou pour quelques cartons : isole le plancher. Moins de surface, pas d’échafaudage.', 'Combles habités, couverture en bon état : par l’intérieur. Tu perds quelques centimètres de hauteur.', 'Couverture à refaire : par l’extérieur, en même temps. La maison reste habitable et la charpente au chaud.', 'Toit plat : l’isolant va au-dessus de la structure. Par le dessous, l’humidité peut se condenser dans le toit.'] },
        { h: 'L’erreur qui coûte cher : oublier le pare-vapeur', p: 'Par l’intérieur, un écran étanche à l’air côté chaud empêche l’humidité de la maison d’aller mouiller l’isolant et le bois. Demande dans le devis quel écran est posé et comment les joints sont faits. Et prévois une ventilation : une maison mieux fermée doit respirer autrement.' },
        { h: 'Comparer deux devis', p: 'Regarde la résistance thermique R, pas seulement l’épaisseur : deux isolants de 20 cm n’isolent pas pareil. Compare à R égal, et vérifie ce que ta Région demande si tu vises un prêt ou une prime. Demande aussi si l’évacuation de l’ancien isolant est comprise.' },
      ],
      ask: ['Grenier habité, à aménager ou vide.', 'Surface du plancher ou du toit.', 'L’état de la couverture et de la sous-toiture.', 'Ce qui isole déjà, et une photo de l’intérieur du toit.'],
      faq: [
        { q: 'Puis-je encore avoir une aide ?', a: 'Ça dépend de ta Région et de tes revenus, et ça a beaucoup changé en 2026. Lis notre guide des primes avant de signer : dans certains cas, il faut un audit avant les travaux.' },
        { q: 'Peut-on isoler soi-même ?', a: 'Poser des rouleaux sur un plancher de grenier est à la portée d’un bricoleur soigneux, avec 21 % de TVA sur les matériaux. Sur un toit habité, l’étanchéité à l’air demande plus de métier.' },
      ],
    },
    nl: {
      seoTitle: 'Prijs dakisolatie per m² in België (2026)',
      seoDescription: 'Een dak isoleren kost 20 tot 60 € per m² via de zoldervloer, 30 tot 100 € langs binnen, 80 tot 150 € langs buiten. Welke techniek past bij jouw dak.',
      answer: 'Een dak isoleren kost meestal 20 tot 60 € per m² als je de vloer van een onbewoonde zolder isoleert, 30 tot 100 € langs binnen tussen de kepers en 80 tot 150 € langs buiten (sarking). Gebruik je de zolder niet, dan is de vloer isoleren bijna altijd het goedkoopst.',
      table: { title: 'De prijs volgens de techniek', note: 'Richtprijzen per m², levering en plaatsing. De afwerking is niet altijd inbegrepen.' },
      sections: [
        { h: 'Welke techniek voor jouw dak?', list: ['Zolder leeg of voor enkele dozen: isoleer de vloer. Minder oppervlakte, geen stelling.', 'Bewoonde zolder, dakbedekking in goede staat: langs binnen. Je verliest enkele centimeters.', 'Dakbedekking aan vervanging toe: langs buiten, tegelijk. Je blijft wonen en het gebinte blijft warm.', 'Plat dak: de isolatie komt boven op de structuur. Langs onder kan vocht in het dak condenseren.'] },
        { h: 'De dure fout: het dampscherm vergeten', p: 'Langs binnen houdt een luchtdicht scherm aan de warme kant het vocht van de woning uit de isolatie en het hout. Vraag op de offerte welk scherm geplaatst wordt en hoe de naden gedicht worden. Voorzie ook ventilatie: een dichtere woning moet anders ademen.' },
        { h: 'Twee offertes vergelijken', p: 'Kijk naar de R-waarde, niet enkel naar de dikte: twee isolaties van 20 cm isoleren niet even goed. Vergelijk bij gelijke R-waarde en check wat je gewest vraagt voor een premie of lening. Vraag ook of het afvoeren van de oude isolatie inbegrepen is.' },
      ],
      ask: ['Zolder bewoond, in te richten of leeg.', 'Oppervlakte van de vloer of het dak.', 'De staat van de dakbedekking en het onderdak.', 'Wat er al isoleert, en een foto van de binnenkant van het dak.'],
      faq: [
        { q: 'Krijg ik nog steun?', a: 'Dat hangt af van je gewest en je inkomen, en er is veel veranderd in 2026. Lees onze gids over premies voor je tekent.' },
        { q: 'Kan ik zelf isoleren?', a: 'Rollen op een zoldervloer leggen kan een zorgvuldige doe-het-zelver, met 21 % btw op het materiaal. Bij een bewoonde zolder vraagt luchtdichtheid meer vakkennis.' },
      ],
    },
    en: {
      seoTitle: 'Roof insulation cost per m² in Belgium (2026)',
      seoDescription: 'Insulating a roof costs €20 to €60 per m² via the attic floor, €30 to €100 from inside, €80 to €150 from outside. Which method suits your home.',
      answer: 'Insulating a roof usually costs €20 to €60 per m² if you insulate the floor of an unused attic, €30 to €100 from inside between the rafters, and €80 to €150 from outside (sarking). If you do not use the attic, insulating its floor is almost always the cheapest choice.',
      table: { title: 'Price by method', note: 'Indicative ranges per m², supplied and fitted. Finishing is not always included.' },
      sections: [
        { h: 'Which method for your roof?', list: ['Attic empty or holding a few boxes: insulate the floor. Less area, no scaffolding.', 'Loft lived in, covering in good shape: from inside. You lose a few centimetres.', 'Covering due for replacement: from outside, at the same time. You stay in the house and the timbers stay warm.', 'Flat roof: insulation goes above the structure. From below, moisture can condense in the roof.'] },
        { h: 'The costly mistake: no vapour barrier', p: 'From inside, an airtight layer on the warm side keeps household moisture out of the insulation and timber. Ask which membrane is used and how the joints are sealed. Plan ventilation too: a tighter house has to breathe another way.' },
        { h: 'Comparing two quotes', p: 'Look at the thermal resistance R, not just thickness: two 20 cm products do not insulate equally. Compare at equal R and check what your Region requires for a grant or loan. Ask whether removing the old insulation is included.' },
      ],
      ask: ['Attic lived in, to be converted, or empty.', 'Area of the floor or roof.', 'State of the covering and underlay.', 'What insulation exists, and a photo of the roof from inside.'],
      faq: [
        { q: 'Can I still get help?', a: 'It depends on your Region and income, and much changed in 2026. Read our grants guide before signing: in some cases an audit must come first.' },
        { q: 'Can I do it myself?', a: 'Laying rolls on an attic floor is within reach of a careful DIYer, with 21% VAT on materials. In a lived-in loft, airtightness takes more skill.' },
      ],
    },
  },
}

export default guide
