# YouSeed — Brand book

> **On sème ta demande, on fait pousser les bonnes connexions.**

## 1. Positionnement

| | |
|---|---|
| **Ce qu’on fait** | On reçoit une demande (un particulier, une entreprise, une commune, un club) et on la met en relation avec les meilleurs professionnels du secteur, près de chez lui. Gratuit pour le demandeur ; le pro paie le contact, puis une commission si le client accepte son devis. Téléphone et e-mail restent cachés des deux côtés jusqu’à cette acceptation. |
| **Pour qui** | Côté demande : quiconque a un besoin concret et pas le temps de chercher. Côté offre : les PME et indépendants belges qui veulent des clients sans faire de prospection. |
| **Promesse** | Une demande, trois pros sérieux, en moins de 24 h. |
| **Différence** | On ne liste pas des milliers d’annuaires : on choisit les marchés où la demande dépasse l’offre, et on y va à fond. |
| **Origine du nom** | *You* + *seed* — un clin d’œil à Youssef, le fondateur. *Seed* = la graine, semer : chaque demande est une graine qui devient un contrat. |

## 2. Personnalité

- **Direct** : on dit ce qui va se passer, avec des chiffres (« 3 pros », « 24 h »).
- **Chaleureux sans être mielleux** : tutoiement côté particuliers, vouvoiement côté pros et communes.
- **Optimiste et concret** : la métaphore végétale reste légère — une image par page, jamais un jeu de mots par phrase.

**On écrit** : « Décris ton besoin, on s’occupe du reste. » / « Recevez des demandes, pas des promesses. »
**On n’écrit pas** : « Révolutionnez votre business ! », « Solution innovante 360° », « Graine de succès 🌱🌱🌱 ».

## 3. Logo

Le symbole est un **Y qui germe** : deux feuilles (indigo à gauche, vert feuille à droite), une tige encre, une graine pollen à la base.
La feuille gauche, c’est le demandeur ; la feuille droite, le pro ; la tige, YouSeed qui les relie ; la graine, la demande.

- Fichiers : `public/logo-mark.svg` (symbole), `public/favicon.svg` (symbole sur tuile air), composant `src/brand/Logo.tsx` (symbole + mot).
- Mot-symbole : **youseed** en minuscules, Unbounded 700, couleur encre (ou blanc sur indigo). Jamais en deux couleurs.
- Zone de protection : la largeur d’une feuille autour du symbole. Taille minimale : 20 px de haut.
- Sur fond indigo : symbole en version claire (feuilles blanc et pollen, tige blanche), mot en blanc.
- Interdits : déformer, ajouter une ombre, mettre le logo sur une photo chargée, changer l’ordre des couleurs des feuilles.

## 4. Couleurs — palette « sachet de graines »

> **Remplacée le 9 décembre 2026** (accord de Youssef) par le monde « plan d'architecte » : voir `DESIGN.md`
> (couleurs et typographie). Le nom, le logo, le ton et les règles de com ci-dessous restent.

| Nom | Hex | Rôle |
|---|---|---|
| Encre | `#170F3B` | Texte, tige, contours |
| Indigo | `#4B2EE3` | Couleur principale, grands aplats, liens |
| Indigo profond | `#2A1A8F` | Bandeaux pros, survol |
| Pollen | `#FFCB3D` | **La graine** : boutons d’action principale (« Semer ma demande »), mises en relation |
| Feuille | `#17A86B` | Succès, statut actif, côté pro du logo |
| Éclosion | `#FF7AA8` | Touches rares : nouveau secteur, badge |
| Air | `#F4F2FF` | Fond de page |
| Papier | `#FFFFFF` | Cartes, formulaires |

Règles : le pollen est réservé à l’action principale d’un écran (un seul bouton pollen visible à la fois). Texte encre sur pollen (contraste 11:1), blanc sur indigo (7,6:1). Jamais de texte blanc sur pollen ni sur feuille en petite taille.

Chaque secteur a une couleur de « sachet » tirée de la palette (voir `src/data/sectors.ts`).

## 5. Typographie

> **Remplacée le 9 décembre 2026** : Archivo seule (élargie pour les titres), voir `DESIGN.md`.

