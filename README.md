# YouSeed

> On sème ta demande, on fait pousser les bonnes connexions.

Plateforme belge de mise en relation : un demandeur décrit son besoin, YouSeed le transmet à **trois pros maximum**
de son secteur et de sa province ; le pro paie le contact depuis un solde prépayé, puis une commission quand le client accepte son devis sur YouSeed. Le téléphone et l’e-mail de chacun restent cachés jusqu’à cette acceptation. Dix marchés : travaux et énergie (**pompes à chaleur**, **bornes de recharge**, **toiture**, **panneaux solaires**, **châssis**, **isolation & façade**) et services récurrents (**nettoyage**, **jardins**, **traiteur d’entreprise**) et, à distance, le **développement web** (d’abord les pros du pays du client, sinon ailleurs en Europe) — voir `docs/strategie.md`.

Même architecture que XVI Calisthenics (branche `redesign`) : Vite + React + TypeScript, CSS Modules, i18n maison
FR/NL/EN, fonctions DigitalOcean (Node 22, CommonJS), MongoDB managé, SendGrid, Stripe, agents planifiés Claude.

## Ce qui tourne tout seul

| Étape | Où | Humain ? |
|---|---|---|
| Demande reçue → 3 pros choisis, débités, prévenus par e-mail ; le demandeur reçoit leurs noms | `requests.js` → `matching.js` | Non |
| Pro et client échangent sur YouSeed (messages, devis) ; téléphones, e-mails et liens tapés dans un message sont masqués | `threads.js` | Non |
| Client accepte un devis → coordonnées échangées, commission due, autres pros prévenus | `threads.js` `clientQuote` | Non |
| Pro paie la commission (Stripe Checkout) → le webhook la marque payée ; impayée après 14 jours : plus de nouvelles demandes, un rappel | `threads.js` + `shop/webhook` + `nurture.js` | Seulement pour annuler une commission |
| Pro s’inscrit → lien d’activation → 2 contacts offerts → reçoit aussitôt les demandes en attente | `partners.js` | Non |
| Prospect répond oui → compte préparé avec ses données (`invited`, inactif) → un e-mail → **un clic l’active** (rien à remplir ; numéro d’entreprise et téléphone demandés avec le premier devis). Même chose depuis le bouton du premier e-mail (`POST /pros/activate`). | `partners.js` `invite` / `activateRef` / `profile` | Non (en mode brouillon, l’agent répond avec le lien d’inscription) |
| Pro recharge son solde (Stripe Checkout, facture) → webhook crédite → demandes en attente relancées | `partners.js` + `shop/webhook` | Non |
| Faux contact signalé sous 7 jours → recrédité (quota 20 %/mois) | `partners.js` `dispute` | Seulement au-delà du quota |
| Prospection : l’agent trouve des entreprises là où il manque des pros, l’API envoie 2 e-mails max | `docs/agents/prospection.md` + `prospects.js` | Non |
| Adresses invalides et plaintes spam → liste d’opposition automatique (webhook SendGrid) | `prospects.js` `sendgridEvents` | Non |
| Invitation des clients : syndics, organisations avec un besoin visible, prescripteurs — seulement là où des pros ont déjà été contactés | `docs/agents/prospection-clients.md` + `prospects.js` (`clientsOpen`) | Non |
| Veille des marchés publics → transmis aux pros | `docs/agents/marches-publics.md` | Non |
| Relance quotidienne des demandes + envoi des e-mails dus | `.github/workflows/daily.yml` | Non |
| Surveillance : chaque heure, le site répond, la base répond, les e-mails partent (`GET /health`, public, rien de privé) ; sinon l’Action échoue et GitHub écrit au propriétaire du dépôt | `.github/workflows/monitor.yml` | Seulement quand il reçoit l’alerte |
| Aucun pro après 2 jours : un e-mail franc au client, une seule fois | `nurture.js` + `daily.yml` | Non |
| Suivi des pros : rappel d’activation (une fois), demandes en attente quand le solde est vide (tous les 14 jours au plus) | `nurture.js` + `daily.yml` | Non |
| Message du formulaire de contact → contact, note et tâche dans le CRM, e-mail à Youssef | `crm.js` `contactForm` | Pour répondre |
| Réponses reçues → classées dans le CRM, désinscriptions appliquées, réponse préparée | `docs/agents/reponses.md` + `crm.js` | Un clic pour envoyer (ou automatique, voir Réglages) |
| Rapport de la semaine, envoyé à Youssef | `docs/agents/rapport-hebdo.md` | Non |
| Chaque e-mail envoyé → journal du CRM, avec son statut de remise | `mail.js` `send` + webhook SendGrid | Non |

