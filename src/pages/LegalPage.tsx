import { CONTACT_EMAIL } from '../data/company'
import { COMMISSION_DUE_DAYS, commissionLabel } from '../data/sectors'
import { useI18n } from '../i18n/useI18n'
import { useSeo } from '../lib/seo'
import { Link } from 'react-router-dom'
import styles from './LegalPage.module.css'

/**
 * Legal texts — French version is authoritative. Placeholders in [brackets]
 * must be completed before launch (company number, address).
 *
 * TO BE REVIEWED BY A LAWYER before launch: the « Commission » and
 * « Coordonnées et non-contournement » sections of the pro terms (rate, when it
 * falls due, the 12-month clause, suspension for non-payment) were drafted
 * from the product rules, not by a jurist.
 */
const PAGES = {
  legal: {
    path: '/mentions-legales',
    title: 'Mentions légales',
    description: 'Éditeur, hébergement et rôle de YouSeed, service belge de mise en relation entre demandeurs et professionnels.',
    sections: [
      ['Éditeur', `YouSeed est un service édité par SEDDIKI.WORK, Boulevard Louis Mettewie 42, boîte 14, 1080 Molenbeek-Saint-Jean, numéro d’entreprise BE0798.906.846, e-mail : ${CONTACT_EMAIL}.`],
      ['Hébergement', 'Site et API hébergés par DigitalOcean (région Amsterdam, UE). Base de données MongoDB gérée par DigitalOcean. E-mails envoyés par Twilio SendGrid. Paiements traités par Stripe.'],
      ['Rôle de YouSeed', 'YouSeed met en relation des demandeurs et des professionnels indépendants. YouSeed n’exécute pas les travaux et n’est pas partie aux contrats conclus entre eux.'],
    ],
  },
  privacy: {
    path: '/confidentialite',
    title: 'Politique de confidentialité',
    description: 'Quelles données YouSeed traite, pourquoi, combien de temps, et comment exercer tes droits.',
    sections: [
      ['Responsable du traitement', `YouSeed (SEDDIKI.WORK), Boulevard Louis Mettewie 42, boîte 14, 1080 Molenbeek-Saint-Jean, ${CONTACT_EMAIL}.`],
      ['Demandes de devis', 'Données : nom, organisation, e-mail, téléphone, description du projet et précisions, province, code postal. Finalité : transmettre la demande, sans ton téléphone ni ton e-mail, à trois professionnels au maximum, puis communiquer tes coordonnées au seul professionnel dont tu acceptes le devis. Base légale : ton consentement, donné dans le formulaire. Conservation : 24 mois après la demande.'],
      ['Messages et devis', 'Les messages et les devis échangés avec les professionnels sur ta page privée sont enregistrés pour faire fonctionner la mise en relation et traiter les réclamations. Les numéros de téléphone, les adresses e-mail et les liens qui y figurent sont masqués automatiquement tant qu’aucun devis n’est accepté. Ta page privée s’ouvre avec le lien reçu par e-mail : ne le transmets pas. Conservation : 24 mois après la demande.'],
      ['Formulaire de contact', 'Données : nom, e-mail, téléphone et organisation éventuels, message. Finalité : répondre à ta demande. Base légale : notre intérêt légitime à répondre aux messages reçus et, le cas échéant, les mesures précontractuelles prises à ta demande. Conservation : 24 mois.'],
      ['Comptes professionnels', 'Données : entreprise, numéro BCE, contact, e-mail, téléphone, zones, messages et devis déposés, historique des contacts, des commissions et des paiements. Finalité : exécuter le contrat et facturer. Base légale : contrat et obligations comptables (conservation 7 ans pour les pièces comptables).'],
      ['Prospection B2B', 'Nous écrivons à des adresses génériques d’entreprises (info@, contact@…) publiées sur leur site, pour présenter le service aux professionnels. Base légale : intérêt légitime. Chaque e-mail contient un lien de désinscription en un clic ; l’adresse est alors placée définitivement sur notre liste d’opposition.'],
      ['Destinataires', 'Les professionnels choisis pour ta demande reçoivent ton projet, ta province, ton prénom et l’initiale de ton nom, sans ton téléphone ni ton e-mail. Le professionnel dont tu acceptes le devis reçoit tes coordonnées, et tu reçois les siennes. Nos sous-traitants techniques (DigitalOcean, SendGrid, Stripe) sont liés par contrat. Aucune revente de données.'],
      ['Tes droits', `Accès, rectification, effacement, opposition, limitation et portabilité : écris à ${CONTACT_EMAIL}. Tu peux aussi introduire une plainte auprès de l’Autorité de protection des données (autoriteprotectiondonnees.be).`],
      ['Cookies', 'Ce site n’utilise aucun cookie publicitaire. Seuls la langue choisie et la session de l’espace pro sont gardées dans ton navigateur. Les visites des pages publiques sont comptées avec l’outil de Metricool (Metricool Software S.L., Espagne), sans cookie ; les pages privées (ta demande, l’espace pro) ne sont pas mesurées.'],
      ['Position', 'Le bouton « Remplir avec ma position » du formulaire de demande n’agit que sur ton clic et avec l’accord de ton navigateur : ta position est envoyée à OpenStreetMap (service Nominatim) pour trouver ton pays, ta province et ton code postal, puis oubliée. Elle n’est ni envoyée à YouSeed ni gardée.'],
    ],
  },
  terms: {
    path: '/conditions-pros',
    title: 'Conditions des professionnels',
    description: 'Prix par contact, commission sur les devis acceptés, solde, contacts non valables, engagements et résiliation : les conditions de YouSeed pour les professionnels.',
    sections: [
      ['Objet', 'YouSeed transmet au professionnel des demandes correspondant à ses secteurs et provinces, sans le téléphone ni l’e-mail du demandeur. Chaque demande est transmise à trois professionnels au maximum. Le professionnel échange avec le demandeur et lui remet son devis sur la plateforme.'],
      ['Prix du contact', 'Chaque contact reçu est débité du solde au prix de son secteur, affiché sur la page « Je suis un pro » (HTVA) : il ouvre la conversation avec le demandeur. Les deux premiers contacts sont offerts. Aucun abonnement, aucune durée d’engagement.'],
      // Lawyer's review needed (see the note at the top of this file).
      [
        'Commission',
        `Lorsqu’un demandeur accepte sur la plateforme le devis d’un professionnel, celui-ci doit à YouSeed une commission de ${commissionLabel('fr')} du montant hors TVA du devis accepté. La commission est due à l’acceptation et payable sous ${COMMISSION_DUE_DAYS} jours, par carte ou Bancontact via Stripe ; une facture est émise. Tant qu’une commission échue reste impayée, le professionnel ne reçoit plus de nouvelles demandes. Si le chantier n’a pas lieu, le professionnel le signale à YouSeed, qui annule la commission après vérification. Le professionnel peut choisir dans son espace un taux plus élevé (7 %, 10 % ou 15 %) : il s’applique aux demandes reçues à partir de ce choix. Au taux de 15 % (formule « au succès »), aucun contact n’est débité ; le professionnel qui laisse deux demandes sans devis pendant deux jours n’en reçoit pas de nouvelle tant qu’il n’a pas répondu. Visite sur place : un professionnel peut demander à voir les lieux avant de donner son prix ; si le demandeur accepte, 10 € HTVA sont débités du solde du professionnel, les coordonnées sont échangées entre eux deux, et ce montant est déduit de la commission si son devis est ensuite accepté sur la plateforme. Classement : les demandes sont proposées aux professionnels de la zone et du métier à tour de rôle (celui qui attend depuis le plus longtemps d’abord) ; un professionnel qui a choisi un taux de commission plus élevé est prévenu et servi avant les autres. Aucun autre paiement n’influence cet ordre.`,
      ],
      // Lawyer's review needed (see the note at the top of this file).
      [
        'Coordonnées et non-contournement',
        'Les coordonnées du demandeur et du professionnel ne sont échangées qu’à l’acceptation d’un devis sur la plateforme. Avant cela, le professionnel s’interdit de demander ou de communiquer un numéro de téléphone, une adresse e-mail ou tout autre moyen de contact direct ; les messages sont filtrés automatiquement. Tout contrat conclu avec un demandeur présenté par YouSeed, dans les 12 mois de la mise en relation, donne lieu à la commission, que le devis ait été accepté sur la plateforme ou non.',
      ],
      ['Contrat de travaux', 'Le contrat relatif aux travaux est conclu directement entre le demandeur et le professionnel, après l’acceptation du devis. YouSeed n’y est pas partie et n’exécute pas les travaux.'],
      ['Solde', 'Le solde se recharge par carte ou Bancontact via Stripe ; une facture est émise pour chaque recharge. Le solde n’est pas remboursable en espèces mais reste valable sans limite de durée tant que le compte est actif.'],
      ['Contacts non valables', 'Un contact qui ne correspond pas à un vrai projet, dont le demandeur ne répond pas, hors du métier déclaré ou en double peut être signalé dans l’espace pro sous 7 jours. Il est recrédité automatiquement dans la limite de 20 % des contacts du mois (2 au minimum) ; au-delà, après vérification.'],
      ['Engagements du professionnel', 'Répondre au demandeur rapidement et poliment sur la plateforme, n’utiliser ses coordonnées, une fois reçues, que pour le chantier concerné, être en règle (BCE, assurances, agréments requis par le métier). YouSeed peut suspendre un compte en cas de plaintes répétées.'],
      ['Pause et résiliation', 'Le professionnel peut suspendre la réception des demandes à tout moment depuis son espace pro, ou fermer son compte par e-mail.'],
      ['Droit applicable', 'Droit belge. Tribunaux de l’arrondissement judiciaire de Bruxelles.'],
    ],
  },
} as const