| Rôle | Police | Graisse |
|---|---|---|
| Titres, chiffres, logo | **Unbounded** (Google Fonts) — ronde comme une graine, large | 600–800 |
| Texte courant, interface | **Hanken Grotesk** (Google Fonts) | 400 / 500 / 700 |

Échelle (ratio 1,25, base 17 px) : 13,6 / 17 / 21 / 26,5 / 33 / 41,6 / 46–74 px. Lignes de 60–75 caractères. Titres en casse de phrase — jamais tout en capitales, jamais un mot isolé coloré dans un titre.

## 6. Formes et composants

- **Graine** (rayon complet) : boutons et puces de secteur.
- **Sachet** (22 px) : grandes surfaces, tuiles secteur, bandeaux.
- **Champ** (14 px) : champs de formulaire.
- Pas d’ombres grises génériques : la profondeur vient des aplats de couleur et d’une ombre douce teintée d’encre (`--shadow-rest`, `--shadow-lift`). Le décalage net et les rayures ont été retirés le 9 décembre 2026 (relecture Impeccable : ils faisaient « interface générée »).
- Cartes ordinaires (étapes, avis, publics, comparatif) : papier et filet fin (`--card-border`) ; le trait encre épais reste aux boutons, aux puces, aux formulaires et aux sachets, pour que l’action se voie d’abord. Détail : `DESIGN.md`.

## 7. Illustration et motion

- Un seul motif : **la graine qui germe** — une graine pollen dans la terre (la demande), une tige encre, trois pousses dont chaque feuille porte l’étiquette d’un pro (indigo, éclosion, feuille). C’est le logo raconté. Utilisé dans le hero, les trois vignettes « Comment ça pousse », les e-mails (en version statique) et les visuels réseaux.
- **Le plan, dans l’admin** (`src/pages/admin/growth.tsx`, une seule série de dessins pour la carte, les légendes et les tableaux) :
  le client est la plante — **graine** (on lui a écrit, pas de réponse), **pousse** (il a répondu : un lead), **plante** (sa demande est déposée, elle attend un devis), **fleur** (le devis d’un pro lui est arrivé). Le pro est celui qui nourrit la plante — silhouette en pointillés (contacté), silhouette pleine claire (en discussion), **nourrisseur** au chapeau de paille (pro actif). Sur la carte, seuls ceux qui attendent une réponse de notre part (pousses, pros en discussion) respirent ; rien si `prefers-reduced-motion`.
- Une seule animation au chargement : la graine tombe, la tige monte, les feuilles s’ouvrent, une fois. Désactivée si `prefers-reduced-motion`.
- Photos : de vrais artisans au travail, lumière naturelle, jamais de banque d’images « poignée de main ».

## 8. Voix par public

| Public | Ton | Exemple |
|---|---|---|
| Particulier | Tutoiement, simple | « Dis-nous ce dont tu as besoin. On te trouve trois pros près de chez toi. » |
| Pro | Vouvoiement, chiffré | « À partir de 25 € le contact, et 5 % seulement si le client accepte votre devis. Sans abonnement. » |
| Commune / asso | Vouvoiement, rassurant | « Nous repérons les prestataires ; vous gardez la main sur votre procédure. » |

## 9. E-mails

Expéditeur « YouSeed », objet court et concret (« Nouvelle demande : pompe à chaleur air-eau — Namur »). Pied : identité légale + lien de désinscription sur tout e-mail de prospection.

Gabarit unique (`compose` dans `functions/packages/site/api/mail.js`, monde « plan d'architecte » depuis le 11 décembre 2026) : logo en PNG sur papier à dessin, carte blanche à filet fin, une image en haut (`hero`), titre Archivo 800 vert feuille, légende de plan pour les détails (`rows`), étapes numérotées (`steps`), un seul bouton surligneur, petite ligne sous un filet. Images : les dessins de `public/email/*.png` (refaits par `node scripts/email-images.mjs`, sans IA payante, sans texte dans l'image) et la photo du métier (`/photos/metiers/<slug>.jpg`, le JPEG car les clients mail ne lisent pas tous le WebP). Chaque image a son texte alternatif ; la version texte dit la même chose. Pas d'image dans les e-mails de prospection (délivrabilité). Sous la carte, les liens youseed.eu, Instagram (@youseed.eu) et la page Facebook (`SOCIAL`), sauf dans les messages internes. Aperçu de tous les e-mails : `node scripts/email-preview.cjs`.
