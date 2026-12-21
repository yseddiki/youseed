import type { GuideContent } from '../guide'

const guide: GuideContent = {
  sources: [{ name: 'Test-Achats, dossier entretien des chaudières', url: 'https://www.test-achats.be/maison-energie/chauffer-habitation-eau/dossier/entretien-des-chaudieres' }],
  copy: {
    fr: {
      seoTitle: 'Radiateur froid en haut, en bas ou partout : que faire',
      seoDescription: 'Radiateur froid en haut : purge-le. Froid en bas : des boues. Froid partout : la vanne. Un seul ou tous ? La cause et le bon geste, avant d’appeler un chauffagiste.',
      answer: 'Froid en haut et chaud en bas : il y a de l’air, purge-le. Chaud en haut et froid en bas : des boues se sont déposées, il faut rincer. Complètement froid alors que les autres chauffent : c’est souvent la vanne thermostatique bloquée. Tous froids : regarde la chaudière, la pression et le thermostat.',
      sections: [
        { h: 'Purger un radiateur en cinq gestes', list: ['Coupe le chauffage et laisse refroidir une demi-heure.', 'Place un récipient et un chiffon sous la vis de purge, en haut sur le côté.', 'Ouvre d’un demi-tour avec la clé : l’air siffle, puis l’eau vient.', 'Referme dès que l’eau coule sans bulles.', 'Vérifie la pression de la chaudière : à froid, elle est le plus souvent entre 1 et 2 bars. Remets de l’eau si elle est trop basse.'] },
        { h: 'La vanne thermostatique est bloquée', p: 'C’est fréquent au retour du froid, quand elle est restée fermée tout l’été. Dévisse la tête : dessous, une petite tige doit s’enfoncer et ressortir. Si elle reste enfoncée, appuie doucement quelques fois avec un objet plat, sans tirer dessus avec une pince. Si elle ne bouge pas, il faut changer la vanne ou son insert.' },
        { h: 'Quand appeler un chauffagiste', list: ['Tu dois remettre de l’eau chaque semaine : il y a une fuite ou le vase d’expansion est à plat.', 'Les radiateurs loin de la chaudière restent tièdes : le circuit doit être équilibré.', 'L’eau de purge est noire : le circuit doit être désemboué.', 'Le radiateur a des traces de rouille ou goutte : il est à remplacer.'] },
      ],
      ask: ['Un seul radiateur, plusieurs ou tous.', 'Froid en haut, en bas ou partout.', 'La pression affichée et ce que tu as déjà fait.', 'Le type de chaudière et l’âge de l’installation.'],
      faq: [
        { q: 'Faut-il purger chaque année ?', a: 'Seulement si un radiateur gargouille ou reste froid en haut. Purger sans raison ajoute de l’eau neuve, donc de l’oxygène et de la rouille.' },
        { q: 'Le désembouage est-il à 6 % de TVA ?', a: 'Dans un logement de plus de dix ans, l’entretien et la réparation du chauffage, ainsi que les radiateurs et les tuyaux, restent à 6 %. Seul le remplacement d’une chaudière au gaz ou au mazout est à 21 %.' },
      ],
    },
    nl: {
      seoTitle: 'Radiator koud boven, onder of helemaal: wat doen',
      seoDescription: 'Radiator koud bovenaan: ontluchten. Koud onderaan: slib. Helemaal koud: de kraan. Eén of allemaal? De oorzaak en wat je doet voor je een technicus belt.',
      answer: 'Koud bovenaan en warm onderaan: er zit lucht in, ontlucht hem. Warm bovenaan en koud onderaan: er zit slib in, er moet gespoeld worden. Helemaal koud terwijl de andere warm zijn: vaak zit de thermostaatkraan vast. Allemaal koud: kijk naar de ketel, de druk en de thermostaat.',
      sections: [
        { h: 'Ontluchten in vijf stappen', list: ['Zet de verwarming af en laat een halfuur afkoelen.', 'Houd een bakje en een doek onder het ontluchtingsventiel, bovenaan opzij.', 'Draai een halve slag open met de sleutel: eerst sist de lucht, dan komt er water.', 'Draai dicht zodra het water zonder bellen komt.', 'Controleer de druk van de ketel: koud meestal tussen 1 en 2 bar. Vul bij als ze te laag is.'] },
        { h: 'De thermostaatkraan zit vast', p: 'Dat gebeurt vaak na de zomer. Schroef de kop eraf: het pinnetje eronder moet in en uit gaan. Blijft het ingedrukt, duw er dan enkele keren zacht op met iets plats, zonder er met een tang aan te trekken. Beweegt het niet, dan moet de kraan of het binnenwerk vervangen worden.' },
        { h: 'Wanneer je een technicus belt', list: ['Je moet elke week water bijvullen: er is een lek of het expansievat is leeg.', 'Radiatoren ver van de ketel blijven lauw: de installatie moet ingeregeld worden.', 'Er komt zwart water uit: de installatie moet gespoeld worden.', 'De radiator roest of druppelt: vervangen.'] },
      ],
      ask: ['Eén radiator, meerdere of allemaal.', 'Koud boven, onder of overal.', 'De druk op de meter en wat je al deed.', 'Type ketel en leeftijd van de installatie.'],
      faq: [
        { q: 'Moet je elk jaar ontluchten?', a: 'Enkel als een radiator borrelt of bovenaan koud blijft. Onnodig ontluchten brengt vers water en dus zuurstof en roest binnen.' },
        { q: 'Is spoelen aan 6 % btw?', a: 'In een woning ouder dan tien jaar blijven onderhoud, herstelling, radiatoren en leidingen aan 6 %. Enkel een gas- of stookolieketel vervangen is 21 %.' },
      ],
    },
    en: {
      seoTitle: 'Radiator cold at the top, bottom or all over: what to do',
      seoDescription: 'Cold at the top: bleed it. Cold at the bottom: sludge. Cold all over: the valve. One or all of them? The cause and the fix before you call an engineer.',
      answer: 'Cold at the top and warm below: there is air in it, bleed it. Warm at the top and cold below: sludge has settled and it needs flushing. Stone cold while the others are warm: the thermostatic valve is often stuck. All cold: look at the boiler, the pressure and the thermostat.',
      sections: [
        { h: 'Bleeding a radiator in five steps', list: ['Turn the heating off and let it cool for half an hour.', 'Hold a container and a cloth under the bleed screw, at the top on the side.', 'Open half a turn with the key: air hisses, then water comes.', 'Close as soon as the water runs without bubbles.', 'Check the boiler pressure: usually between 1 and 2 bar when cold. Top up if it is too low.'] },
        { h: 'The thermostatic valve is stuck', p: 'Common after a summer shut. Unscrew the head: the small pin underneath should move in and out. If it stays in, press it gently a few times with something flat, never pull it with pliers. If it will not move, the valve or its insert needs replacing.' },
        { h: 'When to call an engineer', list: ['You top up every week: there is a leak or the expansion vessel is flat.', 'Radiators far from the boiler stay lukewarm: the system needs balancing.', 'The water comes out black: the system needs flushing.', 'The radiator is rusty or dripping: replace it.'] },
      ],
      ask: ['One radiator, several or all.', 'Cold at the top, bottom or all over.', 'The pressure shown and what you have tried.', 'Type of boiler and age of the system.'],
      faq: [
        { q: 'Should I bleed them every year?', a: 'Only if one gurgles or stays cold at the top. Bleeding for no reason lets in fresh water, so oxygen and rust.' },
        { q: 'Is flushing taxed at 6%?', a: 'In a home over ten years old, heating maintenance and repair, radiators and pipes stay at 6%. Only replacing a gas or oil boiler is at 21%.' },
      ],
    },
  },
}

export default guide
