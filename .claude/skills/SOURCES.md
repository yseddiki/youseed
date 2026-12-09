# Skills de design venus de l'extérieur

Ajoutés les 8 et 9 décembre 2026 (les outils du Reel « Comment DESIGN to get these Claude skills »). Lus
avant l'ajout ; aucun ne demande de clé ni de secret. Pour les mettre à jour : recloner la source,
relire le diff, recopier.

| Skill | Source (commit) | Licence | Ce qui est copié |
|---|---|---|---|
| `design-taste-frontend` (Taste Skill) | github.com/Leonxlnx/taste-skill (952435f) | MIT | `SKILL.md` sans le hook `Stop`, `references/`. Pas les scripts ni les 38 Mo d'assets (code tiers exécuté à chaque fin de session, recherches de photos en ligne). |
| `web-design-guidelines` | github.com/vercel-labs/agent-skills (5a37a63) | MIT | Tout (texte seulement ; règles figées dans `references/command.md`). |
| `playwright-cli` | github.com/microsoft/playwright-cli (57a222a) | Apache-2.0 | Tout (texte). La commande s'installe avec `npm install -g @playwright/cli@latest`, ou `npx playwright cli` si Playwright ≥ 1.59 est là. |
| `impeccable` (Impeccable, impeccable.style) | github.com/pbakaus/impeccable (446a8aa, v4.13.1) | Apache-2.0 (`LICENSE`, `NOTICE.md`) | Le dossier officiel `.claude/skills/impeccable` (copie manuelle, l'une des installations décrites dans son README), sans le hook automatique. Son lanceur télécharge au premier usage un moteur, vérifié par `engine-checksums.txt`, dans `scripts/bin/` (ignoré par git) ou `~/.impeccable/bin/`. Commandes utiles : `impeccable detect http://localhost:4173/…` (anti-patterns, contraste), `critique`, `audit`, `distill`, `polish`, `animate`. |
| `frontend-design` | github.com/anthropics/skills (c82f95b) | Apache-2.0 (`LICENSE.txt`) | `SKILL.md` et sa licence. |
| `ui-ux-pro-max` | github.com/nextlevelbuilder/ui-ux-pro-max-skill (9ea32ac) | MIT | Le dossier du skill. Ses scripts Python et ses données sont là mais **jamais exécutés** ici : on lit seulement le texte. |
| `cast`, `paint`, `bunshin`, `_jutsu` (genjutsu) | github.com/AThevon/genjutsu (19fc338) | MIT | Les trois skills et le dossier commun `_jutsu` qu'ils lisent. |
| Skills d'Emil Kowalski (`animate`, `animation-performance`, `animation-vocabulary`, `apple-design`, `ask-emil`, `ask-sonner`, `break-ui`, `choreograph`, `emil-design-eng`, `find-animation-opportunities`, `fix-layout-shift`, `gestures`, `improve-animations`, `interrupt-ui`, `learn-taste`, `pick-ui-library`, `prototype`, `remove-animations`, `review-animations`) | github.com/emilkowalski/skills (fba220c) | MIT (copiée dans chaque dossier) | Le texte. Pas `write-swift`, `animate-expo`, `mobile-native` (iOS / Expo, hors sujet). |
| `gsap-*` (8 skills) | github.com/greensock/gsap-skills (aed9cfd) | MIT | Le texte. GSAP n'est pas une dépendance du site : ces skills servent de référence, on garde des animations CSS tant qu'elles suffisent. |
| `cro`, `copywriting`, `copy-editing`, `marketing-psychology` (Marketing Skills, Corey Haines) | github.com/coreyhaines31/marketingskills (911ac97) | MIT (copiée dans chaque dossier) | `SKILL.md` et `references/`. Pas les `evals/`, ni `tools/` et `scripts/` (CLI d'outils marketing, rien à exécuter ici). Choisi le 9 décembre 2026 parmi les skills de conversion : de loin le plus suivi (environ 64 000 étoiles), texte seulement. Le contexte produit qu'ils lisent d'abord est `.claude/product-marketing.md`. Leurs conseils de preuve sociale, d'urgence ou de rareté passent après les règles de com de `CLAUDE.md` : aucun faux chiffre, aucun avis inventé, aucun délai promis. |
| Awesome DESIGN.md | github.com/VoltAgent/awesome-design-md (7bbe41f) | MIT | Rien de copié : c'est une collection de DESIGN.md d'autres marques. On en a repris le format pour `DESIGN.md` à la racine. |

Pas ajouté : `image-to-code` (Leonxlnx/imagegen-skills) — il commence par générer des images de
maquette avec un modèle d'image, ce qui est une génération IA payante (règle du projet : jamais sans
l'accord écrit de Youssef).

Ordre de priorité quand ils se contredisent : `CLAUDE.md` > `docs/brand/BRAND.md` (`youseed-brand`) >
`DESIGN.md` > ces skills.
