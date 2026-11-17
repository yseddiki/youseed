---
name: youseed-brand
description: Applique l'identité YouSeed (logo Y qui germe, palette sachet de graines, Unbounded + Hanken Grotesk, ton direct) à toute page, composant, e-mail, post ou visuel du projet. À utiliser avant de créer ou modifier quoi que ce soit de visible.
---

# Marque YouSeed

Avant d'écrire du code visible, du texte marketing, un e-mail ou un visuel :

1. Lis `docs/brand/BRAND.md` (source de vérité) et `src/styles/tokens.css`.
2. Utilise uniquement les variables CSS de `tokens.css` — jamais de hex en dur dans un composant.
3. Un seul bouton pollen (`--pollen`) par écran : c'est l'action principale.
4. Titres en Unbounded, casse de phrase, sans mot isolé coloré ; texte en Hanken Grotesk.
5. Rayons : graine (boutons/puces), sachet (surfaces), champ (inputs). Pas d'ombre grise floue.
6. Une seule animation automatique par page (les racines du hero) ; respecter `prefers-reduced-motion`.
7. Ton : tutoiement pour les particuliers, vouvoiement pour les pros et les communes. Chiffres concrets, pas de superlatifs.
8. Tout texte d'interface passe par `src/i18n/dictionary.ts` en FR, NL et EN (TypeScript refuse la build sinon).
9. Logo : composant `src/brand/Logo.tsx` ; ne jamais recolorer le mot-symbole en deux couleurs.

## Vérification

- `npm run build` passe.
- Contraste AA : texte encre sur air/pollen/papier, blanc sur indigo/indigo profond uniquement.
- Capture d'écran desktop + mobile (390 px) avant de livrer.
