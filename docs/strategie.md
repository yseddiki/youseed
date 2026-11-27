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

## Deux revenus par demande

1. **Le contact** : le pro paie à la réception de la demande (prix par secteur, solde prépayé). Il achète le droit
   d’échanger avec le client et de lui envoyer un devis.
2. **La commission** : 5 % du montant HTVA du devis que le client accepte sur YouSeed (réglable : `COMMISSION_BP`).
   Sur un chantier de 15 000 €, cela fait 750 €, contre 25 à 40 € pour le contact.

Pour que la commission existe, YouSeed doit voir l’affaire se conclure. D’où la règle : **ni le pro ni le client
ne voient le téléphone ou l’e-mail de l’autre avant l’acceptation d’un devis sur la plateforme.** Les messages
passent par YouSeed, les coordonnées qu’on y tape sont masquées, et l’acceptation du devis déclenche à la fois
l’échange des coordonnées et la commission. C’est aussi un argument pour le client : pas d’appels, il compare
trois devis sur une page et choisit.

Limites à connaître :

- Une visite sur place est souvent nécessaire avant un devis de toiture ou de pompe à chaleur : les deux parties
  se rencontrent, et rien n’empêche techniquement un accord hors plateforme. La protection est alors
  contractuelle (clause de non-contournement des conditions des pros, à faire valider par un juriste).
- Un pro qui paie le contact sans pouvoir téléphoner accepte moins facilement : surveiller le taux d’inscription
  et le délai de première réponse. Si l’un des deux chute, baisser le prix du contact avant de toucher à la commission.
- Le taux de 5 % est une valeur de départ posée par défaut, pas une étude de marché.

## Pourquoi ces 3 secteurs d’abord

| Secteur | Ticket client | Prix du contact | Pourquoi maintenant |
|---|---|---|---|
| Pompe à chaleur & rénovation énergétique | 8 000 – 18 000 € (PAC air-eau) | 35 € | TVA à 6 % sur les PAC pour toutes les habitations privées depuis le 1/1/2026 (jusqu’en 2030), pénurie d’installateurs qualifiés |
| Bornes de recharge | 1 500 – 40 000 € | 25 € | Depuis 2026, seules les voitures de société zéro émission sont entièrement déductibles : chaque entreprise et chaque employé ont besoin de bornes |
| Toiture & isolation du toit | 15 000 – 35 000 € (rénovation complète) | 40 € | Couvreur : 3e métier le plus en pénurie en Wallonie (liste Forem 2026) ; la construction est le secteur le plus touché, avec 38 métiers en pénurie |

Concurrence : Bobex, TrustUp, Solvari, etc. sont déjà présents sur la PAC et les bornes, avec la même promesse
de 3 devis, et ils couvrent aussi la toiture. Notre différence : prospection automatique de l’offre là où elle
manque, rapidité, marchés publics inclus.

## Les services au bureau (ouverts en novembre 2026)

Trois marchés B2B à plus petit ticket mais **récurrents** : un client gagné commande chaque semaine, pendant des
années. La commission de 5 % porte sur le montant HTVA du devis accepté (un contrat annuel = un devis annuel).

| Secteur | Ticket client | Prix du contact | Pourquoi |
|---|---|---|---|
| Fruits frais au bureau (`fruits-au-bureau`) | 22 – 50 € HTVA par livraison de panier (3 à 10 kg), soit 1 000 – 5 000 €/an en hebdomadaire [1] | 15 € | Les formats, jours et prix au kilo varient d’un fournisseur à l’autre : la comparaison a de la valeur |
| Boulangerie & petits-déjeuners livrés (`boulangerie-du-matin`) | 10 – 20 € HTVA par personne pour un petit-déjeuner livré [2][3] ; jusqu’à 15 000 €/an pour un hôtel livré chaque jour | 12 € | Peu de boulangers livrent avant 8 h ; clients : entreprises, hôtels, B&B, salles de séminaire |
| Café en entreprise (`cafe-entreprise`) | 25 – 150 €/mois de location selon la machine [4], formules tout compris dès ~146 €/mois [5], soit 1 500 – 10 000 €/an | 25 € | Offres difficiles à comparer, contrats de plusieurs années ; les capsules coûtent plus cher par tasse et une machine à grains se justifie dès ~25 tasses/jour [4][6] |

