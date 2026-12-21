import { BOBEX, TRUSTUP, type GuideContent } from '../guide'

const guide: GuideContent = {
  rows: [
    { label: { fr: 'Contrôle d’un appartement', nl: 'Keuring van een appartement', en: 'Inspection of a flat' }, value: [120, 200] },
    { label: { fr: 'Contrôle d’une maison', nl: 'Keuring van een huis', en: 'Inspection of a house' }, value: [150, 300] },
    { label: { fr: 'Schémas de l’installation, s’ils manquent', nl: 'Schema’s van de installatie, als ze ontbreken', en: 'Installation diagrams, if missing' }, value: [150, 300] },
    { label: { fr: 'Contre-visite', nl: 'Herkeuring', en: 'Re-inspection' }, value: [100, 180] },
    { label: { fr: 'Mise en conformité', nl: 'In orde brengen', en: 'Bringing it up to standard' }, value: [1000, 7000] },
  ],
  sources: [TRUSTUP, BOBEX, { name: 'Notaire.be, contrôle de l’installation électrique', url: 'https://notaire.be/lexique/C/controle-de-linstallation-electrique?locale=fr' }],
  copy: {
    fr: {
      seoTitle: 'Contrôle électrique et vente d’une maison : règles, délais, prix',
      seoDescription: 'Vendre une maison en Belgique demande un rapport de contrôle électrique. Installation non conforme : la vente reste possible, l’acheteur a 12 ou 18 mois. Prix et étapes.',
      answer: 'Pour vendre un logement en Belgique, il faut un rapport de contrôle de l’installation électrique par un organisme agréé. Un rapport négatif n’empêche pas la vente : l’acheteur a alors 18 mois pour mettre en ordre une installation d’avant octobre 1981, 12 mois pour une plus récente. Le contrôle coûte en général 120 à 300 €.',
      table: { title: 'Ce que ça coûte', note: 'Prix indicatifs. La mise en conformité dépend surtout de la terre, du tableau et de l’âge des câbles.' },
      sections: [
        { h: 'Le vendeur : dans quel ordre', list: ['Cherche un rapport existant. Positif et de moins de 25 ans, sur une installation qui n’a pas été modifiée, il peut suffire : demande au notaire.', 'Sinon, prends rendez-vous avec un organisme agréé avant de signer le compromis. Un électricien ne peut pas délivrer ce rapport.', 'Prépare le schéma unifilaire et le plan de position si tu les as.', 'Donne le rapport au notaire, qui le mentionne dans l’acte.'] },
        { h: 'Le rapport est négatif : vendre ou réparer d’abord ?', p: 'C’est un choix de négociation. Si tu vends en l’état, l’acheteur baissera sans doute son prix du montant des travaux, souvent estimé large. Avec un ou plusieurs devis d’électricien en main, la discussion part d’un chiffre réel.' },
        { h: 'L’acheteur : ce que tu dois faire', list: ['Lis la date et les remarques du rapport avant l’offre, pas après l’acte.', 'Demande un devis de mise en conformité pendant la négociation.', 'Après l’achat, fais les travaux puis repasser l’organisme dans le délai : 12 ou 18 mois selon l’âge de l’installation.', 'Si tu rénoves tout, fais-le en même temps que le reste, avant les plafonnages.'] },
      ],
      ask: ['Le rapport de contrôle, ou au moins la liste des remarques.', 'L’année de la maison et la surface.', 'La date de l’acte, si tu l’as.', 'Une photo du tableau, porte ouverte.'],
      faq: [
        { q: 'Quelles remarques reviennent le plus ?', a: 'Une prise de terre absente ou trop faible, pas de différentiel adapté pour la salle de bain, des schémas manquants, des disjoncteurs trop forts pour les câbles et des prises sans terre.' },
        { q: 'Combien de temps le rapport est-il valable ?', a: 'Un rapport positif vaut 25 ans pour une habitation, sauf si l’installation est agrandie ou modifiée de façon importante.' },
      ],
    },
    nl: {
      seoTitle: 'Elektrische keuring bij verkoop: regels, termijnen, prijs',
      seoDescription: 'Wie in België een woning verkoopt, heeft een elektrisch keuringsverslag nodig. Afgekeurd? Verkopen kan, de koper heeft 12 of 18 maanden. Prijs en stappen.',
      answer: 'Om een woning in België te verkopen heb je een keuringsverslag van de elektrische installatie nodig, door een erkend organisme. Een negatief verslag houdt de verkoop niet tegen: de koper heeft dan 18 maanden om een installatie van voor oktober 1981 in orde te brengen, 12 maanden voor een recentere. De keuring kost meestal 120 tot 300 €.',
      table: { title: 'Wat het kost', note: 'Richtprijzen. In orde brengen hangt vooral af van de aarding, de kast en de ouderdom van de kabels.' },
      sections: [
        { h: 'De verkoper: in welke volgorde', list: ['Zoek een bestaand verslag. Is het positief, jonger dan 25 jaar en is er niets gewijzigd, dan kan het volstaan: vraag het aan de notaris.', 'Anders maak je een afspraak met een erkend organisme voor je de compromis tekent. Een elektricien mag dit verslag niet afleveren.', 'Leg het eendraadschema en situatieschema klaar als je ze hebt.', 'Geef het verslag aan de notaris, die het in de akte vermeldt.'] },
        { h: 'Afgekeurd: eerst herstellen of zo verkopen?', p: 'Dat is een onderhandeling. Verkoop je zoals het is, dan trekt de koper de werken wellicht van de prijs af, vaak ruim geschat. Met een of meer offertes van een elektricien vertrekt het gesprek van een echt bedrag.' },
        { h: 'De koper: wat je moet doen', list: ['Lees datum en opmerkingen van het verslag voor je bod, niet na de akte.', 'Vraag tijdens de onderhandeling een offerte om de installatie in orde te brengen.', 'Voer na de aankoop de werken uit en laat herkeuren binnen de termijn: 12 of 18 maanden.', 'Renoveer je alles, doe het dan samen, voor het pleisterwerk.'] },
      ],
      ask: ['Het keuringsverslag, of minstens de opmerkingen.', 'Bouwjaar en oppervlakte.', 'De datum van de akte, als je die kent.', 'Een foto van de zekeringkast, deur open.'],
      faq: [
        { q: 'Welke opmerkingen komen het vaakst voor?', a: 'Geen of een te zwakke aarding, geen aangepaste verliesstroomschakelaar voor de badkamer, ontbrekende schema’s, te zware automaten voor de kabels en stopcontacten zonder aarding.' },
        { q: 'Hoelang is het verslag geldig?', a: 'Een positief verslag geldt 25 jaar voor een woning, tenzij de installatie uitgebreid of ingrijpend gewijzigd wordt.' },
      ],
    },
    en: {
      seoTitle: 'Electrical inspection when selling a home in Belgium',
      seoDescription: 'Selling a home in Belgium requires an electrical inspection report. If it fails you can still sell: the buyer has 12 or 18 months. Prices and steps.',
      answer: 'To sell a home in Belgium you need an inspection report on the electrical installation from an approved body. A negative report does not block the sale: the buyer then has 18 months to fix an installation dating from before October 1981, 12 months for a newer one. The inspection usually costs €120 to €300.',
      table: { title: 'What it costs', note: 'Indicative prices. Bringing it up to standard depends mostly on the earthing, the fuse box and the age of the cables.' },
      sections: [
        { h: 'The seller: in what order', list: ['Look for an existing report. If it is positive, under 25 years old and nothing was changed, it may be enough: ask the notary.', 'Otherwise book an approved inspection body before signing the preliminary agreement. An electrician cannot issue this report.', 'Have the single-line diagram and layout plan ready if you have them.', 'Give the report to the notary, who mentions it in the deed.'] },
        { h: 'It failed: repair first or sell as is?', p: 'That is a negotiation. Sold as is, the buyer will probably knock the work off the price, often with a generous estimate. With one or more electrician’s quotes in hand, the talk starts from a real figure.' },
        { h: 'The buyer: what you must do', list: ['Read the date and remarks before your offer, not after the deed.', 'Ask for a quote to bring it up to standard while you negotiate.', 'After buying, do the work and have it re-inspected in time: 12 or 18 months.', 'If you renovate everything, do it at the same time, before plastering.'] },
      ],
      ask: ['The inspection report, or at least its remarks.', 'Year built and floor area.', 'The date of the deed, if you have it.', 'A photo of the fuse box, door open.'],
      faq: [
        { q: 'Which remarks come up most?', a: 'Missing or weak earthing, no suitable RCD for the bathroom, missing diagrams, breakers too large for the cables, and sockets without earth.' },
        { q: 'How long is the report valid?', a: 'A positive report is valid for 25 years for a home, unless the installation is extended or significantly changed.' },
      ],
    },
  },
}

export default guide
