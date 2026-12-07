---
name: ig-reply
description: Trier les commentaires sous les posts Instagram de YouSeed et rédiger les réponses qui valent la peine, aux règles de com du projet. À utiliser quand Youssef colle des commentaires, dit « réponds à ces commentaires » ou a un critique, un demandeur ou un pro dans les commentaires.
---

# ig-reply — réponses aux commentaires

Lis d’abord `docs/agents/instagram.md`. Entrée : les commentaires que Youssef colle (texte ou capture). On ne
parcourt pas Instagram avec un navigateur et on ne se connecte jamais au compte.

## Trier d’abord

Range chaque commentaire et donne les nombres :

| Case | Ce que c’est | Ce qu’il reçoit |
|---|---|---|
| **DEMANDEUR** | quelqu’un qui décrit un besoin (« I need a roofer in Ghent ») | une vraie réponse publique + « post your request on youseed.eu, link in bio » |
| **PRO** | un artisan ou une entreprise intéressé | « Free to join, your first 2 contacts are on us. Link in bio. » Pas de DM à froid. |
| **QUESTION** | une question que beaucoup se posent (prix, coordonnées, pays) | une réponse ; si elle revient ou a des likes, elle devient un Reel (`/ig-reel`) |
| **CRITIQUE** | désaccord, mauvaise expérience | reconnaître ce qui est vrai, puis les faits, une seule fois |
| **SOUTIEN** | « 🔥 », « nice », un tag | un like et 3 à 8 mots au plus |
| **BRUIT** | spam, pub, provocation | rien ; masquer si c’est injurieux |

Écris dans cet ordre et arrête-toi quand ça ne vaut plus la peine.

## Comment répondre

- Répondre à la vraie question, dans la réponse. Ne pas envoyer en DM ce qui peut se dire en public.
- Même longueur que le commentaire, à peu près. En anglais, ou dans la langue du commentaire (FR, NL, EN) ;
  en français : tutoiement pour un particulier, vouvoiement pour un pro ou une entreprise.
- **Jamais** de téléphone, d’e-mail, de nom de pro ou de promesse de délai dans une réponse. À « can you send me
  a contact? » : « Post your request on youseed.eu: up to three pros near you reply with a quote, and your number
  stays hidden until you accept one. »
- Un litige avec un pro ou un client précis : une phrase publique (« Sorry about that, we’ll look into it »),
  puis Youssef le traite hors d’Instagram. Aucun détail de la demande en public.
- On ne demande jamais d’avis ni de note. On ne répond pas deux fois sur le même fil à un critique.
- Rien de lié à CBRE.

## Rendu

Un bloc par case, chaque réponse prête à coller :

```
RÉPONSES · 23 commentaires · 2 DEMANDEUR, 1 PRO, 3 QUESTION, 1 CRITIQUE, 14 SOUTIEN, 2 BRUIT

DEMANDEUR
@handle : « need someone for my leaking roof »
> Post it on youseed.eu (link in bio). Up to three roofers near you get it and reply with a quote.

QUESTION → REEL
@handle : « do pros see my number? » (12 likes) → Reel, formule « Ce que personne ne dit »

BRUIT (2) : ignorés.
```

Rien n’est posté. Youssef colle les réponses.
