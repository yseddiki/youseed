import type { GuideContent } from '../guide'

const guide: GuideContent = {
  sources: [{ name: 'Effy, condensation sur les fenêtres', url: 'https://www.effy.fr/travaux-energetique/isolation/fenetre/condensation' }],
  copy: {
    fr: {
      seoTitle: 'Buée sur les fenêtres : intérieur, extérieur ou entre les vitres',
      seoDescription: 'Buée côté chambre : trop d’humidité. Entre les deux vitres : le vitrage est mort. À l’extérieur : c’est bon signe. Que faire dans chaque cas, et quand changer.',
      answer: 'Tout dépend de la face où elle se forme. À l’intérieur, l’air de la pièce est trop humide ou la vitre trop froide : aère et chauffe régulièrement. Entre les deux vitres, le joint a lâché : le vitrage est à remplacer. À l’extérieur, le matin, c’est normal : ton vitrage isole bien.',
      sections: [
        { h: 'À l’intérieur : faire baisser l’humidité', list: ['Mesure-la avec un petit hygromètre : entre 40 et 60 % en hiver, c’est bien. Au-delà de 60 % en permanence, il faut agir.', 'Ouvre grand cinq à dix minutes, matin et soir, radiateur fermé. Une fenêtre entrouverte toute la journée refroidit les murs.', 'Couvre les casseroles, ferme la porte de la salle de bain et aère juste après.', 'Évite de sécher le linge dans la chambre.', 'Ne bouche jamais les grilles de ventilation.', 'Essuie l’eau le matin : c’est elle qui nourrit les moisissures.'] },
        { h: 'Entre les vitres : le vitrage a perdu son étanchéité', p: 'L’humidité est entrée, et le gaz isolant est sorti. Nettoyer ne sert à rien. Si le châssis est sain et assez profond, on peut souvent ne changer que le vitrage, bien moins cher que la fenêtre entière. Cherche la date gravée sur l’intercalaire : récent, il est peut-être encore garanti.' },
        { h: 'De la buée depuis qu’on a changé les châssis', p: 'C’est fréquent. Les anciens laissaient passer l’air, les nouveaux non, et l’humidité n’a plus de sortie. La solution est la ventilation : des grilles dans les châssis, un extracteur dans la salle de bain et la cuisine, ou une ventilation de toute la maison.' },
      ],
      ask: ['De quel côté est la buée : dedans, entre les vitres, dehors.', 'Dans quelles pièces et à quel moment.', 'L’âge et le matériau des châssis, simple ou double vitrage.', 'Des moisissures, et s’il y a une ventilation.'],
      faq: [
        { q: 'Un déshumidificateur suffit-il ?', a: 'Il soulage, mais il ne règle pas la cause et consomme du courant. Utilise-le le temps de trouver d’où vient l’humidité ou d’améliorer la ventilation.' },
        { q: 'Locataire : est-ce à moi de régler ça ?', a: 'Aérer et chauffer, oui. Une ventilation absente, un simple vitrage ou un mur humide relèvent du propriétaire. Écris-lui avec des photos et les mesures de l’hygromètre.' },
      ],
    },
    nl: {
      seoTitle: 'Condens op de ramen: binnen, buiten of tussen het glas',
      seoDescription: 'Condens aan de binnenkant: te vochtig. Tussen het glas: de beglazing is op. Aan de buitenkant: een goed teken. Wat je telkens doet en wanneer je vervangt.',
      answer: 'Alles hangt af van de kant waar ze zit. Binnen is de lucht te vochtig of het glas te koud: verlucht en verwarm regelmatig. Tussen de twee ruiten is de dichting stuk: het glas moet vervangen worden. Buiten, ’s ochtends, is het normaal: je glas isoleert goed.',
      sections: [
        { h: 'Binnen: het vocht verlagen', list: ['Meet met een kleine hygrometer: 40 tot 60 % is goed in de winter. Blijft het boven 60 %, doe dan iets.', 'Zet ’s ochtends en ’s avonds vijf tot tien minuten wijd open, met de radiator dicht. Een raam de hele dag op een kier koelt de muren af.', 'Doe deksels op de potten, sluit de badkamerdeur en verlucht meteen erna.', 'Droog geen was in de slaapkamer.', 'Stop ventilatieroosters nooit dicht.', 'Veeg het water ’s ochtends weg: dat voedt de schimmel.'] },
        { h: 'Tussen het glas: de dichting is stuk', p: 'Er is vocht binnen en isolerend gas buiten. Poetsen helpt niet. Is het raamkader gezond en diep genoeg, dan kun je vaak enkel het glas vervangen, veel goedkoper dan het hele raam. Zoek de datum op de afstandshouder: recent glas valt misschien nog onder garantie.' },
        { h: 'Condens sinds de nieuwe ramen', p: 'Dat komt vaak voor. De oude lieten lucht door, de nieuwe niet, en het vocht kan nergens heen. De oplossing is ventilatie: roosters in de ramen, een afzuiging in badkamer en keuken, of ventilatie voor de hele woning.' },
      ],
      ask: ['Aan welke kant: binnen, tussen het glas, buiten.', 'In welke kamers en wanneer.', 'Leeftijd en materiaal van de ramen, enkel of dubbel glas.', 'Schimmel, en of er ventilatie is.'],
      faq: [
        { q: 'Volstaat een luchtontvochtiger?', a: 'Hij helpt, maar lost de oorzaak niet op en verbruikt stroom. Gebruik hem terwijl je de bron zoekt of de ventilatie verbetert.' },
        { q: 'Moet ik dat als huurder oplossen?', a: 'Verluchten en verwarmen wel. Geen ventilatie, enkel glas of een vochtige muur is voor de eigenaar. Schrijf hem met foto’s en metingen.' },
      ],
    },
    en: {
      seoTitle: 'Condensation on windows: inside, outside or between panes',
      seoDescription: 'On the room side: too much moisture. Between the panes: the glazing has failed. Outside: a good sign. What to do in each case and when to replace.',
      answer: 'It depends on which face it forms. Inside, the air is too humid or the glass too cold: air and heat regularly. Between the two panes, the seal has failed: the glazing needs replacing. Outside, in the morning, it is normal: your glass insulates well.',
      sections: [
        { h: 'Inside: bring the humidity down', list: ['Measure it with a small hygrometer: 40 to 60% is fine in winter. If it stays above 60%, act.', 'Open wide for five to ten minutes morning and evening, radiator off. A window ajar all day cools the walls.', 'Put lids on pans, shut the bathroom door and air right after.', 'Avoid drying laundry in the bedroom.', 'Never block ventilation grilles.', 'Wipe the water off in the morning: it feeds mould.'] },
        { h: 'Between the panes: the seal has gone', p: 'Moisture got in and the insulating gas got out. Cleaning does nothing. If the frame is sound and deep enough, you can often replace only the glass, far cheaper than the whole window. Look for the date on the spacer bar: recent glass may still be under warranty.' },
        { h: 'Condensation since the new windows', p: 'This is common. The old ones let air through, the new ones do not, and moisture has no way out. The answer is ventilation: trickle vents, an extractor in bathroom and kitchen, or whole-house ventilation.' },
      ],
      ask: ['Which side: inside, between the panes, outside.', 'Which rooms and when.', 'Age and material of the windows, single or double glazing.', 'Any mould, and whether there is ventilation.'],
      faq: [
        { q: 'Is a dehumidifier enough?', a: 'It helps but does not fix the cause and uses power. Use it while you find the source or improve ventilation.' },
        { q: 'I rent: is it up to me?', a: 'Airing and heating, yes. Missing ventilation, single glazing or a damp wall are for the landlord. Write with photos and hygrometer readings.' },
      ],
    },
  },
}

export default guide
