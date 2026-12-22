import { TEST_ACHATS, VAT, type GuideContent } from '../guide'

const guide: GuideContent = {
  rows: [
    { label: { fr: 'Toit, façade, isolation, châssis, volets', nl: 'Dak, gevel, isolatie, ramen, rolluiken', en: 'Roof, façade, insulation, windows, shutters' }, value: { fr: '6 %', nl: '6 %', en: '6%' } },
    { label: { fr: 'Électricité, plomberie, panneaux solaires', nl: 'Elektriciteit, loodgieterij, zonnepanelen', en: 'Electrics, plumbing, solar panels' }, value: { fr: '6 %', nl: '6 %', en: '6%' } },
    { label: { fr: 'Pompe à chaleur, même dans un logement récent', nl: 'Warmtepomp, ook in een recente woning', en: 'Heat pump, even in a recent home' }, value: { fr: '6 % jusqu’à fin 2030', nl: '6 % tot eind 2030', en: '6% until the end of 2030' } },
    { label: { fr: 'Entretien et réparation de la chaudière', nl: 'Onderhoud en herstelling van de ketel', en: 'Boiler servicing and repair' }, value: { fr: '6 %', nl: '6 %', en: '6%' } },
    { label: { fr: 'Nouvelle chaudière au gaz ou au mazout', nl: 'Nieuwe ketel op gas of stookolie', en: 'New gas or oil boiler' }, value: { fr: '21 %', nl: '21 %', en: '21%' } },
    { label: { fr: 'Jardin, clôture, piscine, nettoyage', nl: 'Tuin, omheining, zwembad, schoonmaak', en: 'Garden, fence, pool, cleaning' }, value: { fr: '21 %', nl: '21 %', en: '21%' } },
    { label: { fr: 'Matériaux que tu achètes toi-même', nl: 'Materiaal dat je zelf koopt', en: 'Materials you buy yourself' }, value: { fr: '21 %', nl: '21 %', en: '21%' } },
  ],
  sources: [VAT, TEST_ACHATS, { name: 'CallMePower, TVA et chauffage (circulaire 2025/C/47)', url: 'https://callmepower.be/fr/energie/actualites/tva-21-pourcent-remplacement-chauffage-gaz-entretien-6' }],
  copy: {
    fr: {
      seoTitle: 'TVA 6 % ou 21 % sur les travaux en Belgique : les conditions',
      seoDescription: 'Logement de plus de dix ans, usage surtout privé, fourniture et pose facturées à l’occupant : les conditions de la TVA à 6 %, les travaux exclus et la mention à vérifier.',
      answer: 'Tu paies 6 % de TVA si ton logement a au moins dix ans, sert surtout d’habitation privée, et si l’entreprise fournit, pose et te facture directement. Sinon, c’est 21 %. Exceptions : une chaudière au gaz ou au mazout est à 21 % partout, une pompe à chaleur est à 6 % partout jusqu’à fin 2030.',
      table: { title: '6 ou 21 %, travail par travail', note: 'Pour un logement d’au moins dix ans, sauf indication contraire.' },
      sections: [
        { h: 'Les conditions, toutes à la fois', list: ['La première occupation du logement date d’au moins dix ans.', 'Il sert uniquement ou surtout d’habitation privée après les travaux.', 'L’entreprise fournit et pose : la pose seule est aussi admise, l’achat seul non.', 'La facture est au nom de l’occupant : propriétaire, locataire ou bailleur.'] },
        { h: 'La mention sur la facture', p: 'L’entreprise écrit sur la facture que les conditions sont remplies. Tu as un mois pour contester par écrit si c’est faux. Passé ce délai, c’est toi qui peux devoir la différence de TVA, l’amende et les intérêts : lis-la vraiment.' },
        { h: 'Combien ça change ?', p: 'Pour 10 000 € de travaux hors TVA, tu paies 10 600 € à 6 % et 12 100 € à 21 % : 1 500 € de différence. Quand tu compares deux devis, regarde donc toujours le même montant, hors TVA ou TVA comprise.' },
      ],
      ask: ['L’année de première occupation du logement.', 'Si une partie sert à une activité professionnelle.', 'Que le devis montre le taux de chaque poste.', 'Si tu comptes fournir toi-même du matériel.'],
      faq: [
        { q: 'Une terrasse a-t-elle droit aux 6 % ?', a: 'Oui si elle touche la maison. Une terrasse au fond du jardin, une clôture ou une plantation sont à 21 %.' },
        { q: 'Et si je démolis pour reconstruire ?', a: 'C’est un autre régime, avec ses propres conditions. Demande au SPF Finances ou à ton architecte avant de déposer le permis.' },
      ],
    },
    nl: {
      seoTitle: '6 % of 21 % btw op renovatie in België: de voorwaarden',
      seoDescription: 'Woning ouder dan tien jaar, vooral privégebruik, levering en plaatsing gefactureerd aan de bewoner: de voorwaarden voor 6 % btw, wat uitgesloten is en wat op de factuur staat.',
      answer: 'Je betaalt 6 % btw als je woning minstens tien jaar oud is, vooral als privéwoning dient en de aannemer levert, plaatst en rechtstreeks aan jou factureert. Anders is het 21 %. Uitzonderingen: een gas- of stookolieketel is overal 21 %, een warmtepomp overal 6 % tot eind 2030.',
      table: { title: '6 of 21 %, werk per werk', note: 'Voor een woning van minstens tien jaar, tenzij anders vermeld.' },
      sections: [
        { h: 'De voorwaarden, allemaal samen', list: ['De woning is minstens tien jaar geleden voor het eerst bewoond.', 'Ze dient na de werken uitsluitend of vooral als privéwoning.', 'De aannemer levert en plaatst: enkel plaatsen mag ook, enkel kopen niet.', 'De factuur staat op naam van de gebruiker: eigenaar, huurder of verhuurder.'] },
        { h: 'De vermelding op de factuur', p: 'De aannemer schrijft op de factuur dat de voorwaarden vervuld zijn. Klopt dat niet, dan heb je een maand om schriftelijk te betwisten. Daarna kun je zelf het btw-verschil, de boete en de interesten moeten betalen: lees ze dus echt.' },
        { h: 'Hoeveel scheelt het?', p: 'Voor 10.000 € werken zonder btw betaal je 10.600 € aan 6 % en 12.100 € aan 21 %: een verschil van 1.500 €. Vergelijk twee offertes dus altijd op hetzelfde bedrag, met of zonder btw.' },
      ],
      ask: ['Het jaar waarin de woning voor het eerst bewoond werd.', 'Of een deel beroepsmatig gebruikt wordt.', 'Dat de offerte het tarief per post toont.', 'Of je zelf materiaal wilt leveren.'],
      faq: [
        { q: 'Geldt 6 % voor een terras?', a: 'Ja, als het aan de woning grenst. Een terras achterin de tuin, een omheining of beplanting is 21 %.' },
        { q: 'En bij afbraak en heropbouw?', a: 'Dat is een andere regeling met eigen voorwaarden. Vraag het aan de FOD Financiën of je architect voor je de vergunning aanvraagt.' },
      ],
    },
    en: {
      seoTitle: '6% or 21% VAT on building work in Belgium: the conditions',
      seoDescription: 'Home over ten years old, mainly private use, supply and fitting invoiced to the occupant: the conditions for 6% VAT, what is excluded and the invoice wording to check.',
      answer: 'You pay 6% VAT if your home is at least ten years old, is mainly a private dwelling, and the contractor supplies, fits and invoices you directly. Otherwise it is 21%. Exceptions: a gas or oil boiler is 21% everywhere, a heat pump is 6% everywhere until the end of 2030.',
      table: { title: '6 or 21%, job by job', note: 'For a home at least ten years old, unless stated otherwise.' },
      sections: [
        { h: 'The conditions, all together', list: ['The home was first occupied at least ten years ago.', 'After the work it is used only or mainly as a private dwelling.', 'The contractor supplies and fits: fitting alone is fine too, buying alone is not.', 'The invoice is in the occupant’s name: owner, tenant or landlord.'] },
        { h: 'The wording on the invoice', p: 'The contractor writes on the invoice that the conditions are met. You have one month to dispute it in writing if that is wrong. After that, you may owe the VAT difference, the fine and the interest: do read it.' },
        { h: 'How much does it change?', p: 'For €10,000 of work before VAT you pay €10,600 at 6% and €12,100 at 21%: a €1,500 difference. So always compare two quotes on the same basis, before or after VAT.' },
      ],
      ask: ['The year the home was first occupied.', 'Whether part of it is used for business.', 'That the quote shows the rate for each item.', 'Whether you plan to supply materials yourself.'],
      faq: [
        { q: 'Does a terrace qualify for 6%?', a: 'Yes if it adjoins the house. A terrace at the end of the garden, a fence or planting is at 21%.' },
        { q: 'What about demolition and rebuilding?', a: 'That is a separate scheme with its own conditions. Ask the federal tax office or your architect before applying for the permit.' },
      ],
    },
  },
}

export default guide
