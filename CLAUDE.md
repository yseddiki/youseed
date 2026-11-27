# YouSeed — consignes pour Claude

- Lire `README.md` et `docs/strategie.md` avant toute modification ; `docs/brand/BRAND.md` (ou le skill `youseed-brand`) avant tout changement visible.
- Secteurs, provinces, prix et packs existent en double : `src/data/sectors.ts` et `functions/packages/site/api/catalog.js`. Toujours modifier les deux, puis `npm run check:catalog`.
- Nouveau marché ou sous-marché : skill `youseed-market` ; agents `market-scout` (étude), `market-builder` (code), `guardrails-reviewer` (relecture avant commit) dans `.claude/agents/`.
- Tout texte d'interface passe par `src/i18n/dictionary.ts` (FR, NL, EN). L'admin et les pages légales sont en français seulement.
- Les fonctions sont du CommonJS exécuté tel quel (Node 22) : pas de build, pas d'import du front.
- Prospection : ne jamais assouplir les règles de `prospects.js` (adresses génériques seulement, désinscription, liste d'opposition, 2 e-mails max, plafond quotidien).
- Argent : seules les routes `ADMIN_ROUTES` modifient un solde à la main ; un agent n'y a pas accès.
- E-mails : tout envoi passe par `mail.send` (un seul expéditeur, journal `emails` lu par le CRM). Ne jamais garder dans le journal le corps d'un e-mail qui contient un lien de connexion.
- Coordonnées : ni le pro ni le client ne voient le téléphone ou l'e-mail de l'autre avant qu'un devis soit accepté (`threads.js`). Aucune route, aucun e-mail, aucun `replyTo` ne doit les exposer avant ; le client ne voit pas non plus le site du pro. La commission (`COMMISSION_BP`, en double dans `catalog.js` et `sectors.ts`) repose là-dessus.
- CRM : rien n'est copié, les étapes sont calculées dans `crm.js` (`unified`). `emailRule` et `agentHold` sont des garde-fous au même titre que `prospects.js` : ne pas les assouplir.
- L'admin (`src/pages/admin/`) appelle des routes `AGENT_ROUTES` ; valider un brouillon, changer un réglage ou une clé reste dans `ADMIN_ROUTES`.
- Nouvelle page publique : route dans `App.tsx`, `useSeo`, entrée dans `public/sitemap.xml`.
- Nouveau pays : voir « Ouvrir un pays » dans `docs/strategie.md` avant de toucher au catalogue.
- `npm run build` doit passer avant tout commit.
