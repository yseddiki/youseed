# Skills de design venus de l'extérieur

Ajoutés le 8 décembre 2026 (les outils du Reel « Comment DESIGN to get these Claude skills »). Lus
avant l'ajout ; aucun ne demande de clé ni de secret. Pour les mettre à jour : recloner la source,
relire le diff, recopier.

| Skill | Source (commit) | Licence | Ce qui est copié |
|---|---|---|---|
| `design-taste-frontend` (Taste Skill) | github.com/Leonxlnx/taste-skill (952435f) | MIT | `SKILL.md` sans le hook `Stop`, `references/`. Pas les scripts ni les 38 Mo d'assets (code tiers exécuté à chaque fin de session, recherches de photos en ligne). |
| `web-design-guidelines` | github.com/vercel-labs/agent-skills (5a37a63) | MIT | Tout (texte seulement ; règles figées dans `references/command.md`). |
| `playwright-cli` | github.com/microsoft/playwright-cli (57a222a) | Apache-2.0 | Tout (texte). La commande s'installe avec `npm install -g @playwright/cli@latest`, ou `npx playwright cli` si Playwright ≥ 1.59 est là. |
| `impeccable` (Impeccable, impeccable.style) | github.com/pbakaus/impeccable (446a8aa, v4.13.1) | Apache-2.0 (`LICENSE`, `NOTICE.md`) | Le dossier officiel `.claude/skills/impeccable` (copie manuelle, l'une des installations décrites dans son README), sans le hook automatique. Son lanceur télécharge au premier usage un moteur, vérifié par `engine-checksums.txt`, dans `scripts/bin/` (ignoré par git) ou `~/.impeccable/bin/`. Commandes utiles : `impeccable detect http://localhost:4173/…` (anti-patterns, contraste), `critique`, `audit`, `distill`, `polish`, `animate`. |
| Awesome DESIGN.md | github.com/VoltAgent/awesome-design-md (7bbe41f) | MIT | Rien de copié : c'est une collection de DESIGN.md d'autres marques. On en a repris le format pour `DESIGN.md` à la racine. |

Pas ajouté : `image-to-code` (Leonxlnx/imagegen-skills) — il commence par générer des images de
maquette avec un modèle d'image, ce qui est une génération IA payante (règle du projet : jamais sans
l'accord écrit de Youssef).

Ordre de priorité quand ils se contredisent : `CLAUDE.md` > `docs/brand/BRAND.md` (`youseed-brand`) >
`DESIGN.md` > ces skills.
