import { TRUSTUP, type GuideContent } from '../guide'

const guide: GuideContent = {
  rows: [
    { label: { fr: 'Recherche de la fuite', nl: 'Lek opsporen', en: 'Finding the leak' }, value: [150, 350] },
    { label: { fr: 'Quelques tuiles ou ardoises cassées', nl: 'Enkele gebroken pannen of leien', en: 'A few broken tiles or slates' }, value: [150, 400] },
    { label: { fr: 'Solin (raccord avec un mur ou une cheminée)', nl: 'Loodslab (aansluiting muur of schoorsteen)', en: 'Flashing (joint with a wall or chimney)' }, value: [200, 500] },
    { label: { fr: 'Toit plat : réparer la membrane', nl: 'Plat dak: membraan herstellen', en: 'Flat roof: patching the membrane' }, value: [300, 800] },
    { label: { fr: 'Noue en zinc', nl: 'Zinken kilgoot', en: 'Zinc valley' }, value: [400, 1000] },
    { label: { fr: 'Bâche d’urgence', nl: 'Noodzeil', en: 'Emergency tarpaulin' }, value: [200, 600] },
  ],
  sources: [TRUSTUP],
  copy: {
    fr: {
      seoTitle: 'Fuite de toiture : que faire tout de suite, prix et assurance',
      seoDescription: 'De l’eau au plafond ? Les gestes à faire, d’où vient en général la fuite, ce que coûte la réparation (150 à 1 000 € le plus souvent) et ce que l’assurance couvre.',
      answer: 'Mets un seau, éloigne ce qui craint l’eau, coupe l’électricité si l’eau approche d’un luminaire, et prends des photos datées. Ne monte pas sur un toit mouillé. Une réparation courante coûte en général 150 à 1 000 € ; une bâche provisoire, 200 à 600 €, davantage le soir et le week-end.',
      table: { title: 'Ce que coûte la réparation', note: 'Prix indicatifs en journée. L’échafaudage, s’il en faut un, s’ajoute.' },
      sections: [
        { h: 'D’où vient l’eau ?', list: ['Juste après la pluie et le vent : tuile déplacée ou cassée.', 'Au pied d’une cheminée ou d’un mur : le solin a lâché.', 'Sur un toit plat, longtemps après la pluie : membrane percée ou évacuation bouchée.', 'Par temps froid et sec : c’est peut-être de la condensation, pas une fuite.', 'La tache au plafond n’est pas toujours sous le trou : l’eau suit la charpente.'] },
        { h: 'L’assurance habitation', p: 'Elle couvre en général les dégâts dus à un événement soudain comme une tempête ou la grêle, pas l’usure ni le manque d’entretien. Déclare vite, souvent dans les huit jours, envoie les photos et un devis, et attends l’accord de l’expert avant la réparation définitive. La mise à l’abri, elle, n’attend pas : garde la facture.' },
        { h: 'Réparer ou refaire ?', p: 'Une fuite isolée sur un toit sain se répare. Si les tuiles s’effritent, si la sous-toiture manque ou si c’est la troisième fuite en deux ans, demande aussi le prix d’une rénovation : quelques réparations successives coûtent vite une partie du nouveau toit.' },
      ],
      ask: ['Le type de toit : tuiles, ardoises, plat.', 'Où l’eau arrive à l’intérieur et depuis quand.', 'La hauteur et l’accès : rue, jardin, étages.', 'Des photos du plafond et du toit, prises depuis le sol.'],
      faq: [
        { q: 'Le couvreur peut-il venir sous la pluie ?', a: 'Pour poser une bâche, parfois. Pour réparer, il faut en général un toit sec, surtout pour coller une membrane. En cas de vent fort, personne ne devrait monter.' },
        { q: 'Je suis locataire : qui appelle ?', a: 'Préviens ton propriétaire tout de suite, par écrit et avec des photos : la toiture est à sa charge. En copropriété, c’est le syndic.' },
      ],
    },
    nl: {
      seoTitle: 'Daklek: wat meteen doen, prijs en verzekering',
      seoDescription: 'Water aan het plafond? Wat je meteen doet, waar het lek meestal zit, wat de herstelling kost (vaak 150 tot 1.000 €) en wat de verzekering dekt.',
      answer: 'Zet een emmer, haal weg wat niet nat mag worden, schakel de stroom uit als het water bij een lamp komt en neem foto’s met datum. Klim niet op een nat dak. Een gewone herstelling kost meestal 150 tot 1.000 €; een noodzeil 200 tot 600 €, meer ’s avonds en in het weekend.',
      table: { title: 'Wat de herstelling kost', note: 'Richtprijzen overdag. Een stelling, als die nodig is, komt erbij.' },
      sections: [
        { h: 'Waar komt het water vandaan?', list: ['Vlak na regen en wind: een verschoven of gebroken pan.', 'Aan de voet van een schoorsteen of muur: de loodslab is los.', 'Op een plat dak, lang na de regen: een gaatje in het membraan of een verstopte afvoer.', 'Bij koud en droog weer: misschien condens, geen lek.', 'De vlek zit niet altijd onder het gat: water volgt het gebinte.'] },
        { h: 'De woningverzekering', p: 'Ze dekt meestal schade door iets plots, zoals storm of hagel, niet door slijtage of gebrek aan onderhoud. Geef het snel aan, vaak binnen acht dagen, stuur foto’s en een offerte en wacht op het akkoord van de expert voor de definitieve herstelling. Afdekken mag meteen: bewaar de factuur.' },
        { h: 'Herstellen of vernieuwen?', p: 'Eén lek op een gezond dak herstel je. Brokkelen de pannen af, ontbreekt het onderdak of is het het derde lek in twee jaar, vraag dan ook een prijs voor een nieuw dak: enkele herstellingen na elkaar kosten al snel een deel daarvan.' },
      ],
      ask: ['Het type dak: pannen, leien, plat.', 'Waar het water binnenkomt en sinds wanneer.', 'Hoogte en toegang: straat, tuin, verdiepingen.', 'Foto’s van het plafond en van het dak, vanaf de grond.'],
      faq: [
        { q: 'Kan een dakdekker in de regen komen?', a: 'Voor een zeil soms. Voor een herstelling moet het dak meestal droog zijn, zeker om een membraan te kleven. Bij harde wind mag niemand het dak op.' },
        { q: 'Ik ben huurder: wie belt?', a: 'Verwittig je verhuurder meteen, schriftelijk en met foto’s: het dak is voor zijn rekening. In een mede-eigendom is het de syndicus.' },
      ],
    },
    en: {
      seoTitle: 'Roof leak: what to do now, repair cost and insurance',
      seoDescription: 'Water coming through the ceiling? What to do at once, where the leak usually is, what the repair costs (often €150 to €1,000) and what insurance covers.',
      answer: 'Put a bucket down, move what must stay dry, cut the power if water nears a light, and take dated photos. Do not climb on a wet roof. A common repair usually costs €150 to €1,000; a temporary tarpaulin €200 to €600, more in the evening and at weekends.',
      table: { title: 'What the repair costs', note: 'Indicative daytime prices. Scaffolding, if needed, is extra.' },
      sections: [
        { h: 'Where does the water come from?', list: ['Right after rain and wind: a shifted or broken tile.', 'At the foot of a chimney or wall: the flashing has failed.', 'On a flat roof, long after the rain: a pierced membrane or blocked outlet.', 'In cold, dry weather: perhaps condensation, not a leak.', 'The stain is not always below the hole: water follows the timbers.'] },
        { h: 'Home insurance', p: 'It usually covers sudden events such as a storm or hail, not wear or poor maintenance. Report it quickly, often within eight days, send photos and a quote, and wait for the assessor’s agreement before the final repair. Making it watertight cannot wait: keep the invoice.' },
        { h: 'Repair or replace?', p: 'One leak on a sound roof gets repaired. If tiles are crumbling, there is no underlay, or it is the third leak in two years, ask for a renovation price too: a few repairs soon add up to part of a new roof.' },
      ],
      ask: ['The roof: tiles, slates, flat.', 'Where the water comes in and since when.', 'Height and access: street, garden, floors.', 'Photos of the ceiling, and of the roof from the ground.'],
      faq: [
        { q: 'Can a roofer come in the rain?', a: 'Sometimes, to lay a tarpaulin. Repairs usually need a dry roof, especially to bond a membrane. In strong wind nobody should go up.' },
        { q: 'I rent: who calls?', a: 'Tell your landlord at once, in writing and with photos: the roof is their responsibility. In a shared building it is the property manager.' },
      ],
    },
  },
}

export default guide
