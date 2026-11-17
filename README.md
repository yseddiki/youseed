# YouSeed

> On sème ta demande, on fait pousser les bonnes connexions.

Plateforme belge de mise en relation : un demandeur décrit son besoin, YouSeed le transmet à **trois pros maximum**
de son secteur et de sa province ; le pro paie le contact depuis un solde prépayé. Lancement sur trois marchés à
gros tickets : **pompes à chaleur**, **bornes de recharge**, **toiture** (voir `docs/strategie.md`).

Même architecture que XVI Calisthenics (branche `redesign`) : Vite + React + TypeScript, CSS Modules, i18n maison
FR/NL/EN, fonctions DigitalOcean (Node 22, CommonJS), MongoDB managé, SendGrid, Stripe, agents planifiés Claude.

## Ce qui tourne tout seul

| Étape | Où | Humain ? |
|---|---|---|
| Demande reçue → 3 pros choisis, débités, prévenus par e-mail ; le demandeur reçoit leurs noms | `requests.js` → `matching.js` | Non |
| Pro s’inscrit → lien d’activation → 2 contacts offerts → reçoit aussitôt les demandes en attente | `partners.js` | Non |
| Pro recharge son solde (Stripe Checkout, facture) → webhook crédite → demandes en attente relancées | `partners.js` + `shop/webhook` | Non |
| Faux contact signalé sous 7 jours → recrédité (quota 20 %/mois) | `partners.js` `dispute` | Seulement au-delà du quota |
| Prospection : l’agent trouve des entreprises là où il manque des pros, l’API envoie 2 e-mails max | `docs/agents/prospection.md` + `prospects.js` | Non |
| Prospection des clients pros : syndics et entreprises (flottes, bâtiments) invités à décrire un chantier | `docs/agents/prospection-clients.md` + `prospects.js` | Non |
| Adresses invalides et plaintes spam → liste d’opposition automatique (webhook SendGrid) | `prospects.js` `sendgridEvents` | Non |
| Veille des marchés publics → transmis aux pros | `docs/agents/marches-publics.md` | Non |
| Relance quotidienne des demandes + envoi des e-mails dus | `.github/workflows/daily.yml` | Non |

## Structure

```
src/
  brand/Logo.tsx            logo (Y qui germe) — voir docs/brand/BRAND.md
  data/sectors.ts           secteurs, services, provinces, prix, packs  ⟷ functions/.../catalog.js
  i18n/                     dictionnaire FR / NL / EN (FR par défaut)
  pages/                    accueil, /demande, /pros, /secteurs/:slug, /espace-pro, /admin, légal
functions/packages/
  site/api/                 une fonction routée par chemin (/api/site/api/…)
    requests.js matching.js partners.js prospects.js admin.js mail.js catalog.js
  shop/webhook/             webhook Stripe (web: raw)
docs/
  brand/BRAND.md            identité de marque
  agents/*.md               prompts des tâches planifiées
  strategie.md              modèle, secteurs, chiffres, juridique
.claude/skills/youseed-brand  skill de marque pour les prochaines sessions Claude
```

## API (`/api/site/api`)

Public : `POST /requests`, `POST /pros/signup`, `POST /pros/login`, `POST /pros/session`, `POST /unsubscribe`.
Pro connecté (`Bearer ysp_…`) : `GET /pros/me`, `POST /pros/settings`, `POST /pros/dispute`, `POST /pros/checkout`, `POST /pros/logout`.
Agents (`Bearer ysk_…` ou `ADMIN_KEY`) : `GET /admin/overview`, `GET /admin/insights`, `GET /admin/requests`,
`POST /admin/requests/ingest`, `POST /admin/requests/rematch`, `GET /admin/prospects`, `POST /admin/prospects/ingest`,
`POST /admin/prospects/send-due`, `POST /admin/prospects/replied`, `POST /admin/suppressions`, `GET /admin/partners`.
Admin seulement (`ADMIN_KEY`) : argent et accès — `POST /admin/partners/update`, litiges, clés, spam.

## Démarrer en local

```bash
npm install
npm run dev      # http://localhost:5173 — les appels /api échouent sans les fonctions, c’est normal
npm run build    # tsc + vite, doit passer sans erreur
```

## Mise en ligne (une fois)

1. **Domaine** `youseed.be` (vérifier la disponibilité et déposer la marque à l’OBPI/BOIP).
2. **MongoDB** : cluster DigitalOcean, utilisateur dédié, base `youseed`, autoriser l’app dans *trusted sources*.
3. **SendGrid** : authentifier `youseed.be` (SPF, DKIM, DMARC). Expéditeurs : `hello@youseed.be` (e-mails du
   service) et `youssef.seddiki@youseed.be` (prospection, signée par Youssef). Chauffer le domaine 2 à 3
   semaines (`PROSPECT_DAILY_CAP` 10 → 20 → 40) ; si les plaintes montent, passer la prospection sur un
   sous-domaine (`youssef@contact.youseed.be`). Activer l’Event Webhook vers
   `https://youseed.be/api/site/api/sendgrid/events?token=SENDGRID_EVENTS_TOKEN` (bounce, dropped, spam report, unsubscribe).
4. **Stripe** : compte belge, Bancontact + cartes activés ; webhook `https://youseed.be/api/shop/webhook`
   (événements `checkout.session.completed`, `checkout.session.async_payment_succeeded`).
5. **DigitalOcean** : App → Settings → App Spec → coller `.do/app.yaml` ; saisir les variables (`.env.example`)
   sur le composant `api`, scope Run Time.
6. **/admin** : se connecter avec `ADMIN_KEY`, créer deux clés agents (`github-action`, `agent-prospection`).
7. **GitHub** → Settings → Secrets → Actions : `YOUSEED_URL` = `https://youseed.be`, `YOUSEED_AGENT_KEY`.
8. **Tâches planifiées Claude** : `docs/agents/prospection.md` (pros), `docs/agents/prospection-clients.md`
   (syndics, entreprises) et `docs/agents/marches-publics.md`.
9. Compléter les `[crochets]` des pages légales et `COMPANY_LEGAL`.

`deploy_on_push` redéploie le contenu, pas la structure : si `.do/app.yaml` change (composant, variable), réappliquer
le spec à la main.
