---
name: ig-profile
description: Noter sur 100 le profil Instagram de YouSeed (nom, bio, lien, à la une, posts épinglés, grille) et réécrire ce qui perd des points, aux règles de com du projet. À utiliser pour « audite le profil », « améliore la bio », « pourquoi on ne nous suit pas ».
---

# ig-profile — audit du profil

Lis d’abord `docs/agents/instagram.md`. Le profil est un écran de décision : quelqu’un arrive d’un Reel et décide
en trois secondes s’il y a plus de ça ici et si c’est pour lui.

## Entrée

Une capture du haut du profil et des deux premières lignes de la grille, collée par Youssef (ou les captures de
`reseaux/instagram/` dans les fichiers du projet). On ne se connecte jamais au compte. **La bio, c’est Youssef qui
la colle** : on propose, il choisit.

## La grille de notation (100 points)

| Élément | Pts | Note pleine | Échec courant |
|---|---|---|---|
| Champ nom (30 car., indexé par la recherche) | 12 | `YouSeed · Find local pros` : le nom + ce qu’on cherche | « YouSeed » seul |
| Bio, ligne 1 | 12 | pour qui et ce qui change (« Post one request, get quotes from up to three local pros. ») | slogan, liste de mots |
| Bio, reste | 8 | une preuve ou une offre simple, en phrases (« Free for you. Pros: free to join. ») | mots-clés empilés, promesse de délai |
| Lien | 8 | une seule destination, youseed.eu ou la page qui correspond à la bio | un menu de liens |
| 3 posts épinglés | 10 | trois rôles : comment ça marche (demandeur), pourquoi rejoindre (pro), la preuve (chiffres agrégés) | rien d’épinglé |
| À la une | 8 | 4 à 6, nommés par question : How it works, For pros, Countries, FAQ | noms vagues |
| Couvertures de la grille | 8 | 4 mots lisibles en miniature, couleurs de la marque | une image prise au hasard dans la vidéo |
| Photo de profil | 6 | le symbole Y qui germe, net en petit | mot-symbole illisible |
| Bouton d’action | 6 | un seul, qui va au formulaire de demande | absent ou vers une page générique |
| Cohérence | 8 | un même public par série, même ton, mêmes couleurs | un post sur deux hors sujet |
| Règles de com | 8 | aucun interdit de `docs/agents/instagram.md` dans la bio, les à la une ou les épinglés | « 3 pros in 24 h », « best pros » |
| Régularité | 6 | le rythme du calendrier (lundi et jeudi) tenu | trous de plusieurs semaines |

Note franchement : un premier passage tombe souvent entre 30 et 50.

## Réécrire, dans l’ordre des points perdus

1. **Champ nom** : trois propositions de 30 caractères au plus.
2. **Bio** (150 caractères) : trois propositions complètes, en anglais, comptées. Exemple à respecter dans
   l’esprit : `Post one request, get quotes from up to three local pros. Free for you. Pros: free to join.`
   Pas de délai, pas de « best », pas de « refund », pas de « call ».
3. **Épinglés** : lesquels parmi les posts existants, ou lesquels créer (`/ig-reel`, `/ig-caption`).
4. **À la une** : noms et contenu de chacun.
5. **Lien et bouton** : une destination.
6. **Grille** : quelles couvertures refaire, avec leurs 4 mots.

## Rendu

Le tableau des notes et le total, puis les réécritures prêtes à coller, puis la note qu’on aurait après, honnête
(si c’est 78, c’est 78, et dis ce qui manque : des posts qui n’existent pas encore, de la régularité).

Rien n’est modifié sur Instagram : Youssef change chaque champ lui-même.
