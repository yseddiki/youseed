---
version: 1
name: YouSeed
description: Une place de marché de services locaux, chaleureuse et claire, posée sur un fond « air » lavande et une encre violette. Un seul accent chaud, le pollen (#FFCB3D), porte l'action principale de chaque écran ; l'indigo (#4B2EE3) porte les titres et les grands aplats. Titres en Unbounded très gras, ronds comme une graine ; texte en Hanken Grotesk. Les métiers sont des « sachets de graines » : aplat coloré, trait encre, décalage net. Tout le reste est sobre (filets fins, papier blanc), pour que le formulaire et le pollen se voient d'abord.

colors:
  ink: "#170F3B"
  ink-soft: "#4A4370"
  ink-faint: "#655F8A"
  leaf-text: "#0F7A4C"
  indigo: "#4B2EE3"
  indigo-deep: "#2A1A8F"
  pollen: "#FFCB3D"
  leaf: "#17A86B"
  bloom: "#FF7AA8"
  air: "#F4F2FF"
  air-deep: "#E7E2FF"
  paper: "#FFFFFF"
  line: "rgba(23,15,59,0.12)"
  line-strong: "rgba(23,15,59,0.24)"
  danger: "#D63A4A"

typography:
  display: "Unbounded 600–800"
  body: "Hanken Grotesk 400/500/700"
  scale: "13,6 / 17 / 21 / 26,5 / 33 / 41,6 / 46–74 px (ratio 1,25, base 17 px)"

rounded:
  seed: 999px
  packet: 22px
  field: 14px
---

# YouSeed — DESIGN.md

Ce fichier dit à un agent **à quoi le site doit ressembler**. Format inspiré de la collection
[Awesome DESIGN.md](https://github.com/VoltAgent/awesome-design-md) (MIT). La marque fait foi :
`docs/brand/BRAND.md` (skill `youseed-brand`) ; les valeurs vivent dans `src/styles/tokens.css`.
En cas d'écart, BRAND.md et `tokens.css` gagnent, et ce fichier se corrige.

## Overview

YouSeed met une demande (un particulier, une entreprise, une commune) en relation avec jusqu'à trois
pros près de chez elle. Le visiteur doit comprendre en trois secondes : **ce qu'il obtient** (jusqu'à
trois devis), **ce que ça coûte** (rien pour lui), **ce qu'il garde** (son numéro caché), et **où
cliquer** (le formulaire, déjà sur le premier écran).

Comme Thumbtack ou Checkatrade, la page d'accueil s'ouvre sur l'action (choisir un métier) et non sur
un discours ; comme Werkspot, on montre la page privée où arrivent les devis. Ce qui nous distingue :
une identité « sachet de graines » colorée et dessinée, là où les concurrents sont blancs et
photographiques.

**Ce qu'on veut qu'on ressente :** peaufiné, simple, rassurant. **Ce qu'on évite :** l'air « site
généré » : tout encadré du même trait noir, blocs vides, vingt boutons pareils, sections sans fin.

## Colors

- **Pollen** (`--pollen`) : la graine. **Un seul bouton pollen visible à la fois** : « Recevoir mes
  devis » / « Faire ma demande ». Texte encre dessus, jamais blanc.
- **Indigo** (`--indigo`) : titres du hero, chiffres, liens, bande pros. Blanc dessus.
- **Encre** (`--ink`) : texte, boutons secondaires pleins (`btn-ink`), traits des sachets.
- **Feuille / Éclosion** : succès, coches, touches rares (badge « Spécial Noël »).
- **Air / Air profond** : fond de page ; disque derrière la plante.
- **Papier** : cartes, formulaires.
- Matières d'illustration seulement (`--clay`, `--water`, `--carton`, `--leaf-deep`) : jamais pour du
  texte ni pour une surface d'interface.

Pas de violet de « template IA » en dégradé, pas de dégradé du tout : des aplats.

## Typography

- Titres : Unbounded 800, casse de phrase, interlettrage serré (`-0.04em`), `text-wrap: balance`.
  Jamais tout en capitales, jamais un mot isolé coloré.
- Texte : Hanken Grotesk, 17 px, lignes de 60–75 caractères, `--ink-soft` pour le texte courant.
- Chiffres (prix, budgets) : Unbounded, `font-variant-numeric: tabular-nums` dans les listes.

## Layout

- Conteneur `.wrap` : 1180 px max, marges `clamp(18px, 4vw, 32px)`. Bords gauche et droit égaux.
- Sections : `clamp(56px, 8vw, 96px)` d'espace en haut. Une idée par section, un titre `h2` en tête.
- Accueil, dans cet ordre (court, pour que personne ne s'y perde) : hero + formulaire → bandeau de
  saison → 4 engagements → demandes du moment (illustrées) → le jardin du réseau → comment ça pousse →
  page privée → avis mis en avant → métiers (sachets compacts) → bande pros (un prix « à partir de »,
  le détail sur `/pros#prix`) → FAQ → appel final. Une section n'entre que si elle dit une chose
  qu'aucune autre ne dit.
- Page métier `/secteurs/:slug` = **page d'arrivée des pubs** : titre du métier à gauche, formulaire
  déjà réglé sur le métier à droite (besoins à cocher, `?sv=` les pré-coche). Voir
  `docs/pubs-liens.md`. Ensuite : budget et exemple, pourquoi, étapes, provinces, FAQ, pros, appel
  final. Pas de liste des 34 pays (le pied de page la donne).
- Pied de page : les 15 métiers sur deux colonnes.

## Elevation

- Plus de bloc dur décalé (`4px 4px 0`) ni de rayures en dégradé : Impeccable les relève comme des
  signatures d'interface générée, et c'est ce qui faisait « site codé ».
- Une seule profondeur : ombre douce **teintée d'encre**, avec décalage et flou (`--shadow-rest`,
  `--shadow-lift` au survol). Jamais de gris neutre.
- Cartes : papier + filet fin (`--card-border`) + `--shadow-rest`. Au survol, le filet passe à
  l'encre et l'ombre s'élève ; la carte ne bouge pas (seul un enfant peut bouger, ex. la scène qui
  zoome).
