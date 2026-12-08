---
name: ig-reel
description: Écrire le script d'un Reel Instagram YouSeed (accroches, texte parlé, texte à l'écran, découpage minuté) aux règles de com du projet. À utiliser pour « fais un Reel sur… », un script vidéo court, une accroche ou une voix off.
---

# ig-reel — script de Reel

Lis d’abord `docs/agents/instagram.md` (règles communes, interdits de com) et `docs/brand/BRAND.md`. Ce skill
écrit un script ; Youssef tourne ou génère la vidéo et la publie. Rien ne part d’ici.

## Avant d’écrire

1. **Un seul fait vrai.** Un Reel tient sur une chose précise : un chiffre de l’API (`/admin/social/*`,
   `GET /network`), une fonction du site (contacts cachés jusqu’au devis accepté, plante express, devis rédigé à
   partir de la demande), ou un cas type dit comme tel. S’il manque, pose une seule question groupée.
2. **Un public.** Demandeur (particulier, syndic, commune) ou pro. Jamais les deux dans le même Reel.
3. Regarde ce qui existe déjà : `reseaux/` dans les fichiers du projet (calendrier, scripts de la semaine 1,
   storyboards) pour ne pas répéter un angle.

## La forme

```
0:00 - 0:02   ACCROCHE   la phrase dite + la carte à l'écran (6 mots max), du mouvement dès la 1re image
0:02 - 0:07   L'ENJEU    pourquoi ça concerne celui qui regarde. Une phrase.
0:07 - ...    LE CORPS   une idée par plan, le plan change à chaque idée (4 s max par plan)
3 DERNIÈRES s LA RÉPONSE ce que l'accroche promettait, puis UNE seule demande (« Link in bio », « Save this »)
```

15 à 35 secondes. Pas d’intro, pas de « in this video », pas de logo en ouverture.

## Les accroches (en écrire trois, de formules différentes)

| Formule | Exemple YouSeed |
|---|---|
| Le problème vécu | « Your boiler dies in January. Now you need three quotes. » |
| Ce que personne ne dit | « Nobody tells you the plumber gets your number the second you fill in that form. » |
| Avant / après | « Ten calls to find a roofer. Or one request. » |
| Le chiffre | « {{n}} new pros joined YouSeed this week. » (n ≥ 3, venu de l’API) |
| L’erreur | « Stop posting your phone number in quote forms. » |
| Côté pro | « You pay for leads that five other companies already called. » |
| La question en commentaire | une vraie question reçue sous un post, reprise en Reel (voir `/ig-reply`) |

Note chaque accroche sur 10 en lisant à voix haute : concrète (un objet, un chiffre), compréhensible sans le son,
vraie pour YouSeed et pas pour n’importe quelle plateforme. Moins de 6 : ce n’est pas encore l’accroche.

## Règles

- Une idée par Reel. Deux idées, deux Reels : dis-le.
- Des chiffres plutôt que des adjectifs, mais **jamais inventés** : `{{chiffre}}` et on le signale.
- « up to three pros », jamais « three pros » ; aucun délai promis ; aucun « refund » ; aucun appel annoncé ;
  aucun pro, client ou ville nommé (voir le tableau de `docs/agents/instagram.md`).
- Texte à l’écran séparé du texte dit : 6 mots par carte, dans la zone sûre (1080 × 1920 : rien au-dessus de
  y = 230 ni sous y = 1440, 230 px libres à droite), sous-titres incrustés pour le corps.
- Vidéo générée par IA : le dire dans la légende si on montre une personne qui n’existe pas.

## Rendu

Le script dans un bloc, les cartes à l’écran avec leur minutage, puis :

```
REEL PRÊT
public :     demandeur
accroche :   « Ten calls to find a roofer. Or one request. » (8/10)
durée :      ~24 s, 7 plans
demande :    Link in bio
à vérifier : {{chiffre}} ligne 3
légende :    lancer /ig-caption
```

Aucune publication. Si Youssef veut un brouillon Metricool, il le dit, et c’est `draft: true`.