Concurrence : Bobex vend déjà des demandes « fruits frais au bureau » et « machines à café professionnelles » ;
aucun acteur repéré ne couvre la livraison matinale de boulangerie aux entreprises.
Clients : les particuliers ne sont pas la cible ; la prospection des clients pros (`prospection-clients.md`) vise
les PME avec bureaux, les hôtels et les salles de séminaire. Pas d’affirmation fiscale sur les pages (avantage
social, déductibilité) tant qu’elle n’est pas vérifiée à une source belge officielle.

Sources (consultées le 27/11/2026) :
1. Bobex, guide « fruits frais au bureau » — https://www.bobex.be/fr-be/fruits-frais-au-bureau/
2. Le Pain Quotidien Belgique, menu catering — https://lepainquotidien.com/be/wp-content/uploads/sites/7/2025/04/BE_MENU_CATERING_SPRING_2025_FR.pdf
3. La Tricoterie Traiteur, petit-déjeuner dès 10 € HT/pers. — https://www.1001salles.com/pro/traiteur/66483-La-Tricoterie-Traiteur.aspx
4. Bobex, machine à café pour entreprise — https://www.bobex.be/nl-be/koffiemachine/
5. Nespresso Professional, abonnements entreprise — https://www.nespresso.com/pro/be/nl/subscription-online
6. Miko Coffee Service, brochure — https://www.food.be/sites/food/files/companies/00157000028lPBQAA2/01257000000VEN0AAO/MikoCoffeeServicebrochureNL

**Feuille de route** (petits tickets, à ouvrir ensuite) : flocage & textile, traiteur, événementiel/DJ.
**Exclu volontairement** : la cybersécurité (décision de Youssef) et l’immobilier.
Pour ouvrir un secteur ou un sous-marché : voir « Ouvrir un marché ou un sous-marché » plus bas.

## Ouvrir un marché ou un sous-marché

Les trois secteurs sont un point de départ : YouSeed vend des contacts sur des **marchés** (un métier, un prix du
contact, ses pros) découpés en **sous-marchés** (les services que le demandeur coche). Un sous-marché se traite
par les pros déjà inscrits du secteur ; s’il faut d’autres entreprises ou un autre prix, c’est un marché.

1. **Étudier** : l’agent Claude `market-scout` (`.claude/agents/`) rend une fiche sourcée — ticket, prix des
   concurrents, pénurie, déclencheur légal, mots-clés FR/NL des pros et des marchés publics.
2. **Décider** : ajouter la ligne au tableau « Pourquoi ces secteurs », avec ses sources datées.
3. **Construire** : `market-builder` applique la fiche en suivant le skill `youseed-market` (les deux catalogues,
   dictionnaire FR/NL/EN, page secteur, sitemap, prompts des agents).
4. **Vérifier** : `npm run check:catalog` (les deux catalogues disent la même chose, chaque secteur a sa page, son
   sitemap et ses mots-clés d’agent), `npm run build`, puis `guardrails-reviewer` avant le commit.

