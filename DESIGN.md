---
version: 2
name: YouSeed
description: Le monde « plan d'architecte » (décembre 2026). Papier à dessin gris très clair, quadrillage fin sur les hauts de page, encre de plan pour le texte, bleu de tirage pour les grandes bandes (pros, entreprises, pied de page), surligneur jaune pour la seule action principale. Une seule police, Archivo, élargie pour les titres comme le lettrage d'un cartouche, normale pour le texte. Les photos de chantier portent les métiers ; les informations (prix, budgets, pays) se lisent comme la légende d'un plan.

colors:
  ink: "#0F1B2D"
  ink-soft: "#3B4A5F"
  ink-faint: "#56647A"
  plan-blue: "#2340C8"   # jeton --indigo
  blueprint: "#172A8C"   # jeton --indigo-deep
  highlighter: "#FFD23F" # jeton --pollen
  leaf: "#1A9B62"
  leaf-text: "#0E6E46"
  survey: "#F0643C"      # jeton --bloom, touches rares
  paper-drawing: "#F4F6F9" # jeton --air
  paper: "#FFFFFF"

typography:
  family: "Archivo (variable, poids 100–900, largeur 62–125 %), auto-hébergée dans public/fonts"
  display: "Archivo 800, largeur 118 % (--display-stretch), interlettrage -0.02 à -0.03em"
  body: "Archivo 400/500/700, largeur 100 %, chiffres tabulaires"

rounded:
  control: 8px
  card: 12px
  field: 8px
---

# YouSeed — DESIGN.md

Ce fichier dit à un agent **à quoi le site doit ressembler**. Les valeurs vivent dans `src/styles/tokens.css` ;
les noms des jetons sont ceux de l'ancienne palette (`--indigo` = bleu de plan, `--pollen` = surligneur,
`--air` = papier à dessin) pour que tout le site suive sans renommage.

## Overview

Le visiteur (un particulier sur son téléphone, un pro entre deux chantiers) doit comprendre en trois secondes : ce
qu'il obtient (jusqu'à trois devis), ce que ça coûte (rien pour lui ; un prix par contact pour le pro), ce qu'il
garde (son numéro caché), et où cliquer. Le monde est celui d'un **plan d'architecte** : net, précis, rassurant,
sans décor inutile. Ce qu'on évite : le lavande et les formes rondes de l'ancien « sachet de graines », les
encadrés noirs épais, les dégradés.

## Colors

- **Surligneur** (`--pollen`) : un seul bouton jaune visible à la fois, texte encre dessus.
- **Bleu de plan** (`--indigo`) : liens, chiffres, prix.
- **Tirage bleu** (`--indigo-deep`) : grandes bandes pleines avec quadrillage blanc à 7 % (pros, entreprises,
  bande pros de l'accueil, pied de page). Texte blanc.
- **Encre** (`--ink`) : texte, titres, boutons secondaires.
- **Papier à dessin** (`--air`) + quadrillage `--grid` : hauts de page (accueil, page métier) ; le reste sur papier blanc.
- Pas de dégradé de couleur ; le seul motif est le quadrillage.

## Typography

- Archivo partout. Titres : 800, `font-stretch: var(--display-stretch)` (118 %), casse de phrase, `text-wrap: balance`.
  Tout élément qui prend `--font-display` prend aussi `--display-stretch`.
- Texte 17 px, `--ink-soft` pour le courant, chiffres tabulaires.

## Layout

- `.wrap` 1180 px max. Une idée par section.
- Accueil : hero (titre, formulaire en six métiers photographiés + liste, planche photo annotée « Devis reçu »)
  → demandes du moment → comment ça pousse → « Chercher seul, ou planter une demande » (légende à deux colonnes) → tous les métiers (vignette photo par ligne) → bande pros → FAQ →
  appel final avec la poignée de main.
- Page métier : papier quadrillé, titre, photo du métier, carte « Ce qu’il te faut » dont chaque besoin est un lien vers `/demande?s=…&sv=…` ; la comparaison « seul / avec YouSeed » et la FAQ (questions du métier + coût, numéro, engagement) plus bas.
- `/demande` : arrivé avec le métier (`?s=`), il est replié sur une ligne avec « Changer de métier » ; les trois garanties sous les boutons de chaque étape.
- Pros et Entreprises : bande tirage bleu, texte à gauche, photo à droite.
- Liste des pays (bas de `/pros`) : une légende de plan, code pays dans sa case puis le nom, colonnes égales.

## Components

- **Boutons** : 8 px de rayon, filet 1,5 px. `btn-pollen` (une seule action principale), `btn-ink`, `btn-light`.
- **Cartes** : papier, filet fin `--card-border`, `--shadow-rest`, 12 px de rayon.
- **Planche** (hero de l'accueil) : photo dans un cadre papier avec repères de coupe aux quatre coins (signature
  du monde, une fois par page), étiquette jaune « Ta demande », trois marques « Devis reçu ».
- **Tuiles métier** (formulaire de l'accueil) : photo + nom ; un clic ouvre `/demande?s=<métier>`.

## Imagery

- Photos : `public/photos/metiers/<slug>.jpg` (une par métier ; à l'écran, toujours `<slug>.webp` ou la vignette `<slug>-s.webp`), `public/photos/projets/sapin.jpg`,
  `public/photos/confiance/*.jpg`. Générées par IA (ElevenLabs, décembre 2026), photo documentaire, lumière du jour,
  un objet jaune dans le cadre, visages de dos ou flous, 1152 × 720. Ni logo, ni nom, ni texte lisible ; jamais
  présentées comme de vrais clients ou pros. La section « fondateur » attend la vraie photo de Youssef.

## Motion

- Un seul moment : les trois marques « Devis reçu » apparaissent sur la planche (flou → net, ease-out). Après l'envoi d'une demande : la graine tombe sur le plan et germe, une vague part vers les pros du métier de la zone (« nourrisseurs » anonymes : badge rond, buste, casque de chantier, en pointillés), puis la demande court le long de racines vers jusqu'à trois d'entre eux, qui s'allument (`components/client/Planting.tsx`, environ 3,5 s, une fois ; même badge et même vague sur la carte de la page du client, `SeedSearch.tsx`), avec « Gratuit pour toi » quand la demande n'a rien coûté. Survol :
  ombre qui s'élève, photo qui zoome de 3–4 %. Bouton pressé : 0,97. Tout respecte `prefers-reduced-motion`.

## Espaces connectés

- Espace pro, page du client, admin : même papier quadrillé derrière le titre, cartes à filet fin. Les chiffres du
  pro se lisent dans un cartouche (un cadre, une case par chiffre, l'état en dernier), pas dans des blocs colorés ;
  chaque section est une planche numérotée (« 01 », « 02 »). Page du client sur ordinateur : la conversation à
  gauche, l'état de la demande à droite, toujours visible. Le seul bloc encadré d'encre dans un échange est le devis
  à accepter.

## Responsive

- Vérifier à 1440, 1024, 768, 390 et 320 px (skill `playwright-cli`).
- Téléphone : le formulaire commence sur le premier écran ; la planche photo passe en dessous ; cibles
  tactiles ≥ 44 px ; la barre « Faire ma demande » n'apparaît qu'une fois le formulaire passé.

## Copy

- Particulier tutoyé, entreprise / commune vouvoyée. FR, NL, EN via `src/i18n/dictionary.ts`.
- « Jusqu'à » trois (ou dix) pros, jamais « remboursé », pas de délai promis, pas de « meilleurs pros
  d'abord », pas d'appel annoncé.
