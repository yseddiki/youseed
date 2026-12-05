# Appel vocal aux pros (ElevenLabs)

Le site appelle un pro quand une demande lui est **attribuée automatiquement** (`functions/packages/site/api/calls.js`),
seulement s’il a coché « M’appeler » dans son espace pro, en semaine de 9 h à 18 h, une fois par jour au plus.
L’e-mail part de toute façon : l’appel ne fait que prévenir.

## À faire une fois (Youssef)

1. Compte **ElevenLabs** (offre avec agents conversationnels) et compte **Twilio** avec un numéro belge.
2. Dans ElevenLabs → Agents : importer le numéro Twilio (Phone numbers), puis créer l’agent ci-dessous.
3. Noter trois valeurs : la clé API ElevenLabs, l’ID de l’agent, l’ID du numéro importé.
4. Me le dire : j’ajoute `ELEVENLABS_API_KEY`, `ELEVENLABS_AGENT_ID`, `ELEVENLABS_PHONE_NUMBER_ID` dans
   `functions/project.yml` et `.do/app.yaml` **au moment où tu les colles** dans DigitalOcean (une variable déclarée
   sans valeur fait échouer le déploiement).

## L’agent

Variables envoyées par le site à chaque appel : `{{company}}`, `{{request_title}}`, `{{sector}}`, `{{region}}`,
`{{language}}` (fr, nl ou en). Jamais le nom ni les coordonnées du client.

**Premier message** (obligatoire, l’IA se présente comme une IA — règlement européen sur l’IA, art. 50) :

> Bonjour, ici l’assistant vocal de YouSeed — je suis une intelligence artificielle. J’appelle {{company}} :
> une nouvelle demande vient de vous être attribuée, « {{request_title}} ». Vous avez deux minutes ?

**Instructions de l’agent** (prompt système) :

> Tu es l’assistant vocal de YouSeed, une plateforme belge qui met en relation des clients et des professionnels.
> Tu appelles un professionnel inscrit, qui a demandé à être appelé quand une demande lui est attribuée.
> Tu dis d’emblée que tu es une intelligence artificielle. Tu vouvoies. Tu parles la langue {{language}}.
>
> Ton seul but : prévenir qu’une demande l’attend dans son espace pro sur youseed.eu, et qu’il a reçu le détail par
> e-mail. Tu peux lire le titre de la demande et la région ({{region}}). Tu ne connais ni le nom, ni le téléphone, ni
> l’adresse du client, et tu ne promets rien sur le client.
>
> Si on te demande : le contact a été débité de son solde (ou pris sur ses contacts offerts) ; il peut le signaler
> depuis son espace pro sous 7 jours si la demande est hors sujet ; il peut désactiver ces appels dans son espace pro
> (« M’appeler quand une demande m’est attribuée »). Pour tout le reste : « Écrivez-nous depuis la page Contact du
> site. » YouSeed n’a pas de service téléphonique.
>
> Si la personne ne veut plus être appelée, tu dis que c’est noté et qu’elle peut décocher l’option dans son espace
> pro, puis tu raccroches poliment. Appel court : moins d’une minute.
