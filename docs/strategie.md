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
| ↳ Sapin de Noël (service `sapin` du jardin) | 60 – 300 € | 5 € | Marché saisonnier : livraison, installation, plantation, reprise. Demande toujours gratuite pour le client (`FREE_REQUEST_SERVICES`), bandeau sur l’accueil du 15 novembre au 31 décembre (`SeasonBanner`). Les pros jardin le reçoivent déjà. |
| ↳ Illuminations de Noël (service `illuminations` de l’électricité) | 200 – 1 500 € | 10 € | Pose et dépose de guirlandes sur une maison ou une vitrine. Demande gratuite pour le client, lien dans le bandeau de Noël ; le bandeau mène aussi au drink de fin d’année (traiteur, `evenement`). |
| Traiteur & petits-déjeuners d’entreprise | 8 – 15 € / personne | 10 € | L’exemple de départ de Youssef (cookies du lundi) : petit montant, mais récurrent |

Les fourchettes de prix viennent de comparateurs et de guides commerciaux belges (TrustUp, Bobex, Test-Achats pour
l’isolation) : ce sont des ordres de grandeur, à revérifier avant la mise en ligne. Le prix du contact est une
valeur de départ : pas de grille publique des concurrents trouvée.

### Le 10e marché : développement web (décembre 2026)

| Secteur | Ticket client | Prix du contact | Pourquoi |
|---|---|---|---|
| Sites web & applications | 1 500 – 12 000 € (site vitrine à boutique en ligne) | 25 € | Le métier de Youssef : il est le premier pro inscrit et connaît d’autres développeurs. Fourchette et prix du contact posés par défaut, à revoir avec les premiers devis |

### L’univers « Le quotidien » (décembre 2026)

Le site est rangé en trois univers : **Maison & énergie** (PAC, bornes, toiture, solaire, châssis, isolation),
**Le quotidien** (jardin, serrurier, plombier, électricien, chauffagiste, déménagement) et **Entreprises**
(nettoyage, traiteur, sites web). Le champ `universe` est dans les deux catalogues.

| Secteur | Ticket client | Prix du contact | Pourquoi |
|---|---|---|---|
| Serrurerie & ouverture de porte | 90 – 600 € | 15 € | Urgence fréquente, prix opaques ; la demande reste 2 h dans la liste (`quick`) |
| Plomberie & débouchage | 100 – 2 500 € | 15 € | Idem ; des salles de bain pour les gros tickets |
| Électricité & dépannage | 150 – 8 000 € | 15 € | Contrôle obligatoire avant la vente d’un logement en Belgique : un besoin récurrent |
| Chauffagiste (panne & entretien de chaudière) | 120 – 6 000 € | 15 € | Pic chaque hiver ; l’entretien périodique ramène les clients |
| Déménagement | 400 – 3 000 € | 20 € | Comparaison naturelle ; prescripteurs : agences immobilières et de location |

Fourchettes et prix posés par défaut, à revoir avec les premiers devis. Les métiers `quick` restent 2 h dans la liste
des pros au lieu de 24 (`matching.listHours`).

**Travail à distance** (`remote: true` dans les deux catalogues) : la province du client ne filtre pas. La demande
va d’abord aux pros du **pays** du client ; s’il n’y en a aucun et que personne n’a encore reçu la demande, elle va
aux pros inscrits **ailleurs en Europe**. Toujours trois pros au plus. Les autres marchés restent locaux : un
couvreur de Gand ne reçoit pas un toit à Liège.

**Contrats récurrents (nettoyage, jardin, traiteur)** : le devis déposé sur YouSeed porte sur **le montant d’une
année de contrat** ; la commission de 5 % est due une fois, sur ce montant. Choix par défaut, à confirmer par
Youssef. Ce que la plateforme ne fait pas encore : générer le contrat lui-même, ni suivre les renouvellements.

**Ordre de marche** : YouSeed est l’intermédiaire, il fait la recherche et le premier contact des deux côtés.
D’abord les pros d’une zone (agent de prospection), puis les clients de cette zone dès que 5 pros du métier y ont
reçu notre e-mail ou qu’un pro y est actif (`clientsOpen`, vérifié par l’API). La demande du client devient la
raison pour laquelle ces pros s’inscrivent ; le client, lui, est prévenu qu’on lui répond sous 48 heures.
Trois sortes de clients sont invités : les syndics, les organisations qui ont un besoin visible, et les
**prescripteurs** (certificateurs PEB, agences immobilières, architectes, fiduciaires), qui transmettent notre lien
à leurs propres clients — c’est la seule voie par laquelle un particulier nous arrive sans être démarché. Un pro ne
reçoit que les demandes des secteurs et provinces qu’il a cochés à l’inscription.

