---
name: youseed-market
description: Ajoute, modifie ou ferme un marché (secteur) ou un sous-marché (service, question de qualification) du catalogue YouSeed, avec tout ce qui l'entoure — les deux copies du catalogue, le dictionnaire FR/NL/EN, la page secteur, le sitemap, les prompts des agents et docs/strategie.md. À utiliser dès qu'on parle d'ouvrir un nouveau métier, d'ajouter un type de chantier sous un secteur existant, de changer un prix de contact ou les questions d'un formulaire.
---

# Marchés et sous-marchés YouSeed

YouSeed vend des contacts qualifiés sur des **marchés** (un métier : `toiture`) découpés en **sous-marchés**
(ce que le demandeur coche : `toit-plat`, `zinguerie`). Les trois de départ ne sont qu'un exemple : le catalogue est
fait pour grandir. Avant tout : lire `docs/strategie.md` (« Pourquoi ces 3 secteurs », « Ouvrir un marché ») et,
pour le texte visible, le skill `youseed-brand`.

## 1. Quel niveau ?

| Le besoin | Ce que c'est | Coût |
|---|---|---|
| Un type de chantier que les pros **du même métier** font déjà (zinguerie chez un couvreur) | **sous-marché** : un `service` du secteur | petit — §3 |
| Une info qui aide le pro à chiffrer (surface, puissance) | **question** du secteur | petit — §4 |
| Un **autre métier**, d'autres pros, un autre prix (menuiserie, panneaux solaires seuls) | **marché** : un nouveau secteur | lancement — §5 |

Règle de tri : si un pro inscrit dans le secteur peut recevoir la demande et la traiter, c'est un sous-marché.
S'il faudrait recruter d'autres entreprises, ou si le ticket justifie un autre prix, c'est un marché.
Aujourd'hui le **matching se fait par secteur + province** (`matching.js`) et le **prix est par secteur** : un
sous-marché ne filtre pas les pros et ne change pas le prix. Si un sous-marché demande d'autres pros ou un autre
prix, c'est un marché — ou il faut d'abord rendre les services filtrants (voir §7).

## 2. Les règles qui ne bougent pas

- **Deux copies** : `src/data/sectors.ts` (libellés, questions, page) et `functions/packages/site/api/catalog.js`
  (clés seules + `name`/`trade`/`short` pour les e-mails). L'API refuse toute clé qu'elle ne connaît pas.
- **Clés canoniques** : minuscules, chiffres, tirets (`toit-plat`). Elles sont stockées dans `requests`, `partners`,
  `prospects` : **ne jamais renommer ni supprimer une clé déjà en ligne**. Pour fermer, voir §6.
- Tout libellé en **FR, NL, EN**. Tutoiement pour les particuliers, vouvoiement pour les pros.
- Pas d'affirmation chiffrée ou légale (TVA, prime, pénurie) sans source datée, notée dans `docs/strategie.md`.
- `npm run check:catalog` puis `npm run build` doivent passer.

## 3. Ajouter un sous-marché (service)

1. `src/data/sectors.ts` → le secteur → `services` : `{ key, label: { fr, nl, en } }`. Libellé court (il s'affiche
   en case à cocher), pas de jargon de pro.
2. `catalog.js` → `SECTORS[slug].services` : la même clé.
3. Si le secteur change de périmètre : `pitch` du secteur, `sectorContent[slug]` (étapes, FAQ) et
   `business.sectors[slug]` dans `src/i18n/dictionary.ts` (trois langues).
4. Prompts des agents si le sous-marché amène d'autres entreprises ou d'autres appels d'offres :
   `docs/agents/prospection.md` (§3, métiers à chercher), `docs/agents/marches-publics.md` (mots-clés FR/NL).
5. `npm run check:catalog && npm run build`.

## 4. Ajouter une question de qualification

1. `sectors.ts` → `questions` : `{ key, label, options: [{ key, label }] }`, 3 à 5 options, toujours une option
   « Je ne sais pas » (`inconnu`) quand le demandeur peut l'ignorer. Cinq questions au plus par secteur.
2. `catalog.js` → `SECTORS[slug].questions[key]` : la liste des clés d'options.
3. Les réponses arrivent dans `request.details` et dans l'e-mail au pro (`mail.js`) sans autre changement.

