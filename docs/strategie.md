# Stratégie YouSeed

## Le modèle

YouSeed est un **apporteur d’affaires automatisé**. Deux machines tournent en continu :

1. **Demande** : des particuliers, entreprises et communes décrivent un besoin sur youseed.eu (SEO des pages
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

## Les marchés

### Les 3 premiers (gros tickets)

| Secteur | Ticket client | Prix du contact | Pourquoi maintenant |
|---|---|---|---|
| Pompe à chaleur & rénovation énergétique | 8 000 – 18 000 € (PAC air-eau) | 35 € | TVA à 6 % sur les PAC pour toutes les habitations privées depuis le 1/1/2026 (jusqu’en 2030), pénurie d’installateurs qualifiés |
| Bornes de recharge | 1 500 – 40 000 € | 25 € | Depuis 2026, seules les voitures de société zéro émission sont entièrement déductibles : chaque entreprise et chaque employé ont besoin de bornes |
| Toiture & isolation du toit | 15 000 – 35 000 € (rénovation complète) | 40 € | Couvreur : 3e métier le plus en pénurie en Wallonie (liste Forem 2026) ; la construction est le secteur le plus touché, avec 38 métiers en pénurie |

Concurrence : Bobex, TrustUp, Solvari, etc. sont déjà présents sur la PAC et les bornes, avec la même promesse
de 3 devis, et ils couvrent aussi la toiture. Notre différence : prospection automatique de l’offre là où elle
manque, rapidité, marchés publics inclus.

### Les 6 marchés ajoutés (décembre 2026)

| Secteur | Ticket client | Prix du contact | Pourquoi |
|---|---|---|---|
| Panneaux solaires & batteries | 5 000 – 15 000 € | 30 € | Gros volume de demandes de devis, prix très variables d’un installateur à l’autre ; sorti du secteur « pompe à chaleur » pour que la demande aille aux bons pros |
| Châssis, portes & fenêtres | 5 000 – 12 000 € | 30 € | Un des postes les plus chers d’une rénovation ; TVA à 6 % pour les logements de plus de 10 ans |
| Isolation & façade | 8 000 – 30 000 € | 35 € | Obligations de rénovation énergétique (Flandre : label D dans les 5 ans après l’achat d’un bien E ou F) |
| Nettoyage de bureaux & d’immeubles | 25 – 40 € / heure, contrat à l’année | 15 € | Contrat récurrent ; clients = entreprises et syndics, déjà prospectés |
| Jardins & espaces verts | 600 – 4 000 € / an | 15 € | Contrats annuels pour copropriétés et entreprises, chantiers ponctuels pour particuliers |
| Traiteur & petits-déjeuners d’entreprise | 8 – 15 € / personne | 10 € | L’exemple de départ de Youssef (cookies du lundi) : petit montant, mais récurrent |

Les fourchettes de prix viennent de comparateurs et de guides commerciaux belges (TrustUp, Bobex, Test-Achats pour
l’isolation) : ce sont des ordres de grandeur, à revérifier avant la mise en ligne. Le prix du contact est une
valeur de départ : pas de grille publique des concurrents trouvée.

**Contrats récurrents (nettoyage, jardin, traiteur)** : le devis déposé sur YouSeed porte sur **le montant d’une
année de contrat** ; la commission de 5 % est due une fois, sur ce montant. Choix par défaut, à confirmer par
Youssef. Ce que la plateforme ne fait pas encore : générer le contrat lui-même, ni suivre les renouvellements.

**Ordre de marche** : d’abord un maximum de pros dans chaque marché (agent de prospection : une cellule par
marché chaque jour), ensuite les clients (l’agent clients n’écrit que là où des pros sont actifs). Un pro ne
reçoit que les demandes des secteurs et provinces qu’il a cochés à l’inscription.

**Feuille de route** (à ouvrir ensuite) : flocage & textile, événementiel/DJ, sécurité (alarmes, caméras), déménagement d’entreprise.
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
- Tout part de `youssef.seddiki@youseed.eu` (choix de Youssef) : e-mails du service, prospection, relances, réponses. SPF/DKIM/DMARC configurés, montée en charge progressive, taux de rebond sous 2 % (webhook SendGrid). Une plainte pour spam touche donc aussi les e-mails du service : plan B si elles montent, la prospection seule sur un sous-domaine dédié.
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

**État au 2 décembre 2026 — décision de Youssef : toute l’Union européenne.** Les 27 pays sont dans le catalogue :
on peut y faire une demande et s’y inscrire comme pro (numéro de TVA au format du pays, code postal du pays, régions
de premier niveau sous leur nom local ; un pro travaille dans un seul pays). Le site reste en français, néerlandais
et anglais, l’anglais par défaut ailleurs. Ce qui n’est **pas** ouvert hors de Belgique :

- **La prospection par e-mail** n’est ouverte que là où la règle du pays le permet (`PROSPECTING` dans `catalog.js` ;
  l’API refuse tout prospect d’un autre pays). Vérification du 2 décembre 2026, faite par Claude à partir de sources
  publiques — ce n’est pas un avis juridique, à faire relire par un juriste avant de monter en volume :

  | Pays | Prospection | Règle retenue | Source |
  |---|---|---|---|
  | Belgique | ouverte | Adresse impersonnelle d’une personne morale, désinscription | Code de droit économique XII.13, AR du 4 avril 2003 |
  | France | ouverte | Professionnels : pas de consentement préalable si le message concerne leur métier ; information et opposition | CNIL, « Communications par voie électronique aux prospects et clients » (CPCE L.34-5) |
  | Irlande | ouverte, sociétés seulement (Ltd, DAC, plc…) | Une entreprise peut être démarchée tant qu’elle ne s’y est pas opposée ; les personnes physiques exigent un consentement | S.I. 336/2011, règlement 13(4) ; DPC, affaire Viking Direct |
  | Suède | ouverte, sociétés seulement (AB, HB, KB) | Le consentement préalable ne vise que les personnes physiques (donc aussi les entreprises individuelles) | Marknadsföringslagen (2008:486) §§ 19–20 |
  | Finlande | ouverte, sociétés seulement (Oy, Ky, Ay…) | Une personne morale peut être démarchée tant qu’elle ne l’a pas interdit | Loi 917/2014 sur les services de communications électroniques, §§ 200 et 202 |
  | Estonie, Lettonie, Lituanie, Luxembourg, Hongrie, Croatie, Slovénie, Slovaquie | fermée, à confirmer | Un guide indique un régime d’opposition pour les sociétés, mais aucun texte officiel n’a été relu | revexa.io, « Cold email rules by country » (source secondaire) |
  | Portugal, Bulgarie | fermée | Opposition possible, mais il faut d’abord consulter le registre national des sociétés qui refusent : pas automatisé | Lei 41/2004 art. 13-A ; loi bulgare sur le commerce électronique art. 6 (source secondaire) |
  | Allemagne, Autriche, Pays-Bas, Italie, Espagne, Danemark, Pologne, Tchéquie, Grèce, Roumanie, Chypre, Malte | fermée | Consentement préalable exigé, entreprises comprises | UWG § 7, TKG § 174, Telecommunicatiewet 11.7, Codice privacy 130, LSSI 21, Markedsføringsloven § 10, PKE 398… (sources secondaires) |

  Dans les pays « sociétés seulement », l’API refuse un prospect dont le nom ne montre pas la forme juridique
  (`rejected:legal_form_missing`). Les e-mails partent en français pour la France, en anglais pour l’Irlande, la
  Suède et la Finlande. Un pays ne passe de « fermée » à « ouverte » qu’avec un texte officiel à l’appui.
- **Prix par pays (en place).** Le prix du contact vaut un pourcentage du prix belge du secteur, arrondi à l’euro
  (`COUNTRY_PRICE_PCT` dans `catalog.js` et `sectors.ts`), en cinq paliers calés sur les niveaux de prix Eurostat 2025 :
  120 % (DK, IE, LU), 100 % (BE, SE, FI, NL, AT, DE, FR), 85 % (IT, EE, ES, CY, MT, SI, CZ, GR, PT),
  70 % (LV, LT, SK, HR, HU), 60 % (PL, RO, BG). La commission reste 5 % partout. `LEAD_PRICE_BY_COUNTRY` corrige un
  secteur dans un pays quand le palier ne convient pas. Grille de départ, à ajuster avec les premiers pros.
- **Le reste des points 3 et 4** : TVA sur les ventes à des pros d’un autre pays (à voir avec le comptable et
  Stripe Tax), pages secteur qui citent des règles belges, pages légales.

Chaque pays reste un lancement :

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
  déductibilité des voitures de société zéro émission, la pénurie de couvreurs, l’obligation de rénovation en
  Flandre (label E ou F), et des fourchettes de prix pour chaque marché. À revérifier à la source avant la
  mise en ligne, puis à chaque changement de loi.
- **Marchés publics** : on informe les pros ; l’acheteur garde sa procédure, on ne lui écrit pas.
- À faire avant le lancement : société / numéro BCE, compléter `COMPANY_LEGAL` et les `[crochets]` des pages
  légales, faire relire CGV et politique de confidentialité par un juriste.