**Quand aucun pro ne couvre encore la zone** (confiance avant le volume) : le client lit dès la confirmation qu’on
lui répondra franchement sous 48 heures ; après deux jours sans pro, il reçoit **un** e-mail qui le dit, avec la date
jusqu’à laquelle sa demande reste ouverte (`nurture.js`, `requesterNoPro`, jamais de second). De l’autre côté, le
premier e-mail aux entreprises de cette cellule dit qu’un client attend un devis — seulement quand c’est vrai
(`prospects.js`, demande en attente dans la cellule), et seulement dans un pays où la prospection est ouverte.
Côté client, un pro dont le numéro d’entreprise est confirmé (VIES ou vérification à la main) porte la mention
« Numéro d’entreprise vérifié ».

**Feuille de route** (à ouvrir ensuite) : comptabilité, support informatique, traduction, flocage & textile, événementiel/DJ, sécurité (alarmes, caméras), déménagement d’entreprise.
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

**État au 4 décembre 2026 — décision de Youssef : toute l’Union européenne, plus le Royaume-Uni, la Suisse, la Norvège,
l’Islande, les États-Unis, le Canada et l’Australie (34 pays).** Hors UE, le numéro d’entreprise (EIN, ABN, UID,
Companies House…) n’est vérifié que sur son format : VIES ne les connaît pas, le pro est marqué « hors UE » dans l’admin.
Les prix restent en euros. Les 27 pays de l’UE sont dans le catalogue :
on peut y faire une demande et s’y inscrire comme pro (numéro de TVA au format du pays **et connu de VIES**, code
postal du pays, régions de premier niveau sous leur nom local ; un pro travaille dans un seul pays). Le site reste en
français, néerlandais et anglais, l’anglais par défaut ailleurs ; la page pro et son formulaire existent en plus dans
les huit langues de la prospection (voir plus bas). Ce qui n’est **pas** ouvert hors de Belgique :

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
  | Luxembourg | ouverte, sociétés seulement (S.à r.l., S.A., SAS…) | L’interdiction sans consentement ne protège que les abonnés personnes physiques | Loi du 30 mai 2005 (vie privée et communications électroniques), art. 11(5) — texte CNPD |
  | Lettonie | ouverte, sociétés seulement (SIA, AS) | Le consentement préalable ne vise que les personnes physiques | Loi sur les services de la société de l’information (ISSL), art. 9(6) — likumi.lv |
  | Lituanie | ouverte, sociétés seulement (UAB, AB, MB) | Depuis le 22 avril 2026, pas de consentement préalable pour une personne morale ; désinscription obligatoire | VDAI, questions-réponses du 19 mai 2026 |
  | Hongrie | ouverte, sociétés seulement (Kft., Zrt., Bt.…) | Le consentement préalable vise le destinataire « personne physique » | Loi XLVIII de 2008 (Grt.), 6. § (1) — njt.jog.gov.hu |
  | Slovénie | ouverte, sociétés seulement (d.o.o., d.d.…) | Les paragraphes sur le consentement s’appliquent aux abonnés personnes physiques | ZEKom-2, art. 226 |
  | Croatie | ouverte, sociétés seulement (d.o.o., j.d.o.o., d.d.…) | Les paragraphes 1 et 2 (consentement) ne s’appliquent pas aux communications vers les personnes morales | Zakon o elektroničkim komunikacijama (NN 76/22, 14/24, 45/26), art. 50(4) — relu dans le texte consolidé |
  | Slovaquie | ouverte, sociétés et indépendants | Pas de consentement pour les coordonnées **publiées** d’une personne morale ou d’un entrepreneur individuel | Zákon 452/2021 Z. z., § 116 ods. 15 — slov-lex.sk, version en vigueur du 18 août 2026 |
  | Estonie | **ouverte** (sociétés seulement, e-mails en anglais) | Loi sur les communications électroniques, § 103¹(2) : écrire à une personne morale est permis si chaque message offre un refus gratuit et simple ; § 103¹(1) : consentement préalable pour une personne physique (FIE exclu) | riigiteataja.ee (texte officiel, version anglaise), multilaw.com |
  | Royaume-Uni | ouverte, sociétés seulement (Ltd, LLP, plc, CIC) | La règle e-mail de PECR (reg. 22) ne s’applique pas aux « corporate subscribers » ; sole traders et partnerships exigent un consentement | ICO, « Business-to-business marketing » et guide PECR (mis à jour le 28 avril 2026) |
  | Norvège | ouverte, sociétés seulement (AS, ASA) | Le consentement préalable de la loi sur le marketing ne protège que les personnes physiques | Markedsføringsloven § 15 ; guide du Forbrukertilsynet |
  | États-Unis | ouverte | Pas de consentement préalable, pas d’exception B2B : désinscription traitée en 10 jours ouvrables, expéditeur exact, **adresse postale dans chaque e-mail** (ajoutée par `mail.js`, `postalAddress`) | FTC, « CAN-SPAM Act: A Compliance Guide for Business » |
  | Suisse | fermée | Consentement préalable pour la publicité de masse, entreprises comprises | UWG art. 3 al. 1 let. o |
  | Islande | fermée | Texte (loi 70/2022 sur les communications électroniques) pas relu | — |
  | Canada | fermée | CASL : consentement ; l’adresse publiée ne suffit que si le message touche la fonction du destinataire, et jamais tirée d’un annuaire tiers | CRTC, guide sur le consentement implicite ; CAF 2020 (CompuFinder) |
  | Australie | fermée | Spam Act : consentement ; l’adresse publiée ne suffit pas en soi ; listes collectées automatiquement interdites | ACMA ; Spam Act 2003, annexe 2 |
  | Portugal, Bulgarie | fermée | Opposition possible, mais il faut d’abord consulter le registre national des sociétés qui refusent : pas automatisé | Lei 41/2004 art. 13-A ; loi bulgare sur le commerce électronique art. 6 (source secondaire) |
  | Allemagne, Autriche, Pays-Bas, Italie, Espagne, Danemark, Pologne, Tchéquie, Grèce, Roumanie, Chypre, Malte | fermée | Consentement préalable exigé, entreprises comprises | UWG § 7, TKG § 174, Telecommunicatiewet 11.7, Codice privacy 130, LSSI 21, Markedsføringsloven § 10, PKE 398… (sources secondaires) |

  Règle de Youssef (2 décembre 2026) : un pays est ouvert dès qu’un texte officiel montre que la loi n’interdit pas
  d’écrire à une société ; il reste fermé quand la loi l’interdit (amendes à la clé) ou quand le texte n’a pas pu
  être relu. Dans les pays « sociétés seulement », l’API refuse un prospect dont le nom ne montre pas la forme
  juridique (`rejected:legal_form_missing`).

  **Dans un pays fermé, on ne demande pas non plus le consentement par e-mail** : un message dont le seul but est
  d’obtenir l’accord pour de la publicité est lui-même traité comme de la prospection (au Royaume-Uni, l’ICO a
  sanctionné Honda et Flybe pour cela en mars 2017, sous la même directive européenne). Le consentement s’obtient
  autrement : formulaire du site, publicité en ligne ou réseaux sociaux qui amènent le pro à s’inscrire lui-même,
  téléphone là où le pays l’autorise pour les entreprises, courrier postal, salons, partenaires locaux.

  **Langue du premier e-mail** (`OUTREACH_LANG` dans `catalog.js`, textes dans `mail.js`) : la langue du pays quand
  on l’a — français (France, Luxembourg), anglais (Irlande), suédois, finnois, letton, lituanien, hongrois,
  slovène, croate, slovaque — sinon l’anglais. Ces huit traductions sont de Claude et n’ont pas été relues par
  un locuteur natif ; le métier et la région y sont posés entre parenthèses pour éviter les fautes de déclinaison.
  Les liens de l’e-mail ouvrent la **page pro, son formulaire d’inscription et la page de désinscription dans la
  même langue** (`?lang=hu` ; textes dans `src/i18n/extra/`, un fichier par langue, chargé à la demande, même liste
  que `OUTREACH_LANG`). Le reste — menu, espace pro, e-mails après l’inscription — reste en anglais, et le formulaire
  le dit. TypeScript refuse une langue à moitié traduite.

