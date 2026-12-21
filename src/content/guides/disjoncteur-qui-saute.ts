import { TRUSTUP, type GuideContent } from '../guide'

const guide: GuideContent = {
  rows: [
    { label: { fr: 'Dépannage simple, en journée', nl: 'Eenvoudige herstelling, overdag', en: 'Simple repair, daytime' }, value: [80, 150] },
    { label: { fr: 'Recherche d’un court-circuit ou d’un défaut d’isolement', nl: 'Kortsluiting of isolatiefout opsporen', en: 'Tracing a short or insulation fault' }, value: [150, 300] },
    { label: { fr: 'Urgence de nuit ou de week-end', nl: 'Spoed ’s nachts of in het weekend', en: 'Night or weekend emergency' }, value: [150, 350] },
  ],
  sources: [TRUSTUP],
  copy: {
    fr: {
      seoTitle: 'Disjoncteur ou différentiel qui saute : trouver la cause',
      seoDescription: 'Le courant saute sans arrêt ? La méthode pour trouver le circuit ou l’appareil en cause sans danger, et quand appeler un électricien.',
      answer: 'Un disjoncteur qui saute signale une surcharge ou un court-circuit sur un seul circuit ; un différentiel qui saute signale une fuite de courant vers la terre, souvent un appareil humide ou usé. Débranche tout, réarme, puis rebranche un appareil à la fois : celui qui fait sauter est le coupable. Si ça saute avec tout débranché, appelle un électricien.',
      table: { title: 'Ce que coûte un dépannage', note: 'Prix indicatifs, TVA comprise.' },
      sections: [
        { h: 'La méthode, pas à pas', list: ['Regarde lequel est tombé : un petit disjoncteur (un circuit) ou le différentiel, plus large, avec un bouton « test ».', 'Débranche tous les appareils du circuit, ou de la maison si c’est le différentiel.', 'Baisse tous les petits disjoncteurs, réarme le différentiel, puis remonte-les un par un.', 'Celui qui fait tout sauter désigne le circuit. Rebranche ses appareils un par un.', 'Laisse le circuit fautif coupé : le reste de la maison peut marcher en attendant.'] },
        { h: 'Les coupables habituels', p: 'Lave-vaisselle, machine à laver, boiler, four : ils chauffent de l’eau ou vieillissent dans l’humidité. Viennent ensuite les prises et luminaires extérieurs après la pluie, puis une multiprise surchargée. Si ça saute seulement quand deux gros appareils tournent ensemble, c’est une surcharge.' },
        { h: 'Quand il faut arrêter de chercher', list: ['Une odeur de brûlé, une prise noircie ou chaude, un bruit de grésillement : coupe le général et n’y touche plus.', 'De l’eau près du tableau ou d’une prise.', 'Un feu ou quelqu’un qui a pris le courant : 112.', 'Ne remplace jamais un disjoncteur par un plus fort pour que « ça tienne » : c’est le câble qui chauffe alors.'] },
      ],
      ask: ['Ce qui saute : un disjoncteur ou le différentiel.', 'Quand : tout de suite, après une heure, quand il pleut, avec un appareil précis.', 'Ce que tu as déjà débranché.', 'Une photo du tableau.'],
      faq: [
        { q: 'Pourquoi le différentiel saute-t-il la nuit ?', a: 'Souvent à cause d’un appareil qui démarre seul à ce moment-là : boiler en tarif de nuit, congélateur en dégivrage, pompe. Coupe le circuit du boiler un soir pour vérifier.' },
        { q: 'Est-ce que je peux le réarmer plusieurs fois ?', a: 'Une fois, après avoir débranché. S’il retombe, il fait son travail : cherche la cause plutôt que d’insister.' },
      ],
    },
    nl: {
      seoTitle: 'Zekering of verliesstroomschakelaar springt: oorzaak vinden',
      seoDescription: 'Valt de stroom telkens uit? Zo vind je veilig de kring of het toestel dat de fout veroorzaakt, en wanneer je een elektricien belt.',
      answer: 'Een automatische zekering die springt wijst op overbelasting of kortsluiting op één kring; een verliesstroomschakelaar die springt wijst op stroom die naar de aarde lekt, vaak door een vochtig of versleten toestel. Trek alles uit, zet weer aan en steek toestel per toestel terug in: wat alles doet springen is de oorzaak. Springt het ook met alles uitgetrokken, bel dan een elektricien.',
      table: { title: 'Wat een herstelling kost', note: 'Richtprijzen, btw inbegrepen.' },
      sections: [
        { h: 'Stap voor stap', list: ['Kijk wat gevallen is: een kleine automaat (één kring) of de bredere verliesstroomschakelaar met een testknop.', 'Trek alle toestellen van die kring uit, of van de hele woning bij de verliesstroomschakelaar.', 'Zet alle kleine automaten af, zet de verliesstroomschakelaar aan en zet ze een voor een terug op.', 'De automaat die alles doet springen, wijst de kring aan. Steek de toestellen daar een voor een weer in.', 'Laat de foute kring uit: de rest van de woning kan intussen werken.'] },
        { h: 'De gewone schuldigen', p: 'Vaatwasser, wasmachine, boiler, oven: ze warmen water op of verouderen in vocht. Daarna komen buitenstopcontacten en -lampen na regen, en overbelaste stekkerdozen. Springt het enkel als twee zware toestellen samen draaien, dan is het overbelasting.' },
        { h: 'Wanneer je stopt met zoeken', list: ['Brandgeur, een zwart of warm stopcontact, geknetter: zet de hoofdschakelaar af en blijf eraf.', 'Water bij de kast of een stopcontact.', 'Brand of iemand die een schok kreeg: 112.', 'Vervang een automaat nooit door een zwaardere: dan wordt de kabel te warm.'] },
      ],
      ask: ['Wat springt: een automaat of de verliesstroomschakelaar.', 'Wanneer: meteen, na een uur, bij regen, met een bepaald toestel.', 'Wat je al uitgetrokken hebt.', 'Een foto van de zekeringkast.'],
      faq: [
        { q: 'Waarom springt het ’s nachts?', a: 'Vaak door een toestel dat dan vanzelf start: een boiler op nachttarief, een vriezer die ontdooit, een pomp. Zet de kring van de boiler een avond af om het te testen.' },
        { q: 'Mag ik hem meermaals terug opzetten?', a: 'Eén keer, nadat je alles hebt uitgetrokken. Valt hij opnieuw, dan doet hij zijn werk: zoek de oorzaak.' },
      ],
    },
    en: {
      seoTitle: 'Breaker or RCD keeps tripping: how to find the cause',
      seoDescription: 'Power keeps cutting out? A safe way to find the circuit or appliance at fault, and when to call an electrician.',
      answer: 'A tripping breaker means an overload or short on one circuit; a tripping RCD means current leaking to earth, often from a damp or worn appliance. Unplug everything, reset, then plug appliances back in one at a time: the one that trips it is the culprit. If it trips with everything unplugged, call an electrician.',
      table: { title: 'What a repair costs', note: 'Indicative prices, VAT included.' },
      sections: [
        { h: 'Step by step', list: ['See which one dropped: a small breaker (one circuit) or the wider RCD with a test button.', 'Unplug everything on that circuit, or in the whole home if it is the RCD.', 'Switch all small breakers off, reset the RCD, then raise them one by one.', 'The one that trips everything is the circuit. Plug its appliances back in one at a time.', 'Leave the faulty circuit off: the rest of the home can run meanwhile.'] },
        { h: 'The usual suspects', p: 'Dishwasher, washing machine, water heater, oven: they heat water or age in damp. Next come outdoor sockets and lights after rain, then overloaded extension leads. If it only trips when two heavy appliances run together, it is an overload.' },
        { h: 'When to stop looking', list: ['A burning smell, a blackened or warm socket, crackling: switch the mains off and leave it alone.', 'Water near the fuse box or a socket.', 'A fire, or someone who had a shock: 112.', 'Never fit a bigger breaker so that it holds: the cable overheats instead.'] },
      ],
      ask: ['What trips: a breaker or the RCD.', 'When: at once, after an hour, when it rains, with one appliance.', 'What you have already unplugged.', 'A photo of the fuse box.'],
      faq: [
        { q: 'Why does it trip at night?', a: 'Often because something starts by itself then: a water heater on the night tariff, a freezer defrosting, a pump. Switch the water heater circuit off one evening to test it.' },
        { q: 'Can I reset it several times?', a: 'Once, after unplugging. If it drops again it is doing its job: look for the cause.' },
      ],
    },
  },
}

export default guide