## Un seul compte d’envoi

Tous les e-mails — service, prospection, relances, réponses écrites dans le CRM ou par un agent — partent de
`youssef.seddiki@youseed.eu` (`SENDGRID_FROM`) et les réponses y reviennent. Aucun agent n’a d’accès à une boîte
d’envoi : il passe par l’API, qui applique les règles et écrit le journal. Détail : `docs/agents/README.md`.

## Coordonnées cachées et commission

Le pro reçoit le projet, jamais le téléphone ni l’e-mail du client ; le client voit le nom et la commune du pro,
jamais son téléphone, son e-mail ni son site. Ils se parlent sur YouSeed : le pro dans son espace, le client sur sa
page privée (`/ma-demande?t=…`, lien reçu par e-mail). Quand le client accepte un devis, les deux reçoivent les
coordonnées de l’autre et la commission devient due : `COMMISSION_BP` (500 = 5 % du montant HTVA du devis), à régler
sous `COMMISSION_DUE_DAYS` jours. Les deux valeurs sont dans `catalog.js` **et** `src/data/sectors.ts`.

Ce n’est pas étanche à 100 % : un pro et un client se rencontrent lors d’une visite et peuvent s’entendre
hors plateforme. Ce qui reste : les conditions des pros (clause de non-contournement), le compteur de coordonnées
masquées par conversation (`/admin` → Affaires) et la suspension des demandes en cas de commission impayée.

## Le CRM (`/admin`)

- **Pipeline** : deux tableaux (pros à recruter, clients pros). Un contact change de colonne quand il se passe
  quelque chose de réel (e-mail parti, réponse, inscription, recharge) : rien n’est déplacé à la main.
- **Contacts** : prospects, pros, demandeurs et contacts ajoutés à la main, dans une seule liste. Rien n’est
  copié : l’étape est calculée à la lecture depuis `prospects`, `partners`, `requests` (`crm.js` `unified`).
- **Fiche** : coordonnées, compte pro, demandes, historique complet, et trois actions : note, tâche, e-mail.
- **Affaires** : devis envoyés, devis acceptés, commissions (à encaisser, payées, annulées), lecture des conversations.
- **À faire** et **E-mails** : les tâches, le journal de tout ce qui est parti, les brouillons à valider.
- Un e-mail libre n’est possible que vers quelqu’un avec qui une relation existe (pro, demandeur, prospect qui a
  répondu, contact ajouté à la main) et jamais vers la liste d’opposition : `crm.js` `emailRule`.

## Structure

```
src/
  brand/Logo.tsx            logo (Y qui germe) — voir docs/brand/BRAND.md
  data/sectors.ts           secteurs, services, provinces, prix, packs  ⟷ functions/.../catalog.js
  data/company.ts           adresse de contact et URL du site (un seul endroit)
  i18n/                     dictionnaire FR / NL / EN — langue : adresse /nl ou /en, ?lang=, puis choix mémorisé, puis navigateur, puis FR
  lib/seo.ts                titre, description, canonical, Open Graph, JSON-LD par page
  pages/                    accueil, /demande, /pros, /entreprises, /secteurs/:slug, /a-propos, /contact,
                            /espace-pro, légal
  pages/AdminPage.tsx       /admin : le CRM et les opérations (vues dans pages/admin/)
functions/packages/
  site/api/                 une fonction routée par chemin (/api/site/api/…)
    requests.js matching.js partners.js prospects.js admin.js mail.js catalog.js
    crm.js                  contacts unifiés, pipeline, fiche, notes, tâches, e-mails, formulaire de contact
    nurture.js              rappels de service aux pros inscrits
    threads.js              conversations pro ↔ client, masquage des coordonnées, devis, acceptation, commission
  shop/webhook/             webhook Stripe (web: raw)
docs/
  brand/BRAND.md            identité de marque
  agents/*.md               prompts des tâches planifiées (index : agents/README.md)
  strategie.md              modèle, secteurs, chiffres, juridique
  cette-semaine.md          la liste des choses à faire cette semaine
.claude/skills/youseed-brand  skill de marque pour les prochaines sessions Claude
```