Le reste suit seul : `/admin/insights` montre les cellules vides du nouveau secteur, la prospection des pros
commence par elles. Limites actuelles : le matching se fait par secteur et province (un service ne filtre pas les
pros) et le prix du contact est fixé par secteur.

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
- Tout part de `youssef.seddiki@youseed.be` (choix de Youssef) : e-mails du service, prospection, relances, réponses. SPF/DKIM/DMARC configurés, montée en charge progressive, taux de rebond sous 2 % (webhook SendGrid). Une plainte pour spam touche donc aussi les e-mails du service : plan B si elles montent, la prospection seule sur un sous-domaine dédié.
- Un prospect qui n’a pas répondu ne reçoit rien d’autre que ses 2 e-mails : le CRM refuse de lui écrire, même à la main. Dès qu’il répond, la séquence s’arrête et la conversation devient normale.
- L’agent de réponses prépare les réponses ; par défaut Youssef les valide d’un clic. L’envoi automatique s’active dans `/admin` → Réglages, quand les brouillons sont bons depuis quelques semaines.

## Le CRM

`/admin` suit les deux entonnoirs, étape par étape :

- **Pros** : à contacter → contacté → sans réponse → a répondu → inscrit, à activer → pro actif → client payant.
- **Clients pros** (syndics, entreprises) : à contacter → contacté → sans réponse → a répondu → a fait une demande.

Les étapes se déduisent de ce qui s’est réellement passé (envoi, réponse, inscription, recharge, demande). Chaque
contact a sa fiche : coordonnées, historique de tous les e-mails, notes, tâches. Ce qui demande Youssef arrive en
tête du tableau de bord : tâches, e-mails à valider, prospects qui ont répondu, envois en échec.

## Les chiffres à suivre (tableau de bord de /admin)

- Demandes / semaine et part servie à 3 pros (objectif > 80 %).
- Contacts vendus × prix moyen = chiffre d’affaires.
- Taux de signalement des contacts (< 10 %, sinon revoir la qualification du formulaire).
- Prospects contactés → inscrits (objectif 3–5 %).
- Devis envoyés par demande, part des demandes avec un devis accepté, commissions à encaisser.
- Coordonnées masquées par conversation : un pro qui en accumule cherche à contourner.

## Ouvrir un pays

La Belgique d’abord. Le code est prêt à recevoir un deuxième pays, mais chaque pays est un lancement :

1. **Règles de prospection** : ce qui est permis en Belgique (personne morale, adresse générique, désinscription)
   ne l’est pas forcément ailleurs. Faire vérifier les règles locales avant d’y envoyer un seul e-mail, et adapter
   `prospects.js` si elles sont plus strictes.
2. **Catalogue** : ajouter le pays dans `COUNTRIES` (validation du numéro d’entreprise, code postal) et ses régions
   dans `REGIONS` (slugs préfixés, par exemple `fr-nord`), dans `catalog.js` **et** `src/data/sectors.ts`.
   Demandes, pros et prospects portent déjà un champ `country`, et le CRM sait filtrer dessus.
3. **Marché** : prix du contact, secteurs porteurs, concurrents et fiscalité (TVA, Stripe Tax) sont à refaire
   pays par pays ; les textes des pages secteur citent des règles belges.
4. **Langues et légal** : dictionnaire, modèles d’e-mails de `mail.js`, pages légales, identité de l’expéditeur.
5. **Envoi** : garder le plafond quotidien bas au démarrage, comme pour la Belgique.

## Le juridique, en court

- **Prospection B2B** : uniquement adresses génériques d’entreprise, identité de l’expéditeur, désinscription en un
  clic, liste d’opposition permanente — appliqué dans le code (`prospects.js`). Pas de prospection de particuliers.
- **Demandeurs** : consentement explicite à la transmission à 3 pros maximum (case du formulaire). On ne les relance pas.
- **Affirmations publiques** : les pages secteur et `/entreprises` citent la TVA à 6 % sur les pompes à chaleur, la
  déductibilité des voitures de société zéro émission et la pénurie de couvreurs. À revérifier à la source avant la
  mise en ligne, puis à chaque changement de loi.
- **Marchés publics** : on informe les pros ; l’acheteur garde sa procédure, on ne lui écrit pas.
- À faire avant le lancement : société / numéro BCE, compléter `COMPANY_LEGAL` et les `[crochets]` des pages
  légales, faire relire CGV et politique de confidentialité par un juriste.