- **Pays fermés à la prospection : que les pros nous trouvent (en place).** Là où la loi interdit d’écrire en premier,
  chaque pays a sa page pro (`/pros/de`) et chaque métier la sienne dans chaque pays (`/pros/de/toiture`) : 270 pages,
  toutes dans le sitemap et reliées entre elles en bas de la page pro. Elles s’affichent dans la langue du pays quand
  on l’a : en plus des huit langues de la prospection, l’**allemand** (Allemagne, Autriche), l’**espagnol**,
  l’**italien** et le **polonais** ; l’anglais ailleurs (Tchéquie, Grèce, Roumanie, Danemark, Portugal, Bulgarie,
  Estonie). Traductions de Claude, non relues par un natif. Le site est une application rendue dans le navigateur :
  Google sait la lire, mais l’indexation prend des semaines et dépend aussi de liens venus d’autres sites.

- **Numéro de TVA vérifié dans VIES (en place).** À l’inscription et à la confirmation d’un compte préparé, l’API
  interroge VIES, le registre européen des numéros de TVA (`vies.js`, sans clé). Trois réponses :
  connu → inscrit, avec le nom sous lequel le numéro est enregistré (`vatCheck`) ; inconnu → **refusé hors de
  Belgique** (`vat_not_found`), accepté et marqué « hors VIES » en Belgique (le numéro d’entreprise a déjà passé son
  contrôle, et tout le monde n’est pas dans VIES) ; pas de réponse → accepté, et la question est reposée chaque jour
  ouvrable par la tâche de relances (`recheckVat`). Un numéro étranger qui se révèle inconnu ne reçoit plus de
  demandes et Youssef reçoit un e-mail ; il peut le valider à la main dans l’admin (onglet Pros, « TVA vérifiée »).
  Limite connue : en Espagne, en Italie ou en Pologne, une entreprise réelle peut ne pas être inscrite aux échanges
  intracommunautaires, donc absente de VIES ; elle doit s’y inscrire ou nous écrire.