## 5. Ouvrir un marché (nouveau secteur)

C'est un lancement, pas une ligne de code. Dans l'ordre :

1. **Étude** : faire produire une fiche marché par l'agent `market-scout` (ticket, prix de contact des
   concurrents, pénurie, déclencheur légal ou fiscal, mots-clés FR/NL, sources datées). Pas de fiche, pas de secteur.
2. **Décision** : ligne dans le tableau « Pourquoi ces secteurs » de `docs/strategie.md` (ticket, prix du contact,
   pourquoi maintenant), et retirer le marché de la feuille de route s'il y était. Exclus : cybersécurité, immobilier.
3. **Catalogue** — `sectors.ts` : `slug`, `packet` (`indigo` | `pollen` | `leaf` : trois couleurs de marque
   seulement, en réutiliser une ; une 4e couleur passe par `docs/brand/BRAND.md`), `name`, `short`, `services`
   (3 à 5), `example`, `pitch`, `questions` (dont `statut` si c'est un bien immobilier), `ticket`,
   `leadPriceCents`. — `catalog.js` : `leadPriceCents`, `services`, `questions`, `name`, `trade` (minuscules,
   dans une phrase), `short` (objet d'e-mail, < 40 caractères avec le reste).
4. **Page** : `/secteurs/:slug` existe déjà pour tout secteur. Ajouter `sectorContent[slug]` (why, 3 steps, 3 faq)
   et `business.sectors[slug]` dans les trois langues de `dictionary.ts`. Revoir les textes qui citent « trois
   métiers » ou listent les secteurs (`meta`, `home`, `about.marketsBody`, `README.md`).
5. **Sitemap** : `public/sitemap.xml`, trois `<url>` (FR, `?lang=nl`, `?lang=en`) sur le modèle des secteurs existants.
6. **Agents** : `docs/agents/prospection.md` (métiers et sources de pros certifiés), `marches-publics.md`
   (mots-clés FR/NL et la valeur `sector` du JSON), `prospection-clients.md` (quels segments, quelle priorité).
7. `npm run check:catalog && npm run build`, puis vérifier la page secteur et le formulaire `/demande?s=<slug>`
   en FR, NL, EN (desktop + 390 px).

Rien d'autre à toucher : l'API, le matching, `/admin/insights` (cellules secteur × province), le CRM et les e-mails
lisent tout depuis `catalog.js`. La prospection des pros démarrera seule sur les cellules vides du nouveau secteur.

## 6. Changer un prix, fermer un marché ou un sous-marché

- **Prix** : `leadPriceCents` dans les deux fichiers ; s'applique aux demandes suivantes. Prévenir les pros du
  secteur si le prix monte (e-mail via `mail.send`, jamais en masse sans relation existante).
- **Fermer un sous-marché** : le retirer des deux `services`. Les anciennes demandes gardent la clé, l'e-mail
  l'affiche brute. Ne pas réutiliser la clé pour autre chose.
- **Fermer un marché** : ne pas le supprimer tant que des pros y sont inscrits ou que des demandes sont ouvertes
  (`GET /admin/partners`, `/admin/requests`). Le retirer du formulaire et du sitemap, garder la clé dans
  `catalog.js` le temps de solder, et le noter dans `docs/strategie.md`.

## 7. Limites connues (à décider avant de les lever)

- Les services ne filtrent pas les pros : un pro `pompe-a-chaleur` reçoit aussi les demandes `solaire`. Les rendre
  filtrants = `services` sur le pro (`partners.js` signup + settings, `ProAreaPage`, inscription `/pros`) et un
  filtre dans `matching.js` (pro sans services = tout le secteur, pour ne rien casser).
- Un seul prix par secteur. Un prix par sous-marché = `leadPriceCents` optionnel sur le service, lu par
  `matching.js` et affiché sur `/pros`.
- Trois couleurs de sachet pour N marchés.

## Agents utiles

- `market-scout` : étudie un marché ou un sous-marché candidat et rend une fiche sourcée. Ne touche à rien.
- `market-builder` : applique une fiche validée au code en suivant ce skill, lance les vérifications.
- `guardrails-reviewer` : relit un diff contre les règles de `CLAUDE.md` avant le commit.
