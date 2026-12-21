import { TRUSTUP, type GuideContent } from '../guide'

const guide: GuideContent = {
  rows: [
    { label: { fr: 'Évier ou lavabo', nl: 'Gootsteen of wastafel', en: 'Sink or basin' }, value: [80, 180] },
    { label: { fr: 'Douche ou baignoire', nl: 'Douche of bad', en: 'Shower or bath' }, value: [90, 200] },
    { label: { fr: 'WC', nl: 'Wc', en: 'Toilet' }, value: [100, 220] },
    { label: { fr: 'Colonne principale, au furet électrique', nl: 'Hoofdleiding, met elektrische veer', en: 'Main stack, with a powered snake' }, value: [150, 350] },
    { label: { fr: 'Inspection par caméra', nl: 'Camera-inspectie', en: 'Camera inspection' }, value: [100, 300] },
    { label: { fr: 'Curage à haute pression', nl: 'Reiniging onder hoge druk', en: 'High-pressure jetting' }, value: [250, 600] },
  ],
  sources: [TRUSTUP],
  copy: {
    fr: {
      seoTitle: 'Prix d’un débouchage : évier, WC et canalisation en Belgique',
      seoDescription: 'Déboucher un évier coûte en général 80 à 180 €, un WC 100 à 220 €, un curage à haute pression 250 à 600 €. Comment savoir où est le bouchon avant d’appeler.',
      answer: 'Un débouchage simple coûte en général entre 80 et 220 € en Belgique : 80 à 180 € pour un évier, 100 à 220 € pour un WC. Si le bouchon est plus loin, dans la colonne ou l’égout, compte 150 à 600 € selon la méthode. Le soir et le week-end, c’est plus cher.',
      table: { title: 'Le prix selon l’endroit bouché', note: 'Prix indicatifs par intervention, en journée. Les majorations du soir et du week-end s’ajoutent.' },
      sections: [
        { h: 'Où est le bouchon ? Le test en deux minutes', list: ['Un seul appareil coule mal : le bouchon est juste derrière, souvent dans le siphon.', 'Plusieurs appareils du même étage coulent mal : c’est la conduite commune.', 'L’eau remonte dans la douche quand tu tires la chasse : c’est la colonne ou l’égout. Arrête d’utiliser l’eau.', 'Les voisins ont le même souci : préviens le syndic ou la commune, le problème n’est peut-être pas chez toi.'] },
        { h: 'Ce que tu peux essayer d’abord', list: ['Dévisse et nettoie le siphon de l’évier, avec un seau dessous.', 'Utilise une ventouse en bouchant le trop-plein.', 'Passe un furet manuel, vendu en magasin de bricolage.', 'Laisse les déboucheurs chimiques : s’ils ne marchent pas, le plombier travaille ensuite dans un produit corrosif. Dis-lui toujours si tu en as versé.'] },
        { h: 'Furet, caméra ou haute pression', p: 'Le furet perce le bouchon ; c’est le moins cher. La haute pression nettoie tout le tuyau, utile quand ça se rebouche souvent. La caméra sert à trouver une racine ou un tuyau cassé : demande-la si le problème revient, pas pour un premier bouchon.' },
      ],
      ask: ['Quel appareil est bouché, et si l’eau remonte ailleurs.', 'Ce que tu as déjà essayé, surtout un produit chimique.', 'Si c’est la première fois ou si ça revient.', 'Maison ou appartement, et si tu sais où est la chambre de visite.'],
      faq: [
        { q: 'Locataire ou propriétaire : qui paie le débouchage ?', a: 'Un bouchon dû à l’usage (cheveux, graisse) est en général pour le locataire. Un tuyau cassé, mal posé ou trop vieux est en général pour le propriétaire. Regarde ton bail et garde la facture, qui doit dire la cause.' },
        { q: 'Et si ça se rebouche une semaine après ?', a: 'Demande avant l’intervention ce que le plombier prévoit dans ce cas, et fais-le noter sur le devis. Un bouchon qui revient vite signale souvent un problème plus loin dans la conduite.' },
      ],
    },
    nl: {
      seoTitle: 'Prijs ontstopping: gootsteen, wc en riolering in België',
      seoDescription: 'Een gootsteen ontstoppen kost meestal 80 tot 180 €, een wc 100 tot 220 €, reiniging onder hoge druk 250 tot 600 €. Zo weet je waar de verstopping zit.',
      answer: 'Een eenvoudige ontstopping kost in België meestal 80 tot 220 €: 80 tot 180 € voor een gootsteen, 100 tot 220 € voor een wc. Zit de verstopping verder, in de standleiding of de riool, reken dan op 150 tot 600 € naargelang de methode. ’s Avonds en in het weekend is het duurder.',
      table: { title: 'De prijs volgens de plaats', note: 'Richtprijzen per interventie, overdag. Toeslagen voor avond en weekend komen erbij.' },
      sections: [
        { h: 'Waar zit de verstopping? Test in twee minuten', list: ['Eén toestel loopt slecht af: de verstopping zit er vlak achter, vaak in de sifon.', 'Meerdere toestellen op dezelfde verdieping: het is de gemeenschappelijke leiding.', 'Water komt omhoog in de douche als je doorspoelt: het is de standleiding of de riool. Gebruik geen water meer.', 'De buren hebben hetzelfde: verwittig de syndicus of de gemeente, misschien ligt het niet bij jou.'] },
        { h: 'Wat je eerst zelf kunt proberen', list: ['Schroef de sifon los en maak hem schoon, met een emmer eronder.', 'Gebruik een ontstopper en dek de overloop af.', 'Probeer een handveer uit de doe-het-zelfzaak.', 'Laat chemische ontstoppers staan: werken ze niet, dan staat de loodgieter in een bijtend product. Zeg het altijd als je er gebruikt hebt.'] },
        { h: 'Veer, camera of hoge druk', p: 'De veer doorboort de verstopping en is het goedkoopst. Hoge druk reinigt de hele leiding, nuttig als het vaak terugkomt. De camera zoekt een wortel of een gebroken buis: vraag die als het probleem terugkeert, niet bij een eerste verstopping.' },
      ],
      ask: ['Welk toestel verstopt is, en of er elders water omhoogkomt.', 'Wat je al geprobeerd hebt, zeker een chemisch product.', 'Of het de eerste keer is of terugkomt.', 'Huis of appartement, en of je weet waar de inspectieput is.'],
      faq: [
        { q: 'Huurder of eigenaar: wie betaalt?', a: 'Een verstopping door gebruik (haar, vet) is meestal voor de huurder. Een gebroken, slecht geplaatste of te oude leiding is meestal voor de eigenaar. Kijk in je huurcontract en bewaar de factuur, met de oorzaak erop.' },
        { q: 'En als het een week later weer verstopt is?', a: 'Vraag vooraf wat de loodgieter dan doet en laat het op de offerte zetten. Een verstopping die snel terugkomt wijst vaak op een probleem verder in de leiding.' },
      ],
    },
    en: {
      seoTitle: 'Drain unblocking cost in Belgium: sink, toilet, sewer',
      seoDescription: 'Unblocking a sink usually costs €80 to €180, a toilet €100 to €220, high-pressure jetting €250 to €600. How to tell where the blockage is before you call.',
      answer: 'A simple unblocking usually costs €80 to €220 in Belgium: €80 to €180 for a sink, €100 to €220 for a toilet. If the blockage is further down, in the stack or sewer, expect €150 to €600 depending on the method. Evenings and weekends cost more.',
      table: { title: 'Price by location', note: 'Indicative prices per visit, daytime. Evening and weekend surcharges come on top.' },
      sections: [
        { h: 'Where is the blockage? A two-minute test', list: ['One fixture drains badly: the blockage is right behind it, often in the trap.', 'Several fixtures on one floor: it is the shared pipe.', 'Water comes up in the shower when you flush: it is the stack or the sewer. Stop using water.', 'Neighbours have it too: tell the building manager or the municipality, it may not be on your side.'] },
        { h: 'What you can try first', list: ['Unscrew and clean the sink trap, with a bucket underneath.', 'Use a plunger while covering the overflow.', 'Try a hand snake from a DIY shop.', 'Leave chemical cleaners alone: if they fail, the plumber works in a corrosive product. Always say if you used one.'] },
        { h: 'Snake, camera or high pressure', p: 'A snake breaks through the blockage and is the cheapest. High pressure cleans the whole pipe, useful when it keeps coming back. A camera finds a root or a broken pipe: ask for it when the problem returns, not for a first blockage.' },
      ],
      ask: ['Which fixture is blocked, and whether water comes up elsewhere.', 'What you have tried, especially chemicals.', 'Whether it is the first time or keeps happening.', 'House or flat, and whether you know where the inspection chamber is.'],
      faq: [
        { q: 'Tenant or landlord: who pays?', a: 'A blockage caused by use (hair, grease) is usually for the tenant. A broken, badly laid or worn-out pipe is usually for the landlord. Check your lease and keep the invoice, which should state the cause.' },
        { q: 'What if it blocks again a week later?', a: 'Ask beforehand what the plumber does in that case and have it written on the quote. A blockage that returns quickly often means a problem further along the pipe.' },
      ],
    },
  },
}

export default guide
