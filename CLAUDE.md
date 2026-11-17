# YouSeed — consignes pour Claude

- Lire `README.md` et `docs/strategie.md` avant toute modification ; `docs/brand/BRAND.md` (ou le skill `youseed-brand`) avant tout changement visible.
- Secteurs, provinces, prix et packs existent en double : `src/data/sectors.ts` et `functions/packages/site/api/catalog.js`. Toujours modifier les deux.
- Tout texte d'interface passe par `src/i18n/dictionary.ts` (FR, NL, EN). L'admin et les pages légales sont en français seulement.
- Les fonctions sont du CommonJS exécuté tel quel (Node 22) : pas de build, pas d'import du front.
- Prospection : ne jamais assouplir les règles de `prospects.js` (adresses génériques seulement, désinscription, liste d'opposition, 2 e-mails max, plafond quotidien).
- Argent : seules les routes `ADMIN_ROUTES` modifient un solde à la main ; un agent n'y a pas accès.
- `npm run build` doit passer avant tout commit.