## API (`/api/site/api`)

Public : `POST /requests`, `POST /funnel` (compteurs anonymes des étapes de /demande, lus par `GET /admin/funnel`), `POST /contact`, `POST /pros/signup`, `POST /pros/login`, `POST /pros/session`, `GET /pros/prefill` (pré-remplit l’inscription depuis le lien d’un e-mail de prospection), `POST /unsubscribe`,
et la page privée du client (lien secret reçu par e-mail) : `GET /client/request`, `POST /client/messages`, `POST /client/quote`, `POST /client/replace` (après un devis refusé : un autre pro à la place, 2 fois au plus), `POST /client/review` (note de 1 à 5 et un mot, une fois, par le client qui a accepté le devis).
Pro connecté (`Bearer ysp_…`) : `GET /pros/me`, `POST /pros/settings`, `POST /pros/dispute`, `POST /pros/checkout`, `POST /pros/logout`, `POST /pros/profile` (numéro d’entreprise et téléphone, avant le premier devis) ; sans session : `POST /pros/activate` (lien personnel de l’e-mail de prospection : un clic, compte actif),
`POST /pros/messages`, `POST /pros/quote`, `POST /pros/commission/checkout`.
Agents (`Bearer ysk_…` ou `ADMIN_KEY`) : `GET /admin/overview` (`?country=be` pour un seul pays, `?sector=toiture` pour un seul marché ; par pays et par région : `clientSeeds`, `clientLeads`, `requestsOpen`, `requestsQuoted`, `prosContacted`, `prosTalking`, `partnersActive`), `GET /admin/insights` (cellules belges par défaut ; `?country=fr` ou `all` ; `open` = pays ouverts à la prospection), `GET /admin/insights`, `GET /admin/requests`,
`POST /admin/requests/ingest`, `POST /admin/requests/rematch`, `GET /admin/prospects`, `POST /admin/prospects/ingest`,
`POST /admin/prospects/send-due`, `POST /admin/prospects/replied`, `POST /admin/suppressions`, `GET /admin/partners`, `POST /admin/partners/invite`,
`POST /admin/nurture/send-due`, `POST /admin/report`, et le CRM : `GET /admin/crm/summary`, `/board`, `/contacts`,
`/contact`, `/tasks`, `/emails`, `/settings` ; `POST /admin/crm/contacts`, `/notes`, `/tasks`, `/tasks/done`,
`/emails` (brouillon, ou envoi si les garde-fous de `agentHold` passent).
Admin seulement (`ADMIN_KEY`) : argent, accès et validation — `POST /admin/partners/update`, litiges, clés, spam,
`POST /admin/crm/emails/send`, `/emails/discard`, `/settings`, `GET /admin/deals`, `GET /admin/thread`,
`POST /admin/deals/update` (annuler ou solder une commission).

## Démarrer en local

```bash
npm install
npm run dev      # http://localhost:5173 — les appels /api échouent sans les fonctions, c’est normal
npm run build    # tsc + vite, doit passer sans erreur
```

Avec des comptes de test, sans base de données ni clé réelle :

```bash
(cd functions/packages/site/api && npm install)
npm run build && npm run local   # http://localhost:4173 — base en mémoire, e-mails dans local-outbox.log
```

