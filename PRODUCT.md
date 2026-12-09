# Product

<!-- impeccable:product-schema 1 -->

Écrit à partir du dépôt (README.md, docs/strategie.md, docs/brand/BRAND.md, CLAUDE.md) le 9 décembre 2026 ; Youssef
répond en différé, ces faits sont donc déduits de ses documents et de ses messages, pas d'un entretien.

## Platform

web

## Users

- **Le demandeur** : un particulier (tutoyé), ou une entreprise, un syndic, une commune, une association (vouvoyés),
  avec un besoin concret (fuite, chaudière en panne, toiture, pompe à chaleur, déménagement, nettoyage…). Souvent sur
  téléphone, souvent arrivé par une pub qui mène à `/secteurs/<métier>`. Il veut des devis sans se faire harceler.
- **Le pro** : PME ou indépendant belge (puis européen), qui veut des clients sans prospecter. Il lit sur téléphone,
  entre deux chantiers. Il veut savoir vite ce qu'il reçoit et ce qu'il paie.

## Product Purpose

YouSeed reçoit une demande et la transmet à jusqu'à trois pros du métier et de la région. Gratuit pour le demandeur ;
le pro paie le contact sur un solde prépayé, puis une commission quand le client accepte son devis sur YouSeed.

## Positioning

Le téléphone et l'e-mail restent cachés des deux côtés jusqu'à un devis accepté et la commission payée : le client
compare jusqu'à trois devis sur sa page privée, sans appels. Trois pros au plus par demande.

## Capabilities and Constraints

- 15 métiers en trois univers (Maison & énergie, Le quotidien, Entreprises) ; 34 pays ouverts aux pros.
- FR, NL, EN pour tout texte d'interface ; pages pros en douze langues.
- Pages publiques pré-rendues à la build ; Vite + React + CSS Modules.
- Règles de com : « jusqu'à » trois (ou dix) pros, jamais « remboursé », aucun délai promis, pas de « meilleurs pros
  d'abord », aucun appel annoncé ; aucun nom ni logo de pro en public ; pas de faux avis ni de faux clients.

## Brand Commitments

- Nom « youseed » en minuscules, logo du Y qui germe (`public/logo-mark.svg`, `src/brand/Logo.tsx`).
- Ton direct et chaleureux, tutoiement des particuliers, vouvoiement des pros et organisations.
- Le 9 décembre 2026, Youssef autorise à changer couleurs et typographie (« tu peux casser mon branding… tant que
  c'est beau et facile ») ; le nom, le logo et le ton restent.

## Evidence on Hand

- Photos générées par IA (ElevenLabs) : `public/photos/metiers/<slug>.jpg`, `public/photos/projets/sapin.jpg`,
  `public/photos/confiance/*.jpg`. Illustratives, jamais présentées comme de vrais clients ou pros.
- Avis réels seulement s'ils sont mis en avant par l'admin (`GET /reviews`). Aucun chiffre de volume à inventer.
- Photo de Youssef : pas encore reçue ; aucune section fondateur avant.

## Product Principles

1. L'action d'abord : choisir son métier et commencer la demande dès le premier écran.
2. Dire ce qui va se passer, avec des faits vérifiables, jamais de promesse.
3. Le pro doit comprendre en une lecture ce qu'il reçoit et ce qu'il paie.
4. Une page, une idée par section ; rien qui fasse « lourd ».

## Accessibility & Inclusion

WCAG 2.1 AA : contraste, cibles de 44 px sur téléphone, `prefers-reduced-motion` respecté.
