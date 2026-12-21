import { TRUSTUP, type GuideContent } from '../guide'

const guide: GuideContent = {
  rows: [
    { label: { fr: 'Murs creux, isolant injecté', nl: 'Spouwmuur, ingespoten isolatie', en: 'Cavity walls, injected insulation' }, value: [15, 32], unit: 'm2' },
    { label: { fr: 'Par l’extérieur, finition crépi', nl: 'Langs buiten, afwerking met crepi', en: 'External, rendered finish' }, value: [100, 250], unit: 'm2' },
    { label: { fr: 'Par l’extérieur, bardage en bois', nl: 'Langs buiten, houten gevelbekleding', en: 'External, timber cladding' }, value: [150, 250], unit: 'm2' },
    { label: { fr: 'Crépi seul, sans isolation', nl: 'Enkel crepi, zonder isolatie', en: 'Render only, no insulation' }, value: [35, 120], unit: 'm2' },
  ],
  sources: [TRUSTUP, { name: 'Test-Achats, isolation des murs extérieurs', url: 'https://www.test-achats.be/maison-energie/isolation/dossier/isolation-murs-exterieurs/prix-et-primes' }],
  copy: {
    fr: {
      seoTitle: 'Prix isolation façade et murs creux au m² en Belgique',
      seoDescription: 'Isoler des murs creux coûte 15 à 32 € le m², une façade par l’extérieur avec crépi 100 à 250 €. Comment savoir quel mur tu as, et quelle technique choisir.',
      answer: 'Remplir des murs creux coûte en général 15 à 32 € le m² en Belgique ; isoler par l’extérieur avec un crépi, 100 à 250 €. La première question est donc : as-tu un vide dans tes murs ? Beaucoup de maisons belges construites après la guerre en ont un, et c’est l’isolation la moins chère qui soit.',
      table: { title: 'Le prix selon la technique', note: 'Fourchettes indicatives. L’échafaudage, les seuils et les raccords s’ajoutent souvent.' },
      sections: [
        { h: 'Murs creux ou pleins : comment savoir', list: ['Mesure l’épaisseur à une fenêtre : autour de 28 à 30 cm ou plus, il y a souvent un vide. Moins de 25 cm, c’est en général un mur plein.', 'Regarde l’année : le mur creux se répand surtout après la Seconde Guerre mondiale.', 'Demande une inspection : l’entreprise perce un petit trou et passe une caméra pour voir le vide, sa largeur et les gravats.'] },
        { h: 'Extérieur, intérieur ou creux', p: 'Le creux est rapide, souvent une journée, et ne change pas l’aspect. L’extérieur isole le mieux et protège le mur, mais change la façade, les seuils et parfois l’alignement sur le trottoir. L’intérieur sert quand la façade est protégée : c’est la technique la plus délicate, à cause de l’humidité qui peut se former derrière l’isolant.' },
        { h: 'Avant de signer', list: ['Fais traiter l’humidité avant d’isoler : enfermée, elle fait plus de dégâts.', 'Demande le détail autour des fenêtres, là où les ponts thermiques se cachent.', 'Compare l’épaisseur et la résistance R, pas seulement le crépi.', 'Renseigne-toi à la commune : isoler une façade à rue par l’extérieur demande souvent un permis.'] },
      ],
      ask: ['Année de la maison, épaisseur des murs et nombre de façades.', 'Surface approximative : longueur × hauteur, sans les fenêtres.', 'Finition souhaitée : crépi, briquettes, bardage.', 'Traces d’humidité ou fissures, avec photos.'],
      faq: [
        { q: 'Combien pour une maison entière ?', a: 'Pour 120 m² de murs, compte à peu près 1 800 à 3 800 € en murs creux et 12 000 à 30 000 € par l’extérieur avec crépi, selon les fourchettes ci-dessus.' },
        { q: 'Peut-on remplir tous les murs creux ?', a: 'Non. Un vide trop étroit, encombré de mortier, ou une façade fissurée ou peinte avec un produit étanche peuvent l’exclure. C’est le but de l’inspection préalable.' },
      ],
    },
    nl: {
      seoTitle: 'Prijs gevelisolatie en spouwmuurisolatie per m² in België',
      seoDescription: 'Een spouwmuur isoleren kost 15 tot 32 € per m², een buitengevel met crepi 100 tot 250 €. Hoe weet je welke muur je hebt en welke techniek past.',
      answer: 'Een spouwmuur opvullen kost in België meestal 15 tot 32 € per m²; langs buiten isoleren met crepi 100 tot 250 €. De eerste vraag is dus: heb je een spouw? Veel Belgische huizen van na de oorlog hebben er een, en goedkoper isoleren bestaat niet.',
      table: { title: 'De prijs volgens de techniek', note: 'Richtprijzen. Stelling, dorpels en aansluitingen komen er vaak bij.' },
      sections: [
        { h: 'Spouw of volle muur: zo weet je het', list: ['Meet de muurdikte bij een raam: vanaf 28 tot 30 cm is er vaak een spouw. Minder dan 25 cm is meestal een volle muur.', 'Kijk naar het bouwjaar: spouwmuren komen vooral na de Tweede Wereldoorlog.', 'Vraag een inspectie: het bedrijf boort een gaatje en kijkt met een camera naar de breedte en het puin in de spouw.'] },
        { h: 'Buiten, binnen of in de spouw', p: 'De spouw is snel gevuld, vaak in een dag, en je ziet er niets van. Buiten isoleert het best en beschermt de muur, maar verandert de gevel, de dorpels en soms de rooilijn. Binnen doe je als de gevel beschermd is: dat is de moeilijkste techniek, door het vocht dat achter de isolatie kan ontstaan.' },
        { h: 'Voor je tekent', list: ['Laat vocht eerst behandelen: opgesloten doet het meer schade.', 'Vraag hoe de aansluiting rond de ramen gebeurt, daar zitten de koudebruggen.', 'Vergelijk dikte en R-waarde, niet enkel de crepi.', 'Vraag het aan je gemeente: een gevel aan de straat langs buiten isoleren vraagt soms een vergunning.'] },
      ],
      ask: ['Bouwjaar, muurdikte en aantal gevels.', 'Oppervlakte ongeveer: lengte × hoogte, zonder ramen.', 'Gewenste afwerking: crepi, steenstrips, gevelbekleding.', 'Vochtsporen of scheuren, met foto’s.'],
      faq: [
        { q: 'Hoeveel voor een heel huis?', a: 'Voor 120 m² muur reken je ongeveer op 1.800 tot 3.800 € voor spouwmuurisolatie en 12.000 tot 30.000 € langs buiten met crepi, volgens de prijzen hierboven.' },
        { q: 'Kan elke spouw gevuld worden?', a: 'Nee. Een te smalle spouw, mortelresten, een gescheurde gevel of een dampdichte verf kunnen het uitsluiten. Daarvoor dient de inspectie.' },
      ],
    },
    en: {
      seoTitle: 'Wall insulation cost per m² in Belgium: external or cavity',
      seoDescription: 'Cavity wall insulation costs €15 to €32 per m², external insulation with render €100 to €250. How to tell which wall you have and which method fits.',
      answer: 'Filling cavity walls usually costs €15 to €32 per m² in Belgium; external insulation with render, €100 to €250. So the first question is: do your walls have a cavity? Many post-war Belgian houses do, and no insulation is cheaper.',
      table: { title: 'Price by method', note: 'Indicative ranges. Scaffolding, sills and joints are often extra.' },
      sections: [
        { h: 'Cavity or solid: how to tell', list: ['Measure the thickness at a window: from about 28 to 30 cm there is often a cavity. Under 25 cm it is usually solid.', 'Look at the year: cavity walls spread mostly after the Second World War.', 'Ask for an inspection: the company drills a small hole and uses a camera to see the gap and any rubble.'] },
        { h: 'External, internal or cavity', p: 'Cavity filling is quick, often a day, and invisible. External insulates best and protects the wall, but changes the façade, the sills and sometimes the building line. Internal is for protected façades: it is the trickiest, because moisture can form behind the insulation.' },
        { h: 'Before you sign', list: ['Have damp treated first: sealed in, it does more damage.', 'Ask about the detail around windows, where thermal bridges hide.', 'Compare thickness and R value, not just the render.', 'Ask your municipality: insulating a street façade from outside often needs a permit.'] },
      ],
      ask: ['Year, wall thickness and number of outside walls.', 'Rough area: length × height, without windows.', 'Finish wanted: render, brick slips, cladding.', 'Damp marks or cracks, with photos.'],
      faq: [
        { q: 'How much for a whole house?', a: 'For 120 m² of wall, expect roughly €1,800 to €3,800 for cavity filling and €12,000 to €30,000 externally with render, using the ranges above.' },
        { q: 'Can every cavity be filled?', a: 'No. A gap that is too narrow or full of mortar, a cracked façade or a vapour-tight paint can rule it out. That is what the inspection is for.' },
      ],
    },
  },
}

export default guide
