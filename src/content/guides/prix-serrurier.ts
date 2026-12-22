import { TRUSTUP, type GuideContent } from '../guide'

const guide: GuideContent = {
  rows: [
    { label: { fr: 'Porte claquée', nl: 'Dichtgevallen deur', en: 'Door slammed shut' }, value: [100, 180] },
    { label: { fr: 'Porte fermée à clé', nl: 'Deur op slot', en: 'Locked door' }, value: [150, 300] },
    { label: { fr: 'Porte blindée', nl: 'Veiligheidsdeur', en: 'Security door' }, value: [250, 500] },
    { label: { fr: 'Cylindre simple', nl: 'Gewone cilinder', en: 'Standard cylinder' }, value: [70, 120] },
    { label: { fr: 'Cylindre haute sécurité', nl: 'Veiligheidscilinder', en: 'High-security cylinder' }, value: [120, 200] },
    { label: { fr: 'Serrure multipoint', nl: 'Meerpuntsslot', en: 'Multipoint lock' }, value: [250, 600] },
    { label: { fr: 'Déplacement', nl: 'Verplaatsing', en: 'Call-out' }, value: [40, 73] },
  ],
  sources: [TRUSTUP],
  copy: {
    fr: {
      seoTitle: 'Prix d’un serrurier en Belgique : porte claquée, cylindre, nuit',
      seoDescription: 'Ouvrir une porte claquée coûte en général 100 à 180 € en journée en Belgique, une porte fermée à clé 150 à 300 €. Majorations de nuit et signes d’arnaque.',
      answer: 'En journée, un serrurier demande en général 100 à 180 € pour une porte claquée et 150 à 300 € pour une porte fermée à clé, plus 40 à 73 € de déplacement. Le soir, la main-d’œuvre passe souvent à 150 % du tarif, la nuit et le week-end à 200 %. Au-delà, demande pourquoi.',
      table: { title: 'Les prix en journée', note: 'TVA comprise, aux heures ouvrables. Le soir, la nuit et le week-end coûtent plus cher.' },
      sections: [
        { h: 'Porte claquée ou fermée à clé : la différence compte', p: 'Une porte claquée est retenue par le pêne seulement : elle s’ouvre en général sans rien casser et sans changer la serrure. Une porte fermée à clé demande un crochetage, parfois le perçage du cylindre. Si on te propose de percer une porte simplement claquée, demande une autre méthode.' },
        { h: 'Les signes d’une arnaque', list: ['Un prix très bas au téléphone, puis une facture à plusieurs centaines d’euros.', 'Pas de numéro d’entreprise, ou un nom différent sur la facture.', 'La serrure à changer d’office, sans explication.', 'Le paiement en liquide exigé, sans facture.'] },
        { h: 'Avant de dire oui', p: 'Fais confirmer par écrit, même par message, le prix total : déplacement, ouverture, majoration, pièces, TVA. Vérifie le numéro d’entreprise dans la Banque-Carrefour des Entreprises. Pour un logement de plus de dix ans, la TVA est en principe de 6 %.' },
      ],
      ask: ['Porte claquée, fermée à clé, ou clé cassée dedans.', 'Le type de porte : simple, multipoint, blindée.', 'Si tu veux aussi un nouveau cylindre.', 'L’étage et une photo de la serrure.'],
      faq: [
        { q: 'L’assurance paie-t-elle le serrurier ?', a: 'Parfois, surtout après une effraction ou un vol de clés, et certains contrats ont une assistance pour une porte claquée. Appelle ton assureur avant, et garde la facture.' },
        { q: 'Je suis locataire et j’ai perdu ma clé : qui paie ?', a: 'En général toi. Préviens ton propriétaire avant de changer le cylindre et donne-lui un double si le bail le prévoit.' },
      ],
    },
    nl: {
      seoTitle: 'Prijs slotenmaker in België: dichtgevallen deur, cilinder, nacht',
      seoDescription: 'Een dichtgevallen deur openen kost overdag meestal 100 tot 180 € in België, een deur op slot 150 tot 300 €. Nachttoeslagen en hoe je oplichting herkent.',
      answer: 'Overdag vraagt een slotenmaker meestal 100 tot 180 € voor een dichtgevallen deur en 150 tot 300 € voor een deur op slot, plus 40 tot 73 € verplaatsing. ’s Avonds stijgt het werkloon vaak tot 150 %, ’s nachts en in het weekend tot 200 %. Is het nog meer, vraag dan waarom.',
      table: { title: 'De prijzen overdag', note: 'Btw inbegrepen, tijdens de werkuren. ’s Avonds, ’s nachts en in het weekend is het duurder.' },
      sections: [
        { h: 'Dichtgevallen of op slot: een groot verschil', p: 'Een dichtgevallen deur zit enkel vast met de dagschoot: ze gaat meestal open zonder schade en zonder nieuw slot. Een deur op slot moet opengepeuterd worden, soms wordt de cilinder uitgeboord. Stelt iemand voor om bij een gewoon dichtgevallen deur te boren, vraag dan een andere methode.' },
        { h: 'Zo herken je oplichting', list: ['Een heel lage prijs aan de telefoon en dan een factuur van honderden euro’s.', 'Geen ondernemingsnummer, of een andere naam op de factuur.', 'Het slot moet zogezegd altijd vervangen worden, zonder uitleg.', 'Enkel cash, zonder factuur.'] },
        { h: 'Voor je akkoord gaat', p: 'Laat de totaalprijs schriftelijk bevestigen, ook al is het per bericht: verplaatsing, opening, toeslag, onderdelen, btw. Controleer het ondernemingsnummer in de Kruispuntbank van Ondernemingen. Voor een woning ouder dan tien jaar is de btw in principe 6 %.' },
      ],
      ask: ['Dichtgevallen, op slot of sleutel afgebroken.', 'Het type deur: gewoon, meerpunts, veiligheidsdeur.', 'Of je ook een nieuwe cilinder wilt.', 'De verdieping en een foto van het slot.'],
      faq: [
        { q: 'Betaalt de verzekering de slotenmaker?', a: 'Soms, vooral na een inbraak of diefstal van sleutels, en sommige contracten hebben bijstand voor een dichtgevallen deur. Bel je verzekeraar vooraf en bewaar de factuur.' },
        { q: 'Ik ben huurder en mijn sleutel is weg: wie betaalt?', a: 'Meestal jij. Verwittig je verhuurder voor je de cilinder vervangt en geef een dubbel als het contract dat vraagt.' },
      ],
    },
    en: {
      seoTitle: 'Locksmith cost in Belgium: lockout, cylinder, night rates',
      seoDescription: 'Opening a door that slammed shut usually costs €100 to €180 in the daytime in Belgium, a locked door €150 to €300. Night surcharges and how to spot a scam.',
      answer: 'In the daytime a locksmith usually asks €100 to €180 for a door that slammed shut and €150 to €300 for a locked one, plus €40 to €73 for the call-out. In the evening labour often rises to 150% of the normal rate, at night and weekends to 200%. If it is more, ask why.',
      table: { title: 'Daytime prices', note: 'VAT included, during working hours. Evenings, nights and weekends cost more.' },
      sections: [
        { h: 'Slammed or locked: it matters', p: 'A slammed door is only held by the latch: it normally opens with no damage and no new lock. A locked door has to be picked, and sometimes the cylinder is drilled. If someone offers to drill a door that merely slammed, ask for another method.' },
        { h: 'Signs of a scam', list: ['A very low phone price, then a bill of several hundred euros.', 'No company number, or another name on the invoice.', 'The lock supposedly always has to be replaced, with no explanation.', 'Cash only, no invoice.'] },
        { h: 'Before you agree', p: 'Get the total confirmed in writing, even by text: call-out, opening, surcharge, parts, VAT. Check the company number in the Crossroads Bank for Enterprises. For a home over ten years old, VAT is in principle 6%.' },
      ],
      ask: ['Slammed, locked, or key broken inside.', 'The door: standard, multipoint, security.', 'Whether you also want a new cylinder.', 'The floor, and a photo of the lock.'],
      faq: [
        { q: 'Does insurance pay for the locksmith?', a: 'Sometimes, mostly after a burglary or stolen keys, and some policies include help with a lockout. Call your insurer first and keep the invoice.' },
        { q: 'I rent and lost my key: who pays?', a: 'Usually you. Tell your landlord before changing the cylinder, and give them a copy if the lease asks for it.' },
      ],
    },
  },
}

export default guide
