import { TRUSTUP, VAT, type GuideContent } from '../guide'

const guide: GuideContent = {
  rows: [
    { label: { fr: 'Heure de travail, en journée', nl: 'Uurloon, overdag', en: 'Hourly rate, daytime' }, value: [40, 85], unit: 'h' },
    { label: { fr: 'Heure à Bruxelles', nl: 'Uurloon in Brussel', en: 'Hourly rate in Brussels' }, value: [55, 90], unit: 'h' },
    { label: { fr: 'Soir (18 h – 22 h) ou samedi', nl: 'Avond (18 – 22 u.) of zaterdag', en: 'Evening (6–10 pm) or Saturday' }, value: [55, 105], unit: 'h' },
    { label: { fr: 'Nuit, dimanche, jour férié', nl: 'Nacht, zondag, feestdag', en: 'Night, Sunday, public holiday' }, value: [70, 140], unit: 'h' },
    { label: { fr: 'Déplacement', nl: 'Verplaatsing', en: 'Call-out' }, value: [15, 65] },
    { label: { fr: 'Forfait d’urgence, déplacement compris', nl: 'Spoedforfait, verplaatsing inbegrepen', en: 'Emergency flat fee, call-out included' }, value: [150, 250] },
  ],
  sources: [TRUSTUP, VAT],
  copy: {
    fr: {
      seoTitle: 'Prix d’un plombier en Belgique : heure, déplacement, urgence',
      seoDescription: 'Un plombier coûte en général 40 à 85 € de l’heure hors TVA en Belgique, plus le déplacement. Tarifs du soir et du week-end, TVA à 6 %, et ce qu’il faut comparer.',
      answer: 'En Belgique, un plombier facture en général entre 40 et 85 € de l’heure hors TVA en journée, plus 15 à 65 € de déplacement. Le soir et le week-end, l’heure monte de 25 à 100 %. Une petite réparation d’une heure revient donc souvent entre 55 et 150 € avant TVA et pièces.',
      table: { title: 'Les tarifs, poste par poste', note: 'Hors TVA et hors pièces. Fourchettes indicatives : seul un devis donne ton prix.' },
      sections: [
        { h: 'Ce qui fait bouger la facture', list: ['Le moment : la même fuite coûte moins cher un mardi matin que le samedi soir. Si couper l’eau suffit à attendre, attends.', 'L’accès : un tuyau encastré ou une cave encombrée ajoutent du temps.', 'Les pièces : demande la marque et le prix, pas seulement « fournitures ».', 'La région : Bruxelles et le Brabant wallon sont en haut de la fourchette, la Wallonie rurale en bas.'] },
        { h: 'TVA : 6 ou 21 % ?', p: 'Si ton logement a plus de dix ans, sert surtout d’habitation privée et que le plombier te facture directement, la main-d’œuvre et les pièces qu’il pose passent à 6 %. Dans les autres cas, c’est 21 %. Sur 300 €, la différence est de 45 €.' },
        { h: 'Comparer deux devis de plombier', p: 'Regarde si le déplacement est compris, combien d’heures sont prévues, ce que coûte l’heure supplémentaire et si la remise en état (carrelage, plâtre) est dedans. Un prix rond sans détail ne se compare à rien.' },
      ],
      ask: ['Ce qui fuit ou ne marche plus, et depuis quand.', 'Si l’eau est coupée, et si ça peut attendre un jour ouvrable.', 'Maison ou appartement, étage, et l’âge du logement (pour la TVA).', 'Une ou deux photos : elles évitent un déplacement pour rien.'],
      faq: [
        { q: 'Le déplacement est-il dû si je refuse le devis ?', a: 'Souvent oui quand le plombier s’est déplacé. Demande-le avant qu’il vienne. Avec une demande sur YouSeed, tu vois son prix sur ta page privée avant de choisir.' },
        { q: 'Un plombier peut-il refuser de donner un prix ?', a: 'Il peut dire qu’il doit voir d’abord, mais il peut toujours donner son tarif horaire, son déplacement et ses majorations. S’il ne veut rien écrire, passe au suivant.' },
      ],
    },
    nl: {
      seoTitle: 'Prijs loodgieter in België: uurloon, verplaatsing, spoed',
      seoDescription: 'Een loodgieter kost in België meestal 40 tot 85 € per uur excl. btw, plus de verplaatsing. Avond- en weekendtarieven, 6 % btw en wat je moet vergelijken.',
      answer: 'In België rekent een loodgieter overdag meestal 40 tot 85 € per uur zonder btw, plus 15 tot 65 € verplaatsing. ’s Avonds en in het weekend ligt het uurloon 25 tot 100 % hoger. Een kleine herstelling van een uur kost dus vaak 55 tot 150 €, zonder btw en onderdelen.',
      table: { title: 'De tarieven, post per post', note: 'Zonder btw en onderdelen. Richtprijzen: alleen een offerte geeft jouw prijs.' },
      sections: [
        { h: 'Wat de factuur doet stijgen', list: ['Het moment: hetzelfde lek kost op dinsdagochtend minder dan op zaterdagavond. Kun je wachten door het water af te sluiten, wacht dan.', 'De toegang: een ingewerkte leiding of een volle kelder kost tijd.', 'De onderdelen: vraag merk en prijs, niet alleen “materiaal”.', 'De regio: Brussel en Waals-Brabant zitten bovenaan de vork.'] },
        { h: 'Btw: 6 of 21 %?', p: 'Is je woning ouder dan tien jaar, dient ze vooral als privéwoning en factureert de loodgieter rechtstreeks aan jou, dan geldt 6 % op het werk en op de onderdelen die hij plaatst. Anders is het 21 %. Op 300 € scheelt dat 45 €.' },
        { h: 'Twee offertes vergelijken', p: 'Kijk of de verplaatsing inbegrepen is, hoeveel uren voorzien zijn, wat een extra uur kost en of het herstel van tegels of pleisterwerk erin zit. Een rond bedrag zonder detail kun je met niets vergelijken.' },
      ],
      ask: ['Wat lekt of niet meer werkt, en sinds wanneer.', 'Of het water afgesloten is, en of het tot een werkdag kan wachten.', 'Huis of appartement, verdieping en ouderdom van de woning (voor de btw).', 'Een of twee foto’s: die besparen een nutteloze rit.'],
      faq: [
        { q: 'Betaal ik de verplaatsing als ik de offerte weiger?', a: 'Vaak wel, als de loodgieter al langskwam. Vraag het vooraf. Met een aanvraag op YouSeed zie je zijn prijs op je privépagina voor je kiest.' },
        { q: 'Mag een loodgieter weigeren een prijs te geven?', a: 'Hij mag zeggen dat hij het eerst moet zien, maar zijn uurloon, verplaatsing en toeslagen kan hij altijd geven. Wil hij niets op papier zetten, zoek dan verder.' },
      ],
    },
    en: {
      seoTitle: 'Plumber cost in Belgium: hourly rate, call-out, emergency',
      seoDescription: 'A plumber in Belgium usually charges €40 to €85 an hour before VAT, plus the call-out. Evening and weekend rates, 6% VAT, and what to compare.',
      answer: 'In Belgium a plumber usually charges €40 to €85 an hour before VAT during the day, plus €15 to €65 for the call-out. Evenings and weekends add 25 to 100% to the hourly rate. A small one-hour repair therefore often comes to €55 to €150 before VAT and parts.',
      table: { title: 'Rates, item by item', note: 'Before VAT and parts. Indicative ranges: only a quote gives your price.' },
      sections: [
        { h: 'What moves the bill', list: ['Timing: the same leak costs less on a Tuesday morning than on a Saturday night. If shutting the water off lets you wait, wait.', 'Access: a buried pipe or a cluttered cellar takes time.', 'Parts: ask for the make and price, not just “supplies”.', 'Region: Brussels and Walloon Brabant sit at the top of the range.'] },
        { h: 'VAT: 6 or 21%?', p: 'If your home is over ten years old, is mainly a private dwelling and the plumber invoices you directly, labour and the parts they fit are taxed at 6%. Otherwise it is 21%. On €300 the difference is €45.' },
        { h: 'Comparing two quotes', p: 'Check whether the call-out is included, how many hours are planned, what an extra hour costs, and whether making good (tiles, plaster) is covered. A round figure with no detail cannot be compared with anything.' },
      ],
      ask: ['What is leaking or broken, and since when.', 'Whether the water is off, and whether it can wait for a working day.', 'House or flat, floor, and the age of the home (for VAT).', 'A photo or two: they can save a wasted trip.'],
      faq: [
        { q: 'Do I pay the call-out if I turn the quote down?', a: 'Often yes, once the plumber has come. Ask beforehand. With a request on YouSeed you see their price on your private page before choosing.' },
        { q: 'Can a plumber refuse to give a price?', a: 'They may need to see the job first, but they can always state their hourly rate, call-out and surcharges. If they will not put anything in writing, move on.' },
      ],
    },
  },
}

export default guide
