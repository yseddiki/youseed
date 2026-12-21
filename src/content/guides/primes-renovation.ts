import type { GuideContent } from '../guide'

const guide: GuideContent = {
  rows: [
    { label: { fr: 'Wallonie', nl: 'Wallonië', en: 'Wallonia' }, value: { fr: 'Prêts Rénopack et Rénoprêt depuis octobre 2026, plus de Prime habitation', nl: 'Leningen Rénopack en Rénoprêt sinds oktober 2026, geen Prime habitation meer', en: 'Rénopack and Rénoprêt loans since October 2026, no more Prime habitation' } },
    { label: { fr: 'Bruxelles', nl: 'Brussel', en: 'Brussels' }, value: { fr: 'Primes RENOLUTION suspendues, crédit ECORENO à 2,5 – 3,5 %', nl: 'RENOLUTION-premies geschorst, ECORENO-krediet aan 2,5 – 3,5 %', en: 'RENOLUTION grants suspended, ECORENO credit at 2.5–3.5%' } },
    { label: { fr: 'Flandre', nl: 'Vlaanderen', en: 'Flanders' }, value: { fr: 'Mijn VerbouwPremie pour les revenus plus bas, pompe à chaleur pour tous jusqu’à fin 2027', nl: 'Mijn VerbouwPremie voor lagere inkomens, warmtepomp voor iedereen tot eind 2027', en: 'Mijn VerbouwPremie for lower incomes, heat pumps for all until the end of 2027' } },
  ],
  sources: [
    { name: 'Vlaanderen.be, Mijn VerbouwPremie vanaf 2026', url: 'https://www.vlaanderen.be/bouwen-wonen-en-energie/bouwen-en-verbouwen/premies-voor-renovatie/mijn-verbouwpremie/wijzigingen-mijn-verbouwpremie-vanaf-2026' },
    { name: 'Bruxelles Environnement, primes RENOLUTION', url: 'https://environnement.brussels/citoyen/services-et-demandes/primes-et-aides-financieres/les-primes-renolution' },
    { name: 'Wallonie : numéro vert 1718 et Guichets Énergie' },
  ],
  copy: {
    fr: {
      seoTitle: 'Primes rénovation 2026 : Wallonie, Bruxelles, Flandre, ce qui reste',
      seoDescription: 'La Prime habitation wallonne est fermée, les primes RENOLUTION sont suspendues, la Flandre réserve ses primes aux revenus plus bas. Ce que tu peux encore demander, et dans quel ordre.',
      answer: 'En décembre 2026, les aides ont beaucoup changé. En Wallonie, la Prime habitation est fermée depuis le 30 septembre et remplacée par des prêts, Rénopack et Rénoprêt. À Bruxelles, les primes RENOLUTION sont suspendues. En Flandre, Mijn VerbouwPremie reste ouverte aux revenus plus bas, et à tous pour une pompe à chaleur jusqu’à fin 2027.',
      table: { title: 'La situation en décembre 2026', note: 'Les règles bougent souvent : vérifie auprès de ta Région avant de signer un devis.' },
      sections: [
        { h: 'Wallonie : un prêt, et un audit d’abord', list: ['Rénopack : prêt à 0 % pour une partie des propriétaires, dont une part du capital peut ne pas être remboursée selon les revenus.', 'Rénoprêt : pour les revenus plus élevés, les bailleurs et les copropriétés.', 'Un audit de moins d’un an est obligatoire, et les travaux doivent faire progresser le PEB.', 'Ne commence et ne paie rien avant d’avoir signé le crédit.', 'Dossier engagé avant le 14 février 2025 : l’ancien régime court jusqu’au 30 septembre 2027.', 'Questions : le numéro vert 1718 ou un Guichet Énergie, gratuits.'] },
        { h: 'Bruxelles : le crédit en attendant', p: 'Les primes RENOLUTION sont suspendues. Le crédit ECORENO permet d’emprunter jusqu’à 25 000 € à un taux de 2,5 à 3,5 %. Un prêt à 0 % est annoncé pour 2027, mais il n’est pas encore adopté : ne construis pas ton budget dessus. Homegrade conseille gratuitement les Bruxellois.' },
        { h: 'Flandre : selon ta catégorie de revenus', list: ['Revenus plus bas (catégories 3 et 4) : toit, murs, châssis et pompe à chaleur.', 'Plafonds pour le toit : 4 025 € ou 5 750 € ; pour les murs : 3 500 € ou 5 000 € ; pour les châssis : 3 675 € ou 5 250 €.', 'Autres revenus (catégories 1 et 2) : seulement pompe à chaleur et chauffe-eau thermodynamique, jusqu’au 31 décembre 2027. Compte 1 500 € pour une pompe air-eau, 4 000 € pour une géothermie.', 'Mijn VerbouwLening : prêt à taux réduit jusqu’à 60 000 €, selon les revenus.'] },
        { h: 'Ce qui vaut partout', p: 'La TVA à 6 % sur les travaux dans un logement de plus de dix ans ne demande aucun dossier, et elle vaut aussi pour une pompe à chaleur dans un logement récent jusqu’à fin 2030. C’est souvent l’aide la plus sûre.' },
      ],
      ask: ['Ta commune et l’année du logement.', 'Le certificat PEB ou l’audit, si tu l’as.', 'Les travaux dans l’ordre où tu veux les faire.', 'Que les devis portent les mentions demandées par ta Région (surface, épaisseur, valeur R ou U).'],
      faq: [
        { q: 'Puis-je commencer les travaux et demander l’aide après ?', a: 'En Wallonie, non : le crédit doit être signé avant. En Flandre, la prime se demande sur base des factures. Vérifie la règle de ta Région avant le premier acompte.' },
        { q: 'YouSeed s’occupe-t-il des primes ?', a: 'Non. YouSeed transmet ta demande à des pros de ton coin. Écris dans ta demande que tu vises une aide : les pros sauront quelles mentions mettre dans leur devis.' },
      ],
    },
    nl: {
      seoTitle: 'Renovatiepremies 2026: Vlaanderen, Brussel, Wallonië, wat blijft er?',
      seoDescription: 'Mijn VerbouwPremie is er vooral nog voor lagere inkomens, in Brussel zijn de premies geschorst, Wallonië werkt met leningen. Wat je nog kunt aanvragen en in welke volgorde.',
      answer: 'In december 2026 is er veel veranderd. In Vlaanderen blijft Mijn VerbouwPremie volledig open voor lagere inkomens, en voor iedereen bij een warmtepomp tot eind 2027. In Brussel zijn de RENOLUTION-premies geschorst. In Wallonië is de Prime habitation sinds 30 september gesloten en vervangen door leningen.',
      table: { title: 'De toestand in december 2026', note: 'De regels veranderen vaak: kijk ze na bij je gewest voor je een offerte tekent.' },
      sections: [
        { h: 'Vlaanderen: volgens je inkomenscategorie', list: ['Lagere inkomens (categorie 3 en 4): dak, muren, ramen en warmtepomp.', 'Maximum voor het dak: 4.025 € of 5.750 €; voor muren: 3.500 € of 5.000 €; voor ramen: 3.675 € of 5.250 €.', 'Andere inkomens (categorie 1 en 2): enkel warmtepomp en warmtepompboiler, tot 31 december 2027. Reken op 1.500 € voor lucht-water en 4.000 € voor geothermie.', 'Mijn VerbouwLening: goedkope lening tot 60.000 €, volgens inkomen.'] },
        { h: 'Brussel: intussen een krediet', p: 'De RENOLUTION-premies zijn geschorst. Met het ECORENO-krediet leen je tot 25.000 € aan 2,5 tot 3,5 %. Een lening aan 0 % is aangekondigd voor 2027, maar nog niet goedgekeurd: reken er niet op in je budget. Homegrade geeft Brusselaars gratis advies.' },
        { h: 'Wallonië: een lening, en eerst een audit', list: ['Rénopack: lening aan 0 % voor een deel van de eigenaars, waarvan een stuk van het kapitaal niet terugbetaald moet worden volgens het inkomen.', 'Rénoprêt: voor hogere inkomens, verhuurders en mede-eigendommen.', 'Een audit van minder dan een jaar oud is verplicht en de werken moeten het EPB verbeteren.', 'Begin en betaal niets voor het krediet getekend is.', 'Vragen: het gratis nummer 1718 (Frans) of een Guichet Énergie.'] },
        { h: 'Wat overal geldt', p: 'Voor 6 % btw op werken in een woning ouder dan tien jaar moet je geen dossier indienen. Het tarief geldt ook voor een warmtepomp in een recente woning, tot eind 2030. Dat is vaak de zekerste steun.' },
      ],
      ask: ['Je gemeente en het bouwjaar.', 'Het EPC of de audit, als je die hebt.', 'De werken in de volgorde die je wilt.', 'Dat de offertes de gegevens van je gewest vermelden (oppervlakte, dikte, R- of U-waarde).'],
      faq: [
        { q: 'Kan ik eerst werken en dan aanvragen?', a: 'In Vlaanderen vraag je de premie aan op basis van facturen. In Wallonië niet: het krediet moet vooraf getekend zijn. Kijk de regel na voor het eerste voorschot.' },
        { q: 'Regelt YouSeed de premies?', a: 'Nee. YouSeed bezorgt je aanvraag aan vakmensen in je buurt. Schrijf in je aanvraag dat je een premie wilt: dan weten ze wat op de offerte moet staan.' },
      ],
    },
    en: {
      seoTitle: 'Renovation grants in Belgium 2026: what is left by Region',
      seoDescription: 'Wallonia’s Prime habitation is closed, Brussels’ RENOLUTION grants are suspended, Flanders reserves most grants for lower incomes. What you can still apply for, and in what order.',
      answer: 'By December 2026 support has changed a lot. In Wallonia the Prime habitation closed on 30 September and was replaced by loans, Rénopack and Rénoprêt. In Brussels RENOLUTION grants are suspended. In Flanders Mijn VerbouwPremie stays open to lower incomes, and to everyone for a heat pump until the end of 2027.',
      table: { title: 'Where things stand in December 2026', note: 'Rules change often: check with your Region before signing a quote.' },
      sections: [
        { h: 'Wallonia: a loan, and an audit first', list: ['Rénopack: a 0% loan for some owners, part of which may not have to be repaid depending on income.', 'Rénoprêt: for higher incomes, landlords and shared buildings.', 'An audit less than a year old is required, and the work must improve the energy rating.', 'Start and pay nothing before the loan is signed.', 'Work committed before 14 February 2025: the old scheme runs until 30 September 2027.', 'Questions: the free number 1718 or a Guichet Énergie.'] },
        { h: 'Brussels: a credit in the meantime', p: 'RENOLUTION grants are suspended. The ECORENO credit lends up to €25,000 at 2.5 to 3.5%. A 0% loan is announced for 2027 but not yet adopted: do not build your budget on it. Homegrade advises Brussels residents for free.' },
        { h: 'Flanders: by income category', list: ['Lower incomes (categories 3 and 4): roof, walls, windows and heat pump.', 'Maximum for the roof: €4,025 or €5,750; walls: €3,500 or €5,000; windows: €3,675 or €5,250.', 'Other incomes (categories 1 and 2): only heat pumps and heat pump water heaters, until 31 December 2027. Expect €1,500 for air-to-water, €4,000 for ground-source.', 'Mijn VerbouwLening: a low-rate loan up to €60,000, depending on income.'] },
        { h: 'What applies everywhere', p: '6% VAT on work in a home over ten years old needs no application, and it also covers a heat pump in a recent home until the end of 2030. It is often the safest help.' },
      ],
      ask: ['Your municipality and the year of the home.', 'The energy certificate or audit, if you have it.', 'The work in the order you want it done.', 'That quotes carry the details your Region asks for (area, thickness, R or U value).'],
      faq: [
        { q: 'Can I start work and apply afterwards?', a: 'In Wallonia, no: the loan must be signed first. In Flanders the grant is claimed on the invoices. Check your Region’s rule before the first deposit.' },
        { q: 'Does YouSeed handle grants?', a: 'No. YouSeed passes your request to professionals near you. Say in your request that you are aiming for support, so they know what to put in the quote.' },
      ],
    },
  },
}

export default guide
