# Les agents de YouSeed

Tout ce qui écrit un e-mail au nom de YouSeed passe par l’API : **un seul compte d’envoi**
(`youssef.seddiki@youseed.eu`, variable `SENDGRID_FROM`), des modèles validés, la liste d’opposition vérifiée à
chaque envoi, et une ligne dans le journal du CRM (`/admin` → E-mails). Aucun agent n’a d’accès direct à une boîte
d’envoi ni à l’argent.

| Agent | Fichier | Quand | Ce qui part de ton adresse |
|---|---|---|---|
| Prospection des pros | `prospection.md` | tous les jours, 6 h 40 | 2 e-mails au plus par entreprise (modèle `prospectOutreach`) |
| Prospection des clients pros | `prospection-clients.md` | mardi et jeudi, 6 h 50 | 2 e-mails au plus par syndic ou entreprise (modèle `clientOutreach`) |
| Veille des marchés publics | `marches-publics.md` | lundi, mercredi, vendredi, 7 h 10 | l’avis aux pros concernés (modèle `partnerLead`) |
| Réponses | `reponses.md` | jours ouvrables, 8 h 30 et 14 h | les réponses aux messages reçus — en brouillon à valider, ou envoyées seules si tu l’actives dans Réglages |
| Rapport de la semaine | `rapport-hebdo.md` | lundi, 7 h 30 | un e-mail, à toi seul |
| Réseaux sociaux | `reseaux.md` | lundi et jeudi, 7 h | rien : un brouillon Instagram + Facebook dans Metricool, que tu relis et programmes |
| Instagram à la demande | `instagram.md` + `.claude/skills/ig-*` | quand Youssef lance `/ig-reel`, `/ig-caption`, `/ig-reply` ou `/ig-profile` | rien : du texte à relire, à coller ou à mettre en brouillon dans Metricool |
| Suivi des pros (sans IA) | `.github/workflows/daily.yml` → `nurture.js` | tous les jours, 7 h 17 | rappel d’activation (une fois), demandes en attente quand le solde est vide (tous les 14 jours au plus) |
| Mise en relation (sans IA) | `matching.js`, à chaque demande | en continu | le projet aux 3 pros (sans coordonnées), leurs noms et le lien de sa page privée au demandeur |
| Conversations et devis (sans IA) | `threads.js`, à chaque message | en continu | « X t’a écrit », « Réponse du client », devis, puis les coordonnées des deux côtés à l’acceptation |

Les appels exacts de chaque agent sont dans `api.md`. `npm run test:agents` les rejoue tous sur une base de test
(MongoDB local, SendGrid simulé) : à lancer après toute modification de l’API.

## Mettre un agent en route

1. `/admin` → Réglages → Clés agents : une clé par agent (`agent-prospection`, `agent-clients`, `agent-marches`,
   `agent-reponses`, `agent-rapport`, `agent-reseaux`), plus `github-action` pour l’Action GitHub.
2. Créer la tâche planifiée Claude : coller le fichier (la partie sous le trait), attacher ce repo, mettre la clé
   dans `YOUSEED_AGENT_KEY`, activer la recherche web pour les trois agents qui cherchent sur le web, et le
   connecteur Gmail pour l’agent de réponses.
3. Vérifier le lendemain dans `/admin` → E-mails ce qui est parti, et dans Réglages la date de dernière
   utilisation de chaque clé.

## Ce qu’un agent ne peut pas faire

- Écrire à une adresse nominative ou à un particulier pour prospecter : `prospects.js` refuse.
- Écrire une troisième fois à un prospect qui n’a pas répondu : `crm.js` (`emailRule`) refuse, même pour l’admin.
- Écrire à une adresse de la liste d’opposition.
- Lire une conversation entre un pro et un client, ou donner à l’un le téléphone ou l’e-mail de l’autre : ils ne
  s’échangent qu’à l’acceptation d’un devis sur la plateforme.
- Annuler ou solder une commission.
- Envoyer une réponse libre sans validation, sauf si Réglages → Réponses de l’agent est sur « Envoi automatique »
  **et** que le contact nous a écrit dans les 30 jours, une fois par 24 heures, dans la limite de
  `AGENT_REPLY_DAILY_CAP` par jour.
- Toucher un solde, valider un litige, créer ou révoquer une clé, changer un réglage : routes `ADMIN_ROUTES`.
