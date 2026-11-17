import { useI18n } from '../i18n/useI18n'
import form from './FormPage.module.css'

/**
 * Legal texts — French version is authoritative. Placeholders in [brackets]
 * must be completed before launch (company number, address).
 */
const PAGES = {
  legal: {
    title: 'Mentions légales',
    sections: [
      ['Éditeur', 'YouSeed est un service édité par [Youssef Seddiki / société à créer], [adresse], numéro d’entreprise [BE0XXX.XXX.XXX], e-mail : contact@youseed.be.'],
      ['Hébergement', 'Site et API hébergés par DigitalOcean (région Amsterdam, UE). Base de données MongoDB gérée par DigitalOcean. E-mails envoyés par Twilio SendGrid. Paiements traités par Stripe.'],
      ['Rôle de YouSeed', 'YouSeed met en relation des demandeurs et des professionnels indépendants. YouSeed n’exécute pas les travaux et n’est pas partie aux contrats conclus entre eux.'],
    ],
  },
  privacy: {
    title: 'Politique de confidentialité',
    sections: [
      ['Responsable du traitement', 'YouSeed, [adresse], contact@youseed.be.'],
      ['Demandes de devis', 'Données : nom, organisation, e-mail, téléphone, description du projet, province, code postal. Finalité : transmettre la demande à trois professionnels au maximum. Base légale : ton consentement, donné dans le formulaire. Conservation : 24 mois après la demande.'],
      ['Comptes professionnels', 'Données : entreprise, numéro BCE, contact, e-mail, téléphone, zones, historique des contacts et paiements. Finalité : exécuter le contrat et facturer. Base légale : contrat et obligations comptables (conservation 7 ans pour les pièces comptables).'],
      ['Prospection B2B', 'Nous écrivons à des adresses génériques d’entreprises (info@, contact@…) publiées sur leur site, pour présenter le service aux professionnels. Base légale : intérêt légitime. Chaque e-mail contient un lien de désinscription en un clic ; l’adresse est alors placée définitivement sur notre liste d’opposition.'],
      ['Destinataires', 'Les professionnels choisis pour ta demande ; nos sous-traitants techniques (DigitalOcean, SendGrid, Stripe) liés par contrat. Aucune revente de données.'],
      ['Tes droits', 'Accès, rectification, effacement, opposition, limitation et portabilité : écris à contact@youseed.be. Tu peux aussi introduire une plainte auprès de l’Autorité de protection des données (autoriteprotectiondonnees.be).'],
      ['Cookies', 'Ce site n’utilise aucun cookie publicitaire ni de mesure d’audience tiers. Seuls la langue choisie et la session de l’espace pro sont gardées dans ton navigateur.'],
    ],
  },
  terms: {
    title: 'Conditions des professionnels',
    sections: [
      ['Objet', 'YouSeed transmet au professionnel des demandes correspondant à ses secteurs et provinces. Chaque demande est transmise à trois professionnels au maximum.'],
      ['Prix', 'Chaque contact reçu est débité du solde au prix de son secteur, affiché sur la page « Je suis un pro » (HTVA). Les deux premiers contacts sont offerts. Aucun abonnement, aucune durée d’engagement.'],
      ['Solde', 'Le solde se recharge par carte ou Bancontact via Stripe ; une facture est émise pour chaque recharge. Le solde n’est pas remboursable en espèces mais reste valable sans limite de durée tant que le compte est actif.'],
      ['Contacts non valables', 'Un contact aux coordonnées fausses, injoignable, hors du métier déclaré ou en double peut être signalé dans l’espace pro sous 7 jours. Il est recrédité automatiquement dans la limite de 20 % des contacts du mois (2 au minimum) ; au-delà, après vérification.'],
      ['Engagements du professionnel', 'Contacter le demandeur rapidement et poliment, ne pas utiliser ses coordonnées à d’autres fins, être en règle (BCE, assurances, agréments requis par le métier). YouSeed peut suspendre un compte en cas de plaintes répétées.'],
      ['Pause et résiliation', 'Le professionnel peut suspendre la réception des demandes à tout moment depuis son espace pro, ou fermer son compte par e-mail.'],
      ['Droit applicable', 'Droit belge. Tribunaux de l’arrondissement de [ville du siège].'],
    ],
  },
} as const

export function LegalPage({ page }: { page: keyof typeof PAGES }) {
  const { locale } = useI18n()
  const content = PAGES[page]
  return (
    <div className={`wrap ${form.page}`}>
      <article style={{ maxWidth: 720, display: 'flex', flexDirection: 'column', gap: 26 }}>
        <h1 style={{ fontSize: 'var(--step-4)', color: 'var(--indigo)' }}>{content.title}</h1>
        {locale !== 'fr' && <p className="notice notice-ok">{locale === 'nl' ? 'Deze tekst bestaat enkel in het Frans.' : 'This text is available in French only.'}</p>}
        {content.sections.map(([title, body]) => (
          <section key={title} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h2 style={{ fontSize: 'var(--step-1)' }}>{title}</h2>
            <p style={{ color: 'var(--ink-soft)' }}>{body}</p>
          </section>
        ))}
      </article>
    </div>
  )
}
