import { OWN_RANGE, type GuideContent } from '../guide'

const guide: GuideContent = {
  rows: [
    { label: { fr: 'Site vitrine', nl: 'Bedrijfswebsite', en: 'Company website' }, value: [1500, 4000] },
    { label: { fr: 'Boutique en ligne ou application simple', nl: 'Webshop of eenvoudige applicatie', en: 'Online shop or simple application' }, value: [4000, 12000] },
  ],
  sources: [OWN_RANGE],
  copy: {
    fr: {
      seoTitle: 'Prix d’un site web en Belgique : vitrine, boutique, entretien',
      seoDescription: 'Un site vitrine coûte en général 1 500 à 4 000 € hors TVA en Belgique, une boutique en ligne 4 000 à 12 000 €. Ce qui est compris, les frais par an et à qui est le site.',
      answer: 'Un site vitrine coûte en général de 1 500 à 4 000 € hors TVA en Belgique, une boutique en ligne ou une application simple de 4 000 à 12 000 €. S’y ajoutent des frais chaque année : nom de domaine, hébergement, mises à jour. Le nombre de pages, les textes et les langues font l’essentiel du prix.',
      table: { title: 'Les ordres de grandeur', note: 'Hors TVA, à la création. Les frais annuels se demandent dans le même devis.' },
      sections: [
        { h: 'Ce qui fait vraiment le prix', list: ['Les textes et les photos : qui les fait ? C’est aussi la première cause de retard.', 'Les langues : deux langues, c’est presque deux fois le contenu.', 'Les fonctions : réservation, paiement, espace client, lien avec votre comptabilité.', 'Le design : sur mesure ou à partir d’un modèle. Un bon modèle suffit à beaucoup de petites entreprises.'] },
        { h: 'À qui est le site ?', p: 'Faites écrire dans le contrat que le nom de domaine est enregistré à votre nom, que vous avez les accès administrateur et que le contenu est à vous. Une formule « sans frais de départ » par mois peut convenir, mais demandez ce qu’il vous reste si vous arrêtez.' },
        { h: 'Ce qu’un site doit avoir le jour de la mise en ligne', list: ['Une vitesse correcte sur un téléphone, à tester devant vous.', 'Les mentions légales, la politique de confidentialité et la gestion des cookies.', 'Des titres et des descriptions pour Google sur chaque page.', 'Une sauvegarde automatique et quelqu’un qui fait les mises à jour.', 'Une accessibilité de base : contrastes, textes des images, navigation au clavier.'] },
      ],
      ask: ['Ce que le site doit provoquer : des appels, des ventes, des candidatures.', 'Le nombre de pages et de langues.', 'Deux ou trois sites que vous aimez, et pourquoi.', 'Ce qui existe : logo, textes, photos, nom de domaine.', 'Votre budget, même en fourchette : les réponses seront plus justes.'],
      faq: [
        { q: 'Combien de temps faut-il ?', a: 'Un site vitrine demande souvent quelques semaines, une boutique plusieurs mois. Le contenu fourni en retard est la cause la plus fréquente des délais.' },
        { q: 'Faut-il un développeur près de chez nous ?', a: 'Pas forcément : ce travail se fait bien à distance. Vérifiez plutôt la langue de travail, les références et qui répond en cas de panne.' },
      ],
    },
    nl: {
      seoTitle: 'Prijs website in België: bedrijfssite, webshop, onderhoud',
      seoDescription: 'Een bedrijfswebsite kost in België meestal 1.500 tot 4.000 € excl. btw, een webshop 4.000 tot 12.000 €. Wat inbegrepen is, jaarlijkse kosten en van wie de site is.',
      answer: 'Een bedrijfswebsite kost in België meestal 1.500 tot 4.000 € zonder btw, een webshop of eenvoudige applicatie 4.000 tot 12.000 €. Daar komen elk jaar kosten bij: domeinnaam, hosting, updates. Het aantal pagina’s, de teksten en de talen bepalen het grootste deel van de prijs.',
      table: { title: 'Richtbedragen', note: 'Zonder btw, voor de bouw. Vraag de jaarlijkse kosten in dezelfde offerte.' },
      sections: [
        { h: 'Wat de prijs echt bepaalt', list: ['Teksten en foto’s: wie maakt ze? Het is ook de eerste oorzaak van vertraging.', 'Talen: twee talen is bijna dubbel zoveel inhoud.', 'Functies: reservatie, betaling, klantenzone, koppeling met uw boekhouding.', 'Ontwerp: op maat of vanaf een sjabloon. Voor veel kleine bedrijven volstaat een goed sjabloon.'] },
        { h: 'Van wie is de website?', p: 'Laat in het contract zetten dat de domeinnaam op uw naam staat, dat u beheerderstoegang hebt en dat de inhoud van u is. Een maandformule zonder startkosten kan passen, maar vraag wat u overhoudt als u stopt.' },
        { h: 'Wat er op dag één moet zijn', list: ['Een goede snelheid op een telefoon, getest waar u bij bent.', 'Wettelijke vermeldingen, privacybeleid en cookiebeheer.', 'Titels en beschrijvingen voor Google op elke pagina.', 'Een automatische back-up en iemand die updates doet.', 'Basistoegankelijkheid: contrast, tekst bij beelden, toetsenbord.'] },
      ],
      ask: ['Wat de site moet opleveren: telefoontjes, verkoop, sollicitaties.', 'Aantal pagina’s en talen.', 'Twee of drie sites die u goed vindt, en waarom.', 'Wat er al is: logo, teksten, foto’s, domeinnaam.', 'Uw budget, ook als vork: de antwoorden worden juister.'],
      faq: [
        { q: 'Hoelang duurt het?', a: 'Een bedrijfssite vaak enkele weken, een webshop meerdere maanden. Te laat geleverde inhoud is de meest voorkomende oorzaak van vertraging.' },
        { q: 'Moet de ontwikkelaar in de buurt zitten?', a: 'Niet noodzakelijk: dit werk kan goed op afstand. Kijk eerder naar de werktaal, de referenties en wie antwoordt bij een storing.' },
      ],
    },
    en: {
      seoTitle: 'Website cost in Belgium: company site, shop, upkeep',
      seoDescription: 'A company website usually costs €1,500 to €4,000 before VAT in Belgium, an online shop €4,000 to €12,000. What is included, yearly costs and who owns the site.',
      answer: 'A company website usually costs €1,500 to €4,000 before VAT in Belgium, an online shop or simple application €4,000 to €12,000. Yearly costs come on top: domain name, hosting, updates. The number of pages, the copy and the languages make up most of the price.',
      table: { title: 'Orders of magnitude', note: 'Before VAT, for the build. Ask for yearly costs in the same quote.' },
      sections: [
        { h: 'What really sets the price', list: ['Copy and photos: who makes them? It is also the main cause of delay.', 'Languages: two languages are almost twice the content.', 'Features: booking, payment, client area, link with your accounts.', 'Design: bespoke or from a template. A good template is enough for many small companies.'] },
        { h: 'Who owns the site?', p: 'Have the contract say that the domain is registered in your name, that you hold administrator access and that the content is yours. A monthly plan with no upfront fee can suit you, but ask what you keep if you stop.' },
        { h: 'What a site needs on launch day', list: ['Decent speed on a phone, tested in front of you.', 'Legal notice, privacy policy and cookie management.', 'Titles and descriptions for Google on every page.', 'Automatic backups and someone who does updates.', 'Basic accessibility: contrast, image text, keyboard use.'] },
      ],
      ask: ['What the site should bring: calls, sales, applications.', 'Number of pages and languages.', 'Two or three sites you like, and why.', 'What exists: logo, copy, photos, domain name.', 'Your budget, even as a range: answers will be more accurate.'],
      faq: [
        { q: 'How long does it take?', a: 'Often a few weeks for a company site, several months for a shop. Late content is the most common cause of delay.' },
        { q: 'Does the developer need to be nearby?', a: 'Not necessarily: this work is done well remotely. Look at the working language, references and who answers when something breaks.' },
      ],
    },
  },
}

export default guide