- Le trait encre de 2 px reste pour les boutons, les puces et le formulaire d'accueil.
- Pas de barre colorée sur un seul côté d'un bloc : une petite graine devant l'élément à la place.
- Coches : icône dessinée (`--icon-check`, classe `.icon-check`), pas le caractère ✓.

## Components

- **Boutons** : forme graine (999 px). `btn-pollen` (action principale, un seul), `btn-ink`
  (secondaire), `btn-light` (sur indigo). Libellé = verbe + objet (« Recevoir mes devis »).
- **Puces de choix** (métier, besoin) : radio cachée, étiquette cliquable de 40 px de haut au moins,
  état coché = aplat (couleur du sachet ou encre).
- **Sachet métier** : bandeau de couleur unie (nom), budget type, « Demander des devis » (pas de flèche collée aux libellés : la carte entière est le lien). Toute la
  carte est un lien vers la page métier. Sur le vert feuille, le texte est encre (le blanc n'a que 3:1).
- **Un seul nom pour l'action du client** : « Recevoir mes devis » partout sur l'accueil (hero,
  étapes, page privée, appel final, barre du téléphone). L'en-tête garde « Faire une demande ».
- **Carte « demande du moment »** : scène dessinée (`ProjectArt`) sur la couleur du métier, une photo
  `/photos/projets/<id>.jpg` vient s'y superposer quand elle existe ; titre, budget, lien.
- **La plante du hero** : graine qui tombe, tige qui monte, trois feuilles qui s'ouvrent, puis trois
  cartes « Devis reçu » de la couleur de leur feuille. Une seule fois au chargement ; rien sous
  `prefers-reduced-motion`.

## Imagery

- Illustrations plates aux couleurs de la marque, trait encre de 3 px, coins ronds.
- Photos : `public/photos/metiers/<slug>.jpg` (une par métier), `projets/sapin.jpg`, `confiance/*.jpg` (poignée de
  main, artisan chez un client, pro qui lit une demande). Générées par IA (ElevenLabs, gpt-image-2.5, décembre 2026)
  dans une seule direction : photo documentaire, lumière du jour, ombres légèrement lavande, un objet jaune pollen
  dans le cadre, visages de dos ou flous. 1152 × 720 (8:5), JPEG < 180 Ko. Ni logo, ni nom, ni texte lisible ;
  jamais présentées comme de vrais clients ou de vrais pros (pas de nom, pas d'avis à côté). Tant qu'un fichier
  manque, la couleur du sachet reste. La section « fondateur » attend la vraie photo de Youssef : jamais de visage
  généré à sa place.

## Motion

- Une animation automatique par page (la plante) : la graine tombe, la tige pousse, les feuilles
  s'ouvrent, puis chaque carte « Devis reçu » sort de sa feuille (flou → net, `--ease-out`), sans
  rebond. Les sections ne « montent » plus au défilement. Survol : ombre qui s'élève, scène qui
  zoome de 3 %. Un bouton pressé cède à 0,97 (`:active`, ease-out, 120 ms). Pas de carrousel, pas d'inclinaison, pas d'onglet qui tourne seul.
- Tout respecte `prefers-reduced-motion`.

## Responsive

- Vérifier à 1440, 1024, 768, 390 et 320 px (skill `playwright-cli`).
- Téléphone : le formulaire commence sur le premier écran ; la plante passe en dessous ; cibles
  tactiles ≥ 44 px ; la barre « Faire ma demande » n'apparaît qu'une fois le formulaire passé.

## Copy

- Particulier tutoyé, entreprise / commune vouvoyée. FR, NL, EN via `src/i18n/dictionary.ts`.
- « Jusqu'à » trois (ou dix) pros, jamais « remboursé », pas de délai promis, pas de « meilleurs pros
  d'abord », pas d'appel annoncé.
