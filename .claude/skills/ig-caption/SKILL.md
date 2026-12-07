---
name: ig-caption
description: Écrire et vérifier la légende d'un post ou Reel Instagram YouSeed (première ligne avant « … plus », corps, une seule demande, mots recherchés, hashtags) aux règles de com du projet. À utiliser pour « écris la légende », « caption this », ou une question sur les hashtags.
---

# ig-caption — légende

Lis d’abord `docs/agents/instagram.md` et `docs/brand/BRAND.md`. Pour les posts du lundi et du jeudi (chiffres
de l’API), la structure de `docs/agents/reseaux.md` prime ; ce skill sert aux Reels et aux posts hors calendrier.

## Quel rôle pour cette légende ?

- **A — la vidéo accroche déjà** (Reel) : la légende ne refait pas l’accroche. Elle donne le contexte, la
  demande et les mots que les gens cherchent.
- **B — la légende est le contenu** (photo, carrousel) : la première ligne est l’accroche.

Dis lequel tu écris et pourquoi.

## La forme

```
Ligne 1     125 caractères visibles avant « … more ». A : la demande, simplement. B : l'accroche.
            Jamais un bonjour, un hashtag ou un emoji en premier caractère.
Corps       2 à 4 paragraphes courts, une ligne vide entre chacun. Les mots recherchés y sont.
Demande     une seule : « Link in bio », « Save this », ou un mot à commenter (un mot, sans espace).
Hashtags    3 à 5, sur la dernière ligne : #YouSeed + pays ou #Europe + un métier. Jamais #viral, #fyp, #explorepage.
```

Instagram limite à 5 hashtags par post ; ce sont des étiquettes, pas de la portée.

## Vérifier avant de rendre (à faire vraiment, ligne par ligne)

1. Les 125 premiers caractères, comptés : se lisent seuls et finissent sur une phrase complète.
2. Une seule demande (compte les impératifs : link, comment, save, follow, DM).
3. Aucun lien dans le texte (il n’est pas cliquable) : « link in bio ».
4. 3 à 5 hashtags, aucun générique.
5. Emojis : 1 ou 2 au plus, comme ponctuation.
6. Le tableau des interdits de `docs/agents/instagram.md` : « up to », pas de délai, pas de « refund », pas
   d’appel, aucun nom, aucune ville, « free » pour les pros toujours avec « to join ».
7. Chaque chiffre a une source (API ou Youssef), sinon `{{chiffre}}`.
8. Lis-la à voix haute : enlève ce qui sonne écrit par une IA (« In today’s world », « game-changer »,
   « Let’s dive in », triplets d’adjectifs, tirets cadratins en série).

Écris aussi le **texte alternatif** (une phrase qui décrit l’image) pour une photo ou un carrousel.

## Rendu

La légende dans un bloc prêt à coller, puis :

```
LÉGENDE PRÊTE
rôle :       A, le Reel porte l'accroche
visible :    118/125 caractères avant la coupure
demande :    une, Link in bio
hashtags :   4
recherche :  « find a plumber » ligne 3
contrôles :  8/8
```

Rien n’est publié. Youssef colle la légende ou la met dans un brouillon Metricool (`draft: true`).
