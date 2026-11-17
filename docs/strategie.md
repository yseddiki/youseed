# Stratégie YouSeed

## Le modèle

YouSeed est un **apporteur d’affaires automatisé**. Deux machines tournent en continu :

1. **Demande** : des particuliers, entreprises et communes décrivent un besoin sur youseed.be (SEO des pages
   secteur, publicité, bouche-à-oreille) ; l’agent de veille ajoute les marchés publics pertinents.
2. **Offre** : l’agent de prospection repère les entreprises là où il manque des pros (`/admin/insights`),
   l’API leur écrit (2 e-mails maximum), elles s’inscrivent seules.

Chaque demande part chez **3 pros au maximum**, choisis à tour de rôle. Le pro paie le contact, débité de son solde
prépayé (Stripe). Rien n’exige d’intervention humaine : activation par e-mail, paiement, mise en relation,
remboursement des faux contacts (dans un quota), relances.

## Pourquoi ces 3 secteurs d’abord

| Secteur | Ticket client | Prix du contact | Pourquoi maintenant |
|---|---|---|---|
| Pompe à chaleur & rénovation énergétique | 8 000 – 18 000 € (PAC air-eau) | 35 € | TVA à 6 % sur les PAC pour toutes les habitations privées depuis le 1/1/2026 (jusqu’en 2030), pénurie d’installateurs qualifiés |
| Bornes de recharge | 1 500 – 40 000 € | 25 € | Depuis 2026, seules les voitures de société zéro émission sont entièrement déductibles : chaque entreprise et chaque employé ont besoin de bornes |
| Toiture & isolation du toit | 15 000 – 35 000 € (rénovation complète) | 40 € | Couvreur : 3e métier le plus en pénurie en Wallonie (liste Forem 2026) ; la construction est le secteur le plus touché, avec 38 métiers en pénurie |

Concurrence : Bobex, TrustUp, Solvari, etc. sont déjà présents sur la PAC et les bornes, avec la même promesse
de 3 devis, et ils couvrent aussi la toiture. Notre différence : prospection automatique de l’offre là où elle
manque, rapidité, marchés publics inclus.

**Feuille de route** (petits tickets, à ouvrir ensuite) : flocage & textile, traiteur, événementiel/DJ.
**Exclu volontairement** : la cybersécurité (décision de Youssef) et l’immobilier.
Pour ouvrir un secteur : l’ajouter dans `src/data/sectors.ts` **et** `functions/packages/site/api/catalog.js`.

## Comment on trouve les clients

Les particuliers ne sont jamais démarchés : ils arrivent par Google (pages secteur, plus tard pages par commune),
les partenaires et le bouche-à-oreille. Les **clients professionnels** sont prospectés par une routine IA :

- **Syndics de copropriété** : la Belgique manque de syndics professionnels, ceux qui restent gèrent beaucoup
  d’immeubles et doivent produire plusieurs devis pour chaque assemblée générale. Un syndic = des chantiers
  récurrents (toiture, bornes).
- **Entreprises avec flotte ou bâtiment** : électrification obligée des voitures de société, donc des bornes.

## Règles d’envoi (tirées des références du secteur)

- Le taux de réponse moyen d’un e-mail de prospection B2B tourne autour de 3,4 % en 2026 : on vise la qualité
  (ciblage, signal concret) plutôt que le volume.
- Objets courts (moins de 40 caractères), un seul lien, aucun mot « gratuit »/« garanti » dans l’objet.
- Une relance seulement : une bonne part des réponses arrive après le premier e-mail.
- Prospection envoyée par `youssef.seddiki@youseed.be` (choix de Youssef), SPF/DKIM/DMARC configurés, montée en charge progressive, taux de rebond sous 2 % (webhook SendGrid). Plan B si les plaintes montent : sous-domaine dédié.

## Les chiffres à suivre (onglet Aperçu de /admin)

- Demandes / semaine et part servie à 3 pros (objectif > 80 %).
- Contacts vendus × prix moyen = chiffre d’affaires.
- Taux de signalement des contacts (< 10 %, sinon revoir la qualification du formulaire).
- Prospects contactés → inscrits (objectif 3–5 %).

## Le juridique, en court

- **Prospection B2B** : uniquement adresses génériques d’entreprise, identité de l’expéditeur, désinscription en un
  clic, liste d’opposition permanente — appliqué dans le code (`prospects.js`). Pas de prospection de particuliers.
- **Demandeurs** : consentement explicite à la transmission à 3 pros maximum (case du formulaire).
- **Marchés publics** : on informe les pros ; l’acheteur garde sa procédure, on ne lui écrit pas.
- À faire avant le lancement : société / numéro BCE, compléter `COMPANY_LEGAL` et les `[crochets]` des pages
  légales, faire relire CGV et politique de confidentialité par un juriste.
