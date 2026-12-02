# Cette semaine (30 novembre – 6 décembre 2026)

Objectif : que le site tourne en ligne et que la chauffe du domaine d'envoi commence. La prospection automatique
ne démarre qu'après 2 à 3 semaines de chauffe.

## 1. Société et légal (bloquant pour prospecter)
- [x] Numéro BCE : SEDDIKI.WORK, BE0798.906.846 (pages légales et `COMPANY_LEGAL`).
- [x] Adresse : Boulevard Louis Mettewie 42, boîte 14, 1080 Molenbeek-Saint-Jean.
- [ ] Demander au comptable : facturer 21 % de TVA aux pros ? (si oui : `STRIPE_AUTOMATIC_TAX=true`).
- [ ] Lui demander aussi, pour les pros d'un autre pays de l'UE : autoliquidation via Stripe Tax (immatriculation belge à déclarer dans Stripe) et relevé intracommunautaire. Détail dans `docs/strategie.md`, « Ouvrir un pays ».

## 2. Domaine et e-mails (à lancer en premier : c'est le plus long)
- [ ] Domaine `youseed.eu` acheté, boîte `youssef.seddiki@youseed.eu` créée.
- [ ] SendGrid : authentifier le domaine (SPF, DKIM, DMARC).
- [ ] SendGrid : Event Webhook vers `/api/site/api/sendgrid/events?token=…`.
- [ ] Démarrer la chauffe : `PROSPECT_DAILY_CAP=10`.

## 3. Stripe (compte seddiki.work pour démarrer)
- [x] Webhook YouSeed créé (`we_1Uf2inL08qaa5VZhnK4puGPN`), paiements des autres projets ignorés.
- [ ] Dashboard → Développeurs → Clés API → clé restreinte « youseed » (Checkout Sessions + Invoices en écriture).
- [ ] Vérifier que le webhook de XVI Calisthenics ignore les paiements YouSeed.

## 4. Mise en ligne
- [ ] MongoDB : créer le cluster `youseed-db` (base `youseed`, utilisateur `youseed`) ; l’app spec fait le reste.
- [ ] DigitalOcean : coller `.do/app.yaml`, saisir les variables (`.env.example`), dont
      `STRIPE_SECRET_KEY` et `STRIPE_WEBHOOK_SECRET`.
- [ ] `/admin` : se connecter avec `ADMIN_KEY`, créer les clés des agents.
- [ ] GitHub → Secrets : `YOUSEED_URL`, `YOUSEED_AGENT_KEY`.
- [ ] Test de bout en bout : une demande, une inscription de pro, une recharge Stripe réelle.

## 5. Recherche (possible dès maintenant, sans rien envoyer)
- [ ] Lister les pros des 9 marchés par province, adresses génériques seulement (les pros d’abord, les clients ensuite).
- [ ] Lister les syndics et entreprises avec flotte à cibler.

## 6. À confirmer (marchés récurrents : nettoyage, jardins, traiteur — ouverts le 30 novembre)
- [ ] Choix par défaut : le devis porte sur une année de contrat, commission de 5 % une fois. D’accord ?
- [ ] Prix du contact des 6 nouveaux marchés (10 à 35 €) : valeurs de départ, à ajuster.
- [ ] La plateforme génère-t-elle le contrat entre l'entreprise et le fournisseur ?