- **Prix par pays (en place).** Le prix du contact vaut un pourcentage du prix belge du secteur, arrondi à l’euro
  (`COUNTRY_PRICE_PCT` dans `catalog.js` et `sectors.ts`), en cinq paliers calés sur les niveaux de prix Eurostat 2025 :
  120 % (DK, IE, LU), 100 % (BE, SE, FI, NL, AT, DE, FR), 85 % (IT, EE, ES, CY, MT, SI, CZ, GR, PT),
  70 % (LV, LT, SK, HR, HU), 60 % (PL, RO, BG). La commission reste 5 % partout. `LEAD_PRICE_BY_COUNTRY` corrige un
  secteur dans un pays quand le palier ne convient pas. Grille de départ, à ajuster avec les premiers pros.
- **TVA sur les ventes à des pros d’un autre pays — à décider avec le comptable.** Ce que fait le code : les deux
  paiements (recharge, commission) passent par Stripe Checkout avec des prix hors TVA, la saisie du numéro de TVA du
  client, et `automatic_tax` seulement si `STRIPE_AUTOMATIC_TAX=true`. Avec Stripe Tax activé et une immatriculation
  belge déclarée dans Stripe, Stripe ajoute la TVA belge aux pros belges et applique l’**autoliquidation** (0 %,
  mention sur la facture) à un pro d’un autre pays de l’UE qui saisit son numéro de TVA européen. Sans Stripe Tax,
  aucune TVA n’est calculée pour personne. Questions pour le comptable : le régime de TVA de la société (franchise ou
  non), l’activation de Stripe Tax, le relevé intracommunautaire des ventes autoliquidées. Rien n’a été changé dans
  le code des paiements.
- **Le reste des points 3 et 4** : pages secteur qui citent des règles belges, pages légales.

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
5. **Adresses** : ajouter à `GENERIC_WORDS` (`prospects.js`) les mots du pays pour « bureau », « vente », « contact »… —
   un service, jamais une personne.
6. **Envoi** : le plafond quotidien est commun à tous les pays (d’abord plomberie, chauffage, électricité et déménagement en Belgique, Bruxelles en tête, puis un e-mail par pays à tour de rôle) (`prospects.dailyCap` : 85 % du forfait SendGrid du mois,
   étalés sur les jours restants, week-end compris ; choix de Youssef, décembre 2026).

## Le juridique, en court

- **Prospection B2B** : uniquement adresses génériques d’entreprise, identité de l’expéditeur, désinscription en un
  clic, liste d’opposition permanente — appliqué dans le code (`prospects.js`). Pas de prospection de particuliers.
- **Demandeurs** : consentement explicite à la transmission à 3 pros maximum (case du formulaire). Un quatrième ou un cinquième pro ne reçoit la demande que si le client le demande lui-même, après avoir refusé un devis (« Demander un autre pro à la place », 2 fois au plus par demande) : la conversation avec le pro refusé se ferme, il n’y en a jamais plus de trois ouvertes. On ne les relance pas.
- **Affirmations publiques** : les pages secteur et `/entreprises` citent la TVA à 6 % sur les pompes à chaleur, la
  déductibilité des voitures de société zéro émission, la pénurie de couvreurs, l’obligation de rénovation en
  Flandre (label E ou F), et des fourchettes de prix pour chaque marché. À revérifier à la source avant la
  mise en ligne, puis à chaque changement de loi.
- **Marchés publics** : on informe les pros ; l’acheteur garde sa procédure, on ne lui écrit pas.
- À faire avant le lancement : société / numéro BCE, compléter `COMPANY_LEGAL` et les `[crochets]` des pages
  légales, faire relire CGV et politique de confidentialité par un juriste.
