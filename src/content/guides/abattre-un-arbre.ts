import { TRUSTUP, type GuideContent } from '../guide'

const guide: GuideContent = {
  rows: [
    { label: { fr: 'Moins de 5 m', nl: 'Minder dan 5 m', en: 'Under 5 m' }, value: [200, 500] },
    { label: { fr: 'De 5 à 10 m', nl: '5 tot 10 m', en: '5 to 10 m' }, value: [450, 900] },
    { label: { fr: 'De 10 à 20 m', nl: '10 tot 20 m', en: '10 to 20 m' }, value: [900, 2500] },
    { label: { fr: 'De 20 à 30 m', nl: '20 tot 30 m', en: '20 to 30 m' }, value: [2500, 4500] },
    { label: { fr: 'Enlever la souche', nl: 'Stronk verwijderen', en: 'Removing the stump' }, value: [75, 400] },
    { label: { fr: 'Évacuer le bois et les branches', nl: 'Hout en takken afvoeren', en: 'Taking away wood and branches' }, value: [60, 300] },
  ],
  sources: [
    TRUSTUP,
    { name: 'Urban.brussels, arbres et permis', url: 'https://urbanisme.irisnet.be/publications/publications-1/2022/les-interventions-sur-un-arbre-soumises-a-permis-durbanisme' },
    { name: 'Bruxelles Environnement, protection des espèces', url: 'https://environnement.brussels/citoyen/reglementation/obligations-et-autorisations/legislation-et-interdictions-pour-la-protection-des-especes-animales-et-vegetales-bruxelles' },
    { name: 'Wallonie.be, intervenir sur un arbre', url: 'https://www.wallonie.be/fr/demarches/intervenir-sur-un-arbre-une-haie-ou-un-arbuste-en-wallonie' },
    { name: 'Vlaanderen.be, bomen vellen', url: 'https://www.vlaanderen.be/omgevingsvergunning/stedenbouwkundige-handelingen/bomen-vellen-en-ontbossen' },
  ],
  copy: {
    fr: {
      seoTitle: 'Abattre un arbre en Belgique : permis par Région et prix',
      seoDescription: 'À Bruxelles, un permis dès 40 cm de tour de tronc. En Flandre, dès 1 m avec des exceptions au jardin. En Wallonie, arbres remarquables et zones vertes. Et le prix : 200 à 4 500 €.',
      answer: 'Ça dépend de ta Région. À Bruxelles, il faut en général un permis dès que le tronc fait 40 cm de tour à 1,5 m du sol et que l’arbre atteint 4 m. En Flandre et en Wallonie, beaucoup d’arbres de jardin en sont dispensés, sauf cas protégés. L’abattage coûte en général 200 à 4 500 € selon la hauteur.',
      table: { title: 'Le prix selon la hauteur', note: 'Prix indicatifs hors TVA. Un arbre à démonter branche par branche, près d’un toit ou d’une ligne, coûte plus cher.' },
      sections: [
        { h: 'Bruxelles', p: 'Permis d’urbanisme pour un arbre à haute tige : au moins 40 cm de circonférence à 1,5 m du sol et au moins 4 m de haut. Un arbre mort ou dépérissant peut en être dispensé hors des zones vertes. Il est aussi interdit d’abattre ou d’élaguer entre le 1er avril et le 15 août, pour protéger les nids, sauf dérogation.' },
        { h: 'Wallonie', p: 'Le permis vise surtout les arbres remarquables, les arbres isolés à haute tige en zone d’espaces verts et certaines haies ou allées. Un arbre ordinaire dans un jardin en zone d’habitat y échappe souvent, mais la commune peut avoir ses propres règles : appelle-la.' },
        { h: 'Flandre', p: 'Il faut un permis pour un arbre d’au moins 1 m de circonférence, mesuré à 1 m du sol. Une dispense existe pour un jardin en zone d’habitat, à moins de 15 m de la maison, hors forêt. La commune peut être plus stricte.' },
        { h: 'Avant que la tronçonneuse démarre', list: ['Demande une réponse écrite de la commune, même pour dire qu’il ne faut rien.', 'Vérifie à qui est l’arbre s’il est sur la limite.', 'Regarde s’il y a un nid : même hors de Bruxelles, mieux vaut attendre la fin de l’été.', 'Exige la preuve d’assurance responsabilité de l’entreprise.'] },
      ],
      ask: ['La hauteur et le tour du tronc, même approximatifs.', 'Ce qu’il y a autour : maison, câbles, clôture, voisin.', 'L’accès pour une machine.', 'Souche et bois : à enlever ou à laisser sur place.'],
      faq: [
        { q: 'L’arbre du voisin dépasse chez moi, que faire ?', a: 'Parle-lui d’abord, puis écris-lui. Tu ne peux pas couper son arbre toi-même sans suivre les règles : un juge de paix peut aider gratuitement par une conciliation.' },
        { q: 'Quelle TVA sur un abattage ?', a: 'En général 21 %, comme les autres travaux de jardin.' },
      ],
    },
    nl: {
      seoTitle: 'Boom kappen in België: vergunning per gewest en prijs',
      seoDescription: 'In Vlaanderen een vergunning vanaf 1 m omtrek, met uitzonderingen in de tuin. In Brussel al vanaf 40 cm. En de prijs: 200 tot 4.500 € volgens de hoogte.',
      answer: 'Dat hangt af van je gewest. In Vlaanderen heb je een vergunning nodig voor een boom van minstens 1 m omtrek, met een vrijstelling voor veel tuinen dicht bij de woning. In Brussel is het al vanaf 40 cm omtrek. Kappen kost meestal 200 tot 4.500 € volgens de hoogte.',
      table: { title: 'De prijs volgens de hoogte', note: 'Richtprijzen zonder btw. Een boom die tak per tak weg moet, bij een dak of kabel, kost meer.' },
      sections: [
        { h: 'Vlaanderen', p: 'Een omgevingsvergunning is nodig voor een hoogstammige boom met een omtrek van minstens 1 m, gemeten op 1 m hoogte. Je bent vrijgesteld als de boom in een woongebied staat (geen woonpark), op maximaal 15 m van een vergunde woning en niet in een bos. Je gemeente kan strenger zijn: vraag het na.' },
        { h: 'Brussel', p: 'Een stedenbouwkundige vergunning is nodig vanaf 40 cm omtrek op 1,5 m hoogte en een hoogte van minstens 4 m. Een dode of kwijnende boom kan buiten groene zones vrijgesteld zijn. Tussen 1 april en 15 augustus is kappen en snoeien verboden om nesten te beschermen, behalve met een afwijking.' },
        { h: 'Wallonië', p: 'De vergunning geldt vooral voor merkwaardige bomen, alleenstaande hoogstammen in groengebied en sommige hagen en dreven. Een gewone tuinboom in woongebied valt er vaak buiten, maar de gemeente kan eigen regels hebben.' },
        { h: 'Voor de kettingzaag start', list: ['Vraag een schriftelijk antwoord van de gemeente, ook als er niets nodig is.', 'Kijk van wie de boom is als hij op de grens staat.', 'Kijk of er een nest is: ook buiten Brussel wacht je beter tot na de zomer.', 'Vraag het bewijs van aansprakelijkheidsverzekering.'] },
      ],
      ask: ['Hoogte en omtrek, ook ongeveer.', 'Wat eromheen staat: huis, kabels, omheining, buren.', 'De toegang voor een machine.', 'Stronk en hout: weg of laten liggen.'],
      faq: [
        { q: 'De boom van de buur hangt over, wat nu?', a: 'Praat eerst, schrijf daarna. Je mag zijn boom niet zomaar zelf kappen. De vrederechter kan gratis helpen met een verzoening.' },
        { q: 'Welke btw geldt?', a: 'Meestal 21 %, zoals voor ander tuinwerk.' },
      ],
    },
    en: {
      seoTitle: 'Cutting down a tree in Belgium: permits by Region and price',
      seoDescription: 'In Brussels a permit from 40 cm trunk girth. In Flanders from 1 m, with garden exemptions. In Wallonia, remarkable trees and green zones. Price: €200 to €4,500.',
      answer: 'It depends on your Region. In Brussels you usually need a permit once the trunk is 40 cm round at 1.5 m from the ground and the tree is 4 m tall. In Flanders and Wallonia many garden trees are exempt, except protected ones. Felling usually costs €200 to €4,500 depending on height.',
      table: { title: 'Price by height', note: 'Indicative prices before VAT. A tree taken down branch by branch, near a roof or a cable, costs more.' },
      sections: [
        { h: 'Brussels', p: 'A planning permit is required for a tall tree: at least 40 cm in girth at 1.5 m and at least 4 m high. A dead or dying tree may be exempt outside green zones. Felling and pruning are also banned between 1 April and 15 August to protect nests, unless you get a derogation.' },
        { h: 'Wallonia', p: 'Permits mostly concern remarkable trees, isolated tall trees in green zones and certain hedges or avenues. An ordinary garden tree in a residential zone often falls outside, but the municipality may have its own rules: call them.' },
        { h: 'Flanders', p: 'You need a permit for a tree at least 1 m in girth, measured 1 m from the ground. There is an exemption for a garden in a residential zone, within 15 m of the house and outside a forest. The municipality may be stricter.' },
        { h: 'Before the chainsaw starts', list: ['Get a written answer from the municipality, even if nothing is needed.', 'Check who owns the tree if it stands on the boundary.', 'Look for a nest: even outside Brussels it is better to wait until late summer.', 'Ask for proof of the company’s liability insurance.'] },
      ],
      ask: ['Height and trunk girth, even roughly.', 'What is around it: house, cables, fence, neighbour.', 'Access for a machine.', 'Stump and wood: take away or leave.'],
      faq: [
        { q: 'My neighbour’s tree overhangs: what can I do?', a: 'Talk first, then write. You cannot simply cut it down yourself. A justice of the peace can help with a free conciliation.' },
        { q: 'What VAT applies?', a: 'Usually 21%, like other garden work.' },
      ],
    },
  },
}

export default guide
