import type { GuideContent } from '../guide'

const guide: GuideContent = {
  sources: [{ name: 'Bruxelles Environnement, entretien des chauffe-eau', url: 'https://environnement.brussels/citoyen/reglementation/obligations-et-autorisations/chaudiere-et-chauffe-eau-quels-sont-les-entretiens-obligatoires' }],
  copy: {
    fr: {
      seoTitle: 'Plus d’eau chaude : les vérifications à faire avant d’appeler',
      seoDescription: 'Plus d’eau chaude au robinet ? Ce qu’il faut vérifier selon que tu as un boiler électrique, un chauffe-eau au gaz ou une chaudière, et quand appeler un pro.',
      answer: 'Commence par ouvrir un autre robinet : si un seul est froid, c’est le mitigeur ; si tous le sont, c’est l’appareil. Ensuite, regarde le disjoncteur (boiler électrique), l’arrivée de gaz et le code affiché (chauffe-eau, chaudière) ou la pression du circuit. Ces contrôles prennent cinq minutes et te disent quel pro appeler.',
      sections: [
        { h: 'Boiler électrique', list: ['Le disjoncteur a sauté ? Remets-le une fois. S’il saute à nouveau, laisse-le coupé : la résistance est sans doute en défaut.', 'Tu es en tarif bi-horaire ? Le boiler ne chauffe peut-être que la nuit : une grosse consommation le vide jusqu’au lendemain.', 'L’eau est tiède ou il y en a moins qu’avant : souvent du calcaire ou un thermostat fatigué.', 'De l’eau coule par le groupe de sécurité pendant la chauffe : quelques gouttes sont normales, un filet permanent ne l’est pas.'] },
        { h: 'Chauffe-eau au gaz ou chaudière', list: ['Odeur de gaz : ne touche à aucun interrupteur, ouvre, sors et appelle le 112 depuis dehors.', 'Mal de tête ou vertiges près de l’appareil : sors tout le monde et appelle le 112. Ça peut être du monoxyde de carbone.', 'Note le code d’erreur avant de redémarrer l’appareil.', 'Le chauffage marche mais pas l’eau chaude : dis-le, c’est souvent une vanne ou une sonde, pas toute la chaudière.'] },
        { h: 'Réparer ou remplacer ?', p: 'Une résistance, un thermostat ou un groupe de sécurité se remplacent. Une cuve qui fuit, non : il faut changer le boiler. Demande au pro de chiffrer les deux quand l’appareil a plus de dix ans, et profites-en pour comparer avec un chauffe-eau thermodynamique, qui consomme moins d’électricité.' },
      ],
      ask: ['Le type d’appareil : boiler électrique, chauffe-eau au gaz, chaudière.', 'La marque, l’âge à peu près et le code d’erreur.', 'Plus d’eau chaude du tout, ou tiède, ou pas assez.', 'Une photo de l’étiquette et des raccords.'],
      faq: [
        { q: 'Plombier ou chauffagiste ?', a: 'Boiler électrique : plombier. Chaudière ou chauffe-eau au gaz : chauffagiste agréé.' },
        { q: 'Un chauffe-eau au gaz doit-il être entretenu ?', a: 'À Bruxelles, oui : l’entretien est obligatoire, comme pour une chaudière au gaz. Ailleurs, un entretien régulier reste la meilleure protection contre le monoxyde de carbone.' },
      ],
    },
    nl: {
      seoTitle: 'Geen warm water: wat je zelf nakijkt voor je belt',
      seoDescription: 'Geen warm water meer? Wat je controleert bij een elektrische boiler, een gasgeiser of een ketel, en wanneer je een vakman nodig hebt.',
      answer: 'Open eerst een andere kraan: is er maar één koud, dan ligt het aan de mengkraan; zijn ze allemaal koud, dan aan het toestel. Kijk daarna naar de zekering (elektrische boiler), de gastoevoer en de foutcode (geiser, ketel) of de druk. Na vijf minuten weet je welke vakman je nodig hebt.',
      sections: [
        { h: 'Elektrische boiler', list: ['Zekering gesprongen? Zet ze één keer terug. Springt ze opnieuw, laat ze dan uit: de weerstand is wellicht defect.', 'Tweevoudig tarief? Dan warmt de boiler misschien enkel ’s nachts op en is hij na groot verbruik leeg tot de volgende dag.', 'Lauw of minder warm water dan vroeger: vaak kalk of een versleten thermostaat.', 'Water uit de veiligheidsgroep tijdens het opwarmen: enkele druppels zijn normaal, een constant straaltje niet.'] },
        { h: 'Gasgeiser of ketel', list: ['Gasgeur: raak geen schakelaar aan, zet open, ga naar buiten en bel daar 112.', 'Hoofdpijn of duizelig bij het toestel: iedereen naar buiten en bel 112. Het kan CO zijn.', 'Noteer de foutcode voor je herstart.', 'Verwarming werkt maar geen warm water: zeg het erbij, vaak is het een klep of sensor en niet de hele ketel.'] },
        { h: 'Herstellen of vervangen?', p: 'Een weerstand, thermostaat of veiligheidsgroep kun je vervangen. Een lekkend vat niet: dan moet er een nieuwe boiler komen. Is het toestel ouder dan tien jaar, laat dan beide berekenen en vergelijk ook met een warmtepompboiler, die minder stroom verbruikt.' },
      ],
      ask: ['Het type toestel: elektrische boiler, gasgeiser, ketel.', 'Merk, ongeveer de leeftijd en de foutcode.', 'Helemaal geen warm water, lauw of te weinig.', 'Een foto van het typeplaatje en de aansluitingen.'],
      faq: [
        { q: 'Loodgieter of verwarmingstechnicus?', a: 'Elektrische boiler: loodgieter. Ketel of gasgeiser: een erkende verwarmingstechnicus.' },
        { q: 'Moet een gasgeiser onderhouden worden?', a: 'In Brussel wel: het onderhoud is verplicht, zoals voor een gasketel. Elders blijft regelmatig onderhoud de beste bescherming tegen CO.' },
      ],
    },
    en: {
      seoTitle: 'No hot water: what to check before you call',
      seoDescription: 'No hot water? What to check on an electric water heater, a gas water heater or a boiler, and when you need a professional.',
      answer: 'Open another tap first: if only one runs cold, it is the mixer; if they all do, it is the appliance. Then check the breaker (electric heater), the gas supply and error code (gas heater, boiler) or the circuit pressure. Five minutes tell you which trade to call.',
      sections: [
        { h: 'Electric water heater', list: ['Breaker tripped? Reset it once. If it trips again, leave it off: the element is probably faulty.', 'On a day/night tariff? It may only heat at night, so heavy use empties it until the next day.', 'Lukewarm or less hot water than before: often limescale or a tired thermostat.', 'Water from the safety valve while heating: a few drops are normal, a constant trickle is not.'] },
        { h: 'Gas water heater or boiler', list: ['Smell of gas: touch no switch, open up, go outside and call 112 from there.', 'Headache or dizziness near the appliance: get everyone out and call 112. It may be carbon monoxide.', 'Write down the error code before restarting.', 'Heating works but no hot water: say so, it is often a valve or sensor rather than the whole boiler.'] },
        { h: 'Repair or replace?', p: 'An element, thermostat or safety valve can be replaced. A leaking tank cannot: the heater has to go. If it is over ten years old, have both options priced, and compare with a heat pump water heater, which uses less electricity.' },
      ],
      ask: ['The appliance: electric heater, gas heater, boiler.', 'Make, rough age and error code.', 'No hot water at all, lukewarm, or not enough.', 'A photo of the label and the connections.'],
      faq: [
        { q: 'Plumber or heating engineer?', a: 'Electric heater: plumber. Boiler or gas water heater: a certified heating engineer.' },
        { q: 'Does a gas water heater need servicing?', a: 'In Brussels, yes: servicing is mandatory, as for a gas boiler. Elsewhere, regular servicing is still the best protection against carbon monoxide.' },
      ],
    },
  },
}

export default guide
