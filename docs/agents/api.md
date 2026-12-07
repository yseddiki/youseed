# Appels API des agents

Tous les appels qu’un agent peut faire, prêts à copier. Ils sont vérifiés de bout en bout par
`npm run test:agents` (vraie base MongoDB, SendGrid simulé : aucun e-mail ne part).

```bash
export YOUSEED_URL=https://youseed.eu
export YOUSEED_AGENT_KEY=ysk_…        # /admin → Réglages → Clés agents (une clé par agent)
api() { curl -fsS -X "$1" "$YOUSEED_URL/api/site/api$2" \
  -H "Authorization: Bearer $YOUSEED_AGENT_KEY" -H "Content-Type: application/json" ${3:+-d "$3"}; }
```

Réponses : `{ "ok": true, … }` ou `{ "ok": false, "code": "…" }`. Un `401` = clé absente, révoquée, ou route
réservée à l’admin. Les lectures (`GET`) prennent leurs filtres dans l’URL (`?status=queued`).

## Prospection des pros (`prospection.md`)

```bash
api GET  /admin/insights                       # cellules secteur × province, triées par gap
api GET  "/admin/crm/contacts?q=toits-dupont"  # déjà connu ? (pro, prospect, contact)
api GET  "/admin/prospects?status=queued&audience=pro"
api POST /admin/prospects/ingest '{"items":[{"company":"Toits Dupont","email":"info@toits-dupont.be",
  "website":"https://toits-dupont.be","phone":"+32 4 123 45 67","sector":"toiture","region":"liege","city":"Liège",
  "source":"https://toits-dupont.be/contact","via":"https://www.goudengids.be/..."}]}'
# Pas d’adresse générique sur le site, mais un numéro public : téléphone seul (liste d’appels de Youssef, jamais d’e-mail)
api POST /admin/prospects/ingest '{"items":[{"company":"Serrurerie Brux SRL","phone":"+32 2 123 45 67",
  "website":"https://serrurerie-brux.be","sector":"serrurerie","region":"bruxelles",
  "source":"https://serrurerie-brux.be/contact","via":"https://www.pagesdor.be/..."}]}'
api GET  "/admin/prospects/sources?days=7"     # rendement par source de noms (via) : added, callOnly, replied
api POST /admin/prospects/send-due '{}'        # envoie ce qui est dû, dans le plafond du jour
```

Résultat par ligne de `ingest` : `added`, `added_call_only` (téléphone seul : liste d’appels, aucun e-mail),
`duplicate`, `rejected:website_required` et `rejected:premium_number` (téléphone seul sans site, ou numéro surtaxé), `rejected:not_generic_address` (adresse nominative),
`rejected:suppressed` (liste d’opposition), `rejected:already_partner`, `rejected:invalid_choice` (secteur,
province ou segment inconnu), `rejected:invalid_email`. `send-due` répond `{ sent, errors }` ou
`{ sent: 0, skipped: "daily_cap" }`.

## Prospection des clients pros (`prospection-clients.md`)

```bash
api GET  /admin/insights                       # demandGap : des pros attendent des demandes
api POST /admin/prospects/ingest '{"items":[{"audience":"client","segment":"syndic",
  "company":"Syndic Meuse","email":"info@syndic-meuse.be","sector":"toiture","region":"liege",
  "source":"https://syndic-meuse.be/contact"}]}'   # segment : syndic | entreprise
api GET  "/admin/prospects?audience=client"
api POST /admin/prospects/send-due '{}'
```

## Marchés publics (`marches-publics.md`)

```bash
api POST /admin/requests/ingest '{"sector":"nettoyage","region":"liege",
  "title":"Nettoyage des bâtiments communaux","description":"Marché de services, 3 ans.",
  "buyer":"Ville de Liège","deadline":"2027-01-15","budget":"",
  "url":"https://www.publicprocurement.be/avis/123","locale":"fr"}'
api GET  /admin/requests
```

`url` doit commencer par `https://` ; le même avis renvoyé deux fois répond `duplicate: true`.

## Réponses (`reponses.md`)

