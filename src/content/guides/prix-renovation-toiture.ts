import { TRUSTUP, VAT, type GuideContent } from '../guide'

const guide: GuideContent = {
  rows: [
    { label: { fr: 'Tuiles mécaniques', nl: 'Mechanische dakpannen', en: 'Interlocking tiles' }, value: [120, 200], unit: 'm2' },
    { label: { fr: 'Tuiles en terre cuite', nl: 'Kleidakpannen', en: 'Clay tiles' }, value: [150, 250], unit: 'm2' },
    { label: { fr: 'Ardoises synthétiques', nl: 'Kunstleien', en: 'Fibre-cement slates' }, value: [150, 220], unit: 'm2' },
    { label: { fr: 'Ardoises naturelles', nl: 'Natuurleien', en: 'Natural slates' }, value: [200, 300], unit: 'm2' },
    { label: { fr: 'Zinc', nl: 'Zink', en: 'Zinc' }, value: [170, 280], unit: 'm2' },
    { label: { fr: 'Toit plat en EPDM', nl: 'Plat dak in EPDM', en: 'Flat roof in EPDM' }, value: [150, 200], unit: 'm2' },
    { label: { fr: 'Toit plat en roofing', nl: 'Plat dak in roofing', en: 'Flat roof in bitumen felt' }, value: [130, 180], unit: 'm2' },
    { label: { fr: 'Échafaudage, forfait', nl: 'Stelling, forfait', en: 'Scaffolding, flat fee' }, value: [1500, 3000] },
  ],
  sources: [TRUSTUP, VAT],
  copy: {
    fr: {
      seoTitle: 'Prix d’une toiture au m² en Belgique : tuiles, ardoises, EPDM',
      seoDescription: 'Refaire un toit coûte en général 120 à 300 € le m² pose comprise en Belgique, selon le matériau. Échafaudage, isolation, amiante : ce que le devis doit contenir.',
      answer: 'Refaire une toiture coûte en général entre 120 et 300 € le m² en Belgique, pose comprise : 120 à 200 € en tuiles mécaniques, 200 à 300 € en ardoises naturelles, 150 à 200 € pour un toit plat en EPDM. Pour 100 m² de toit, compte donc 12 000 à 30 000 €, plus l’échafaudage et l’isolation.',
      table: { title: 'Le prix au m² selon le matériau', note: 'Pose comprise. Fourchettes indicatives, hors isolation et hors charpente.' },
      sections: [
        { h: 'La surface du toit n’est pas celle de la maison', p: 'Un toit en pente est plus grand que le sol qu’il couvre : à 45°, multiplie la surface au sol par environ 1,4. Une maison de 80 m² au sol a donc un toit d’environ 113 m², sans compter les débords. C’est souvent là que deux devis ne parlent pas de la même chose.' },
        { h: 'Ce qui fait grimper le devis', list: ['Cheminées, lucarnes et fenêtres de toit : chaque raccord prend du temps.', 'La charpente à réparer, qu’on découvre une fois le toit ouvert. Demande un prix unitaire à l’avance.', 'De vieilles ardoises en fibres-ciment, qui peuvent contenir de l’amiante : fais vérifier avant, l’enlèvement a ses propres règles.', 'Une rue étroite ou une autorisation d’occuper le trottoir.'] },
        { h: 'Isoler au même moment', p: 'Tant que le toit est ouvert, l’isolation par l’extérieur (sarking) coûte 80 à 150 € le m² et ne prend pas de place à l’intérieur. La faire plus tard oblige à tout rouvrir. Demande les deux versions : avec et sans.' },
      ],
      ask: ['Surface au sol, nombre de pans et pente approximative.', 'Couverture actuelle et année de la maison.', 'Cheminées, lucarnes, panneaux solaires.', 'Isolation : ce qui existe et ce que tu veux.'],
      faq: [
        { q: 'Faut-il un permis pour refaire son toit ?', a: 'Refaire à l’identique n’en demande en général pas. Changer la couleur, la forme, la hauteur ou le matériau peut en demander un : pose la question à ta commune avant de signer.' },
        { q: 'La TVA est-elle à 6 % ?', a: 'Oui si le logement a plus de dix ans, sert surtout d’habitation privée et que le couvreur te facture directement. Sinon, 21 %.' },
      ],
    },
    nl: {
      seoTitle: 'Prijs dak per m² in België: pannen, leien, EPDM',
      seoDescription: 'Een dak vernieuwen kost in België meestal 120 tot 300 € per m², plaatsing inbegrepen. Stelling, isolatie, asbest: wat op de offerte moet staan.',
      answer: 'Een dak vernieuwen kost in België meestal 120 tot 300 € per m², plaatsing inbegrepen: 120 tot 200 € met mechanische pannen, 200 tot 300 € met natuurleien, 150 tot 200 € voor een plat dak in EPDM. Voor 100 m² dak reken je dus op 12.000 tot 30.000 €, plus stelling en isolatie.',
      table: { title: 'De prijs per m² volgens materiaal', note: 'Plaatsing inbegrepen. Richtprijzen, zonder isolatie en gebinte.' },
      sections: [
        { h: 'Dakoppervlakte is niet vloeroppervlakte', p: 'Een hellend dak is groter dan de grond eronder: bij 45° vermenigvuldig je met ongeveer 1,4. Een huis van 80 m² op de grond heeft dus zo’n 113 m² dak, zonder de oversteken. Vaak spreken twee offertes daar niet over hetzelfde.' },
        { h: 'Wat de offerte doet stijgen', list: ['Schoorstenen, dakkapellen en dakramen: elke aansluiting kost tijd.', 'Gebinte dat hersteld moet worden en pas zichtbaar is als het dak open ligt. Vraag vooraf een eenheidsprijs.', 'Oude vezelcementleien, die asbest kunnen bevatten: laat het eerst nakijken, de verwijdering heeft eigen regels.', 'Een smalle straat of een vergunning voor inname van het voetpad.'] },
        { h: 'Meteen isoleren', p: 'Zolang het dak open ligt, kost isolatie langs buiten (sarking) 80 tot 150 € per m² en verlies je binnen geen plaats. Later moet alles weer open. Vraag beide versies: met en zonder.' },
      ],
      ask: ['Grondoppervlakte, aantal dakvlakken en ongeveer de helling.', 'Huidige bedekking en bouwjaar.', 'Schoorstenen, dakkapellen, zonnepanelen.', 'Isolatie: wat er is en wat je wilt.'],
      faq: [
        { q: 'Heb ik een vergunning nodig?', a: 'Identiek vernieuwen meestal niet. Een andere kleur, vorm, hoogte of materiaal soms wel: vraag het aan je gemeente voor je tekent.' },
        { q: 'Is de btw 6 %?', a: 'Ja, als de woning ouder is dan tien jaar, vooral privé gebruikt wordt en de dakdekker rechtstreeks aan jou factureert. Anders 21 %.' },
      ],
    },
    en: {
      seoTitle: 'Roof replacement cost per m² in Belgium: tiles, slate, EPDM',
      seoDescription: 'A new roof usually costs €120 to €300 per m² fitted in Belgium, depending on the material. Scaffolding, insulation, asbestos: what the quote must include.',
      answer: 'A new roof usually costs €120 to €300 per m² in Belgium, fitted: €120 to €200 with interlocking tiles, €200 to €300 with natural slate, €150 to €200 for a flat EPDM roof. For 100 m² of roof, expect €12,000 to €30,000, plus scaffolding and insulation.',
      table: { title: 'Price per m² by material', note: 'Fitted. Indicative ranges, without insulation or structural timber.' },
      sections: [
        { h: 'Roof area is not floor area', p: 'A pitched roof is larger than the ground it covers: at 45°, multiply by about 1.4. A house of 80 m² on the ground has about 113 m² of roof, before overhangs. This is often where two quotes are not talking about the same thing.' },
        { h: 'What pushes the quote up', list: ['Chimneys, dormers and roof windows: every joint takes time.', 'Timber repairs discovered once the roof is open. Ask for a unit price beforehand.', 'Old fibre-cement slates may contain asbestos: have them checked first, removal has its own rules.', 'A narrow street or a permit to occupy the pavement.'] },
        { h: 'Insulating at the same time', p: 'While the roof is open, insulating from outside (sarking) costs €80 to €150 per m² and takes no space indoors. Doing it later means opening everything again. Ask for both versions: with and without.' },
      ],
      ask: ['Ground area, number of slopes and rough pitch.', 'Current covering and year of the house.', 'Chimneys, dormers, solar panels.', 'Insulation: what is there and what you want.'],
      faq: [
        { q: 'Do I need a permit?', a: 'Usually not for a like-for-like roof. A new colour, shape, height or material may need one: ask your municipality before signing.' },
        { q: 'Is VAT 6%?', a: 'Yes if the home is over ten years old, mainly a private dwelling, and the roofer invoices you directly. Otherwise 21%.' },
      ],
    },
  },
}

export default guide
