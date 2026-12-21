import { OWN_RANGE, type GuideContent } from '../guide'

const guide: GuideContent = {
  rows: [
    { label: { fr: 'Heure de nettoyage', nl: 'Uur schoonmaak', en: 'Hour of cleaning' }, value: [25, 40], unit: 'h' },
    { label: { fr: '2 h, une fois par semaine', nl: '2 u., één keer per week', en: '2 h, once a week' }, value: [217, 346], unit: 'month' },
    { label: { fr: '2 h, trois fois par semaine', nl: '2 u., drie keer per week', en: '2 h, three times a week' }, value: [650, 1040], unit: 'month' },
    { label: { fr: '2 h, cinq fois par semaine', nl: '2 u., vijf keer per week', en: '2 h, five times a week' }, value: [1083, 1733], unit: 'month' },
  ],
  sources: [OWN_RANGE],
  copy: {
    fr: {
      seoTitle: 'Prix du nettoyage de bureaux en Belgique : heure et mois',
      seoDescription: 'Le nettoyage de bureaux coûte en général 25 à 40 € de l’heure hors TVA. Le budget par mois selon la fréquence, et le cahier des charges pour comparer trois offres.',
      answer: 'Une société de nettoyage facture en général entre 25 et 40 € de l’heure hors TVA en Belgique. Pour deux heures par passage, comptez à peu près 220 à 350 € par mois avec un passage par semaine, et 1 080 à 1 730 € avec cinq. La surface compte moins que la fréquence et les sanitaires.',
      table: { title: 'Le budget par mois', note: 'Hors TVA. Calcul : heures par passage × passages par an ÷ 12, sur la base de 25 à 40 € de l’heure.' },
      sections: [
        { h: 'Calculer vos heures', p: 'Comptez les postes plutôt que les mètres carrés : bureaux occupés, sanitaires, cuisine, salles de réunion, escaliers. Une visite permet à la société de fixer un temps par passage ; faites-le écrire dans l’offre. C’est ce temps, multiplié par la fréquence, qui fait la facture.' },
        { h: 'Un cahier des charges sur une page', list: ['Chaque jour : poubelles, sanitaires, cuisine, points de contact.', 'Chaque semaine : sols complets, bureaux dégagés, poussières.', 'Chaque mois ou trimestre : vitres intérieures, plinthes, luminaires.', 'À part : vitres extérieures, moquettes, remise en état.'] },
        { h: 'Les points à lire avant de signer', list: ['La durée du contrat, le préavis et l’indexation.', 'Qui fournit les produits, le papier et le savon.', 'Le remplacement de la personne pendant ses congés.', 'L’assurance, la gestion des clés et de l’alarme.', 'Le contrôle de la qualité : qui passe, et à quelle fréquence.'] },
      ],
      ask: ['La surface, le nombre de personnes et de sanitaires.', 'La fréquence et l’horaire : avant, pendant ou après les heures de bureau.', 'Les types de sol.', 'La date de début et la fin du contrat actuel.'],
      faq: [
        { q: 'Une offre très basse est-elle un piège ?', a: 'Elle cache souvent trop peu de minutes par passage. Comparez les heures prévues avant le prix : à temps égal, les écarts sont bien plus petits.' },
        { q: 'Faut-il reprendre le personnel en place ?', a: 'En cas de changement de société, des règles du secteur peuvent prévoir la reprise du personnel. Posez la question aux candidats et à votre secrétariat social avant de résilier.' },
      ],
    },
    nl: {
      seoTitle: 'Prijs kantoorschoonmaak in België: per uur en per maand',
      seoDescription: 'Kantoorschoonmaak kost meestal 25 tot 40 € per uur excl. btw. Het budget per maand volgens de frequentie, en het lastenboek om drie offertes te vergelijken.',
      answer: 'Een schoonmaakbedrijf rekent in België meestal 25 tot 40 € per uur zonder btw. Voor twee uur per beurt rekent u ongeveer op 220 tot 350 € per maand bij één beurt per week, en 1.080 tot 1.730 € bij vijf. De oppervlakte telt minder dan de frequentie en het sanitair.',
      table: { title: 'Het budget per maand', note: 'Zonder btw. Berekening: uren per beurt × beurten per jaar ÷ 12, op basis van 25 tot 40 € per uur.' },
      sections: [
        { h: 'Uw uren berekenen', p: 'Tel de ruimtes in plaats van de vierkante meters: bezette bureaus, sanitair, keuken, vergaderzalen, trappen. Na een bezoek bepaalt het bedrijf de tijd per beurt; laat die in de offerte zetten. Die tijd maal de frequentie is uw factuur.' },
        { h: 'Een lastenboek op één pagina', list: ['Elke dag: vuilnisbakken, sanitair, keuken, contactpunten.', 'Elke week: alle vloeren, vrijgemaakte bureaus, stof.', 'Elke maand of elk kwartaal: ramen binnen, plinten, verlichting.', 'Apart: ramen buiten, tapijt, grote schoonmaak.'] },
        { h: 'Lees dit voor u tekent', list: ['Looptijd, opzegtermijn en indexering.', 'Wie levert producten, papier en zeep.', 'Vervanging tijdens vakantie.', 'Verzekering, sleutels en alarm.', 'Kwaliteitscontrole: wie komt langs en hoe vaak.'] },
      ],
      ask: ['Oppervlakte, aantal personen en toiletten.', 'Frequentie en uur: voor, tijdens of na de kantooruren.', 'De soorten vloer.', 'De startdatum en het einde van het huidige contract.'],
      faq: [
        { q: 'Is een heel lage offerte een valkuil?', a: 'Vaak zitten er te weinig minuten per beurt in. Vergelijk eerst de voorziene uren: bij gelijke tijd zijn de verschillen veel kleiner.' },
        { q: 'Moet het huidige personeel overgenomen worden?', a: 'Bij een wissel van bedrijf kunnen sectorregels een overname voorzien. Vraag het aan de kandidaten en aan uw sociaal secretariaat voor u opzegt.' },
      ],
    },
    en: {
      seoTitle: 'Office cleaning cost in Belgium: per hour and per month',
      seoDescription: 'Office cleaning usually costs €25 to €40 an hour before VAT. Monthly budget by frequency, and the one-page brief for comparing three offers.',
      answer: 'A cleaning company usually charges €25 to €40 an hour before VAT in Belgium. For two hours per visit, expect roughly €220 to €350 a month with one visit a week and €1,080 to €1,730 with five. Floor area matters less than frequency and washrooms.',
      table: { title: 'Budget per month', note: 'Before VAT. Calculation: hours per visit × visits per year ÷ 12, at €25 to €40 an hour.' },
      sections: [
        { h: 'Working out your hours', p: 'Count rooms rather than square metres: occupied desks, washrooms, kitchen, meeting rooms, stairs. After a visit the company sets a time per clean; have it written into the offer. That time multiplied by the frequency is your bill.' },
        { h: 'A one-page brief', list: ['Daily: bins, washrooms, kitchen, touch points.', 'Weekly: all floors, cleared desks, dusting.', 'Monthly or quarterly: inside windows, skirting, lights.', 'Separate: outside windows, carpets, deep cleans.'] },
        { h: 'Read before signing', list: ['Contract length, notice and indexation.', 'Who supplies products, paper and soap.', 'Cover during holidays.', 'Insurance, keys and alarm.', 'Quality checks: who comes, and how often.'] },
      ],
      ask: ['Floor area, number of people and washrooms.', 'Frequency and timing: before, during or after office hours.', 'Types of flooring.', 'Start date and end of the current contract.'],
      faq: [
        { q: 'Is a very low offer a trap?', a: 'It often hides too few minutes per visit. Compare planned hours before price: at equal time the gaps are much smaller.' },
        { q: 'Must the current staff be taken over?', a: 'When you change company, sector rules may provide for staff to transfer. Ask the candidates and your payroll office before giving notice.' },
      ],
    },
  },
}

export default guide