```bash
api POST /admin/prospects/replied '{"email":"info@exemple.be"}'           # arrête la séquence
api POST /admin/suppressions      '{"email":"info@exemple.be","wholeDomain":true}'   # « ne m’écrivez plus »
api POST /admin/crm/notes  '{"email":"info@exemple.be","kind":"inbound","text":"Résumé du message reçu"}'
api POST /admin/crm/emails '{"to":"info@exemple.be","subject":"Re: YouSeed","body":"…","send":true}'
api POST /admin/crm/tasks  '{"email":"info@exemple.be","title":"Rappeler","dueAt":"2026-12-05"}'
api POST /admin/crm/tasks/done '{"id":"…"}'
api GET  "/admin/crm/contact?email=info@exemple.be"   # fiche et historique
api GET  /admin/crm/emails
api GET  /admin/crm/settings                           # agentReplies : draft | auto
```

`crm/emails` répond `status: "sent"` ou `status: "draft"` avec `held` = la raison : `approval_required`
(réglage sur « brouillon »), `no_inbound_message` (la personne n’a pas écrit dans les 30 jours),
`one_reply_per_day`, `daily_cap`. Un `400` = la règle `emailRule` interdit d’écrire à cette adresse
(prospect qui n’a pas répondu, liste d’opposition).

## Rapport et suivi (`rapport-hebdo.md`, Action GitHub)

```bash
api GET  /admin/overview                       # ?country=be, ?sector=toiture ; par pays : graines, pousses, plantes, fleurs (clients) et pros contactés, en discussion, actifs
api GET  /admin/crm/summary
api GET  "/admin/crm/board?audience=pro"       # ou audience=client
api GET  /admin/partners
api POST /admin/partners/invite '{"email":"info@exemple.be"}'   # prospect qui a dit oui : compte préparé + lien qui l’active en un clic
api POST /admin/report '{"subject":"Rapport de la semaine","body":"Paragraphe 1\n\nParagraphe 2"}'
api POST /admin/requests/rematch '{}'          # Action GitHub, 2 fois par jour
api POST /admin/nurture/send-due '{}'          # Action GitHub, tous les jours
```

## Analyse IA du prix (`analyse-prix.md`)

```
GET  /admin/analyses            # analyses payées à rédiger : { instructions, analyses: [{ id, language, formal, brief }] }
POST /admin/analyses/submit     # { id, text } : remet une analyse (200 à 4000 caractères) ; { id, kind: "quote", text } : remet un devis intelligent
```

## Réseaux sociaux (`reseaux.md`)

```bash
api POST /admin/social/weekly '{}'             # lundi : { post, week, carousel: [urls], milestone, garden, stats } ; post:false si semaine calme
api POST /admin/social/spotlight '{}'          # jeudi : un pays à tour de rôle ({"country":"fr"} pour le choisir) : { post, image, country, totals }
```

Chiffres agrégés par pays et par métier, rien d’autre. `garden` : graines (e-mails de prospection), pousses
(réponses), plantes (demandes), fleurs (devis), conversations et messages, nourrisseurs (pros actifs) sur 7 jours,
0 sous 3. Le site montre les mêmes chiffres en public (`GET /network`, gardé une heure, bloc « Le jardin de la
semaine » de l’accueil). Les images (`GET /social/card?id=&s=&sig=`, PNG 1080 × 1350)
sont publiques à leur adresse signée, que Metricool copie ; elles sont tirées d’un instantané (`social_posts`) figé
au moment du `POST`.

## Ce que la clé d’un agent ne peut pas appeler (401)

`/admin/partners/update`, `/admin/keys/*`, `/admin/crm/settings` (écriture), `/admin/crm/emails/send`,
`/admin/crm/emails/discard`, `/admin/deals`, `/admin/deals/update`, `/admin/thread`, `/admin/disputes*`,
`/admin/requests/spam`.

## Rendre les réponses entièrement automatiques

Par défaut, l’agent de réponses prépare des brouillons. Pour qu’il réponde seul : `/admin` → Réglages →
Réponses de l’agent → « Envoi automatique ». Les garde-fous restent : seulement vers quelqu’un qui a écrit dans
les 30 jours, une réponse par 24 heures et par contact, `AGENT_REPLY_DAILY_CAP` par jour.
