import { BOBEX, TRUSTUP, type GuideContent } from '../guide'

const guide: GuideContent = {
  rows: [
    { label: { fr: 'Une fenêtre remplacée, tous matériaux', nl: 'Eén raam vervangen, alle materialen', en: 'One window replaced, any material' }, value: [400, 1300], unit: 'window' },
    { label: { fr: 'PVC', nl: 'Pvc', en: 'PVC' }, value: [150, 500], unit: 'm2' },
    { label: { fr: 'Aluminium', nl: 'Aluminium', en: 'Aluminium' }, value: [250, 700], unit: 'm2' },
    { label: { fr: 'Bois', nl: 'Hout', en: 'Timber' }, value: [500, 1200], unit: 'm2' },
    { label: { fr: 'Triple vitrage', nl: 'Driedubbel glas', en: 'Triple glazing' }, value: [250, 650], unit: 'm2' },
    { label: { fr: 'Baie vitrée, posée', nl: 'Groot schuifraam, geplaatst', en: 'Large sliding window, fitted' }, value: [1500, 6500] },
  ],
  sources: [TRUSTUP, BOBEX],
  copy: {
    fr: {
      seoTitle: 'Prix des châssis au m² en Belgique : PVC, alu, bois',
      seoDescription: 'Compte 400 à 1 300 € par fenêtre remplacée. PVC : 150 à 500 € le m², aluminium : 250 à 700 €, bois : 500 à 1 200 €. Ce qu’il faut comparer dans les devis.',
      answer: 'Remplacer une fenêtre coûte en général 400 à 1 300 € en Belgique. Au m², compte 150 à 500 € en PVC, 250 à 700 € en aluminium et 500 à 1 200 € en bois. Pour une maison de 8 à 10 fenêtres, le budget se situe souvent entre 5 000 et 12 000 €.',
      table: { title: 'Le prix selon le matériau', note: 'Fourchettes indicatives. Vérifie si la pose, les finitions et la TVA sont comprises.' },
      sections: [
        { h: 'PVC, aluminium ou bois ?', list: ['PVC : le moins cher et sans entretien. Profils plus épais, moins de lumière dans les petites fenêtres.', 'Aluminium : profils fins, idéal pour les grandes baies. Choisis-le avec rupture de pont thermique.', 'Bois : beau et réparable, à repeindre ou lasurer régulièrement. Parfois imposé pour une façade protégée.'] },
        { h: 'Double ou triple vitrage', p: 'Le double vitrage récent suffit dans la plupart des rénovations. Le triple se justifie dans une maison très isolée ou au nord ; il est plus lourd et laisse passer un peu moins de soleil. Un vitrage très isolant dans des murs qui ne le sont pas déplace la condensation sur les murs : prévois la ventilation en même temps.' },
        { h: 'Comparer les devis ligne par ligne', list: ['Les mêmes mesures et le même sens d’ouverture.', 'La valeur Uw de la fenêtre entière, pas seulement Ug du vitrage.', 'La pose : dépose des anciens châssis, finitions intérieures et extérieures, seuils.', 'Les grilles de ventilation, les volets, le verre de sécurité.', 'Le délai de fabrication et l’acompte.'] },
      ],
      ask: ['Le nombre de fenêtres et leurs mesures approximatives.', 'Le matériau et la couleur souhaités.', 'Étage, façade avant ou arrière, accès.', 'Porte d’entrée, volets ou baie à prévoir en même temps.'],
      faq: [
        { q: 'Faut-il un permis pour changer ses châssis ?', a: 'Souvent non si l’aspect reste le même. Changer la couleur, le matériau ou les divisions en façade à rue peut en demander un, surtout à Bruxelles et dans les zones protégées. Demande à l’urbanisme de ta commune.' },
        { q: 'En copropriété, qui décide ?', a: 'Les châssis en façade touchent à l’aspect de l’immeuble. Lis l’acte de base et parle au syndic avant de commander, même s’ils sont privatifs.' },
      ],
    },
    nl: {
      seoTitle: 'Prijs ramen per m² in België: pvc, aluminium, hout',
      seoDescription: 'Reken op 400 tot 1.300 € per vervangen raam. Pvc: 150 tot 500 € per m², aluminium: 250 tot 700 €, hout: 500 tot 1.200 €. Wat je vergelijkt in de offertes.',
      answer: 'Een raam vervangen kost in België meestal 400 tot 1.300 €. Per m² reken je op 150 tot 500 € voor pvc, 250 tot 700 € voor aluminium en 500 tot 1.200 € voor hout. Voor een huis met 8 tot 10 ramen ligt het budget vaak tussen 5.000 en 12.000 €.',
      table: { title: 'De prijs volgens materiaal', note: 'Richtprijzen. Controleer of plaatsing, afwerking en btw inbegrepen zijn.' },
      sections: [
        { h: 'Pvc, aluminium of hout?', list: ['Pvc: het goedkoopst en zonder onderhoud. Dikkere profielen, minder licht in kleine ramen.', 'Aluminium: slanke profielen, ideaal voor grote ramen. Kies het thermisch onderbroken.', 'Hout: mooi en herstelbaar, regelmatig te schilderen of te beitsen. Soms verplicht bij een beschermde gevel.'] },
        { h: 'Dubbel of driedubbel glas', p: 'Recent dubbel glas volstaat bij de meeste renovaties. Driedubbel is zinvol in een sterk geïsoleerde woning of op het noorden; het is zwaarder en laat iets minder zon door. Heel isolerend glas in niet-geïsoleerde muren verplaatst de condens naar de muren: voorzie meteen ventilatie.' },
        { h: 'Offertes regel per regel vergelijken', list: ['Dezelfde maten en draairichting.', 'De Uw-waarde van het hele raam, niet enkel de Ug van het glas.', 'De plaatsing: oude ramen weg, afwerking binnen en buiten, dorpels.', 'Ventilatieroosters, rolluiken, veiligheidsglas.', 'De levertijd en het voorschot.'] },
      ],
      ask: ['Aantal ramen en ongeveer de maten.', 'Gewenst materiaal en kleur.', 'Verdieping, voor- of achtergevel, toegang.', 'Voordeur, rolluiken of schuifraam meteen mee.'],
      faq: [
        { q: 'Is een vergunning nodig?', a: 'Vaak niet als het uitzicht gelijk blijft. Een andere kleur, materiaal of indeling aan de straatkant kan er wel een vragen, zeker in Brussel en beschermde zones. Vraag het aan je gemeente.' },
        { q: 'Wie beslist in een mede-eigendom?', a: 'Ramen bepalen het uitzicht van het gebouw. Lees de basisakte en spreek met de syndicus voor je bestelt, ook als ze privatief zijn.' },
      ],
    },
    en: {
      seoTitle: 'Window prices per m² in Belgium: PVC, aluminium, timber',
      seoDescription: 'Expect €400 to €1,300 per window replaced. PVC: €150 to €500 per m², aluminium: €250 to €700, timber: €500 to €1,200. What to compare in quotes.',
      answer: 'Replacing a window usually costs €400 to €1,300 in Belgium. Per m², expect €150 to €500 in PVC, €250 to €700 in aluminium and €500 to €1,200 in timber. For a house with 8 to 10 windows the budget is often €5,000 to €12,000.',
      table: { title: 'Price by material', note: 'Indicative ranges. Check whether fitting, finishing and VAT are included.' },
      sections: [
        { h: 'PVC, aluminium or timber?', list: ['PVC: cheapest and maintenance-free. Thicker frames, less light in small windows.', 'Aluminium: slim frames, ideal for large openings. Choose it with a thermal break.', 'Timber: handsome and repairable, needs regular painting or staining. Sometimes required on a protected façade.'] },
        { h: 'Double or triple glazing', p: 'Recent double glazing is enough in most renovations. Triple makes sense in a very well insulated home or facing north; it is heavier and lets in slightly less sun. Highly insulating glass in uninsulated walls moves condensation to the walls: plan ventilation at the same time.' },
        { h: 'Comparing quotes line by line', list: ['The same sizes and opening direction.', 'The Uw value of the whole window, not just Ug of the glass.', 'Fitting: removal of old frames, finishing inside and out, sills.', 'Trickle vents, shutters, safety glass.', 'Lead time and deposit.'] },
      ],
      ask: ['Number of windows and rough sizes.', 'Material and colour wanted.', 'Floor, front or back, access.', 'Front door, shutters or sliding window at the same time.'],
      faq: [
        { q: 'Do I need a permit?', a: 'Often not if the look stays the same. A new colour, material or layout on the street side may need one, especially in Brussels and protected areas. Ask your municipality.' },
        { q: 'Who decides in a shared building?', a: 'Windows affect the look of the building. Read the deed and talk to the manager before ordering, even if they are private.' },
      ],
    },
  },
}

export default guide