/** The three legal texts, as tabs at the top of each one. */
const TABS = [
  ['legal', 'Mentions légales'],
  ['privacy', 'Confidentialité'],
  ['terms', 'Conditions des pros'],
] as const

/** A section id from its title: « Prix du contact » → prix-du-contact. */
function anchor(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

/** Long sections read in paragraphs: a new one starts at each « Label : » the text already carries. */
function paragraphs(body: string): string[] {
  return body.split(/\s(?=(?:Visite sur place|Classement) :)/)
}

export function LegalPage({ page }: { page: keyof typeof PAGES }) {
  const { locale } = useI18n()
  const content = PAGES[page]

  useSeo({ title: `${content.title} — YouSeed`, description: content.description, path: content.path, translated: false })

  return (
    <div className={styles.paper}>
      <div className={`wrap ${styles.page}`}>
        <nav className={styles.tabs} aria-label="Textes légaux">
          {TABS.map(([key, label]) => (
            <Link key={key} to={PAGES[key].path} aria-current={key === page ? 'page' : undefined}>
              {label}
            </Link>
          ))}
        </nav>
        <h1 className={styles.title}>{content.title}</h1>
        {locale !== 'fr' && <p className="notice notice-ok">{locale === 'nl' ? 'Deze tekst bestaat enkel in het Frans.' : 'This text is available in French only.'}</p>}
        <div className={styles.layout}>
          <nav className={styles.toc} aria-label="Sommaire">
            <p className={styles.tocTitle}>Sommaire</p>
            <ol>
              {content.sections.map(([title], i) => (
                <li key={title}>
                  <a href={`#${anchor(title)}`}>
                    <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
                    {title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <article className={styles.sheet}>
            {content.sections.map(([title, body], i) => (
              <section key={title} id={anchor(title)} className={styles.section}>
                <h2>
                  <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
                  {title}
                </h2>
                {paragraphs(body).map((text) => (
                  <p key={text.slice(0, 24)}>{text}</p>
                ))}
              </section>
            ))}
          </article>
        </div>
      </div>
    </div>
  )
}