Un pro de test s'inscrit sur `/pros` puis ouvre le lien « Activez votre compte » de `local-outbox.log` ; un client
fait une demande sur `/demande` puis ouvre son lien `/ma-demande`. L'admin local répond à la clé
`local-admin-key-0123456789abcdef`, valable seulement sur cette machine. Rien ne part : ni e-mail, ni paiement.

## Mise en ligne (une fois)

1. **Domaine** `youseed.eu` (enregistré chez Infomaniak ; déposer la marque à l’OBPI/BOIP).
2. **MongoDB** : DigitalOcean → Databases → créer un cluster MongoDB nommé `youseed-db`, avec la base `youseed` (DigitalOcean crée lui-même l’utilisateur de l’app). L’app spec (`databases`) le rattache : `MONGODB_URI` se remplit seul et l’app est ajoutée aux *trusted sources*. Ne pas passer le certificat (`${db.CA_CERT}`) aux fonctions : sa valeur multi-ligne fait échouer le build distant (« Unexpected end of JSON input ») et la connexion TLS fonctionne sans lui.
3. **SendGrid** : authentifier `youseed.eu` (SPF, DKIM, DMARC). Un seul expéditeur : `youssef.seddiki@youseed.eu`
   (la boîte doit exister : les réponses y arrivent). `prospects.dailyCap` vise 85 % du forfait SendGrid du mois (`EMAIL_MONTHLY_BUDGET`, 42 500 sur un forfait de
   50 000), étalés sur les jours ouvrables restants ; `PROSPECT_DAILY_CAP` reste un plafond dur s’il est fixé ;
   surveiller rebonds et désinscriptions ; si les plaintes montent, passer la prospection seule sur un sous-domaine
   (`PROSPECT_FROM=youssef@contact.youseed.eu`). Activer l’Event Webhook vers
   `https://youseed.eu/api/site/api/sendgrid/events?token=SENDGRID_EVENTS_TOKEN` (delivered, bounce, dropped,
   spam report, unsubscribe) : « delivered » alimente le statut de remise dans le CRM.
4. **Stripe** : compte belge, Bancontact + cartes activés ; webhook `https://youseed.eu/api/shop/webhook`
   (événements `checkout.session.completed`, `checkout.session.async_payment_succeeded`).
   Pour démarrer, YouSeed utilise le compte « seddiki.work », partagé avec XVI Calisthenics et Niuly : chaque
   webhook y reçoit les paiements des autres projets. Les sessions YouSeed portent `metadata.app = 'youseed'` et
   le webhook ignore les autres. Clé : une clé restreinte « youseed » (Checkout Sessions + Invoices en écriture).
   Passer sur un compte YouSeed dédié dès que la société existe.
5. **DigitalOcean** : App → Settings → App Spec → coller `.do/app.yaml` ; saisir les variables (`.env.example`)
   sur le composant `api`, scope Run Time.
6. **/admin** : se connecter avec `ADMIN_KEY`, puis Réglages → une clé par automatisation (`github-action`,
   `agent-prospection`, `agent-clients`, `agent-marches`, `agent-reponses`, `agent-rapport`).
   Réglages → « Copie des e-mails » : une adresse y reçoit une copie de tout ce qui part (copie cachée ; pour un
   e-mail qui contient un lien privé — connexion, page du client — une copie à part, lien masqué). Vide = pas de copie.
7. **GitHub** → Settings → Secrets → Actions : `YOUSEED_URL` = `https://youseed.eu`, `YOUSEED_AGENT_KEY`.
8. **Tâches planifiées Claude** : les cinq fichiers de `docs/agents/` (horaires et clés dans `docs/agents/README.md`).
   L’agent de réponses a besoin du connecteur Gmail sur la boîte qui reçoit `youssef.seddiki@youseed.eu`.
9. Compléter les `[crochets]` des pages légales et `COMPANY_LEGAL`.
10. L’image de partage est `public/og.png` (1200 × 630, déclarée dans `index.html`) : la refaire si le slogan change.

`deploy_on_push` redéploie le contenu, pas la structure : si `.do/app.yaml` change (composant, variable), réappliquer
le spec à la main.
