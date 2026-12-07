# Instagram — règles communes aux commandes `/ig-*`

Quatre commandes, dans `.claude/skills/` : `/ig-reel` (script de Reel), `/ig-caption` (légende),
`/ig-reply` (réponses aux commentaires), `/ig-profile` (audit du profil). Elles **écrivent du texte, rien
d’autre** : aucune ne se connecte à Instagram, aucune ne demande d’identifiant, aucune ne publie. Youssef relit,
puis programme lui-même dans Metricool (marque `youseed.eu`, blogId `8602554`) ou colle le texte dans
l’application. Si on dépose quelque chose dans Metricool, c’est toujours avec `draft: true`.

Adapté de [instagram-agent-skill](https://github.com/Jakeschincariol/instagram-agent-skill) de Jake
Schincariol (licence MIT, texte ci-dessous). On n’a gardé que les quatre commandes utiles, sans leurs scripts
Python, et on a ajouté les règles de YouSeed. Les forks qui publient pour toi (PostZen et autres) demandent le
mot de passe Instagram : on ne les utilise pas, Metricool passe déjà par l’API officielle de Meta.

## Ce qu’on écrit toujours

- **En anglais** (comme `reseaux.md`). Une version française seulement si Youssef la demande.
- Le ton du brand book (`docs/brand/BRAND.md`) : direct, chaleureux, des chiffres, une seule image végétale au
  plus. Pas de superlatifs, pas de « revolutionize », pas de suite d’emojis 🌱🌱🌱.
- Des faits vrais. Un chiffre vient de l’API (`/admin/social/*`, `GET /network`) ou de Youssef ; sinon on laisse
  `{{chiffre}}` et on le signale. Un chiffre de demandes ou une ligne du jardin ne s’affiche qu’à partir de 3.

## Ce qu’on n’écrit jamais

| Interdit | À la place |
|---|---|
| « three pros » / « ten pros » tout court | « **up to** three pros », « up to ten pros » (plante express) |
| « refund », « refunded », « money back » | rien : on ne parle pas de remboursement |
| un délai promis (« in 24 h », « within a day ») | « pros in your area get your request » |
| « best pros first », « top-rated pros first » | rien : l’ordre ne se vend pas comme une qualité |
| « we’ll call you », « a pro will phone you » | le client écrit et reçoit des devis sur la plateforme |
| « free » pour les pros sans précision | « free to join, your first 2 contacts are on us » |
| le nom, le logo, le compte ou la photo d’un pro, d’une entreprise ou d’un client | des chiffres agrégés par pays ou par métier |
| une ville, une adresse, la description d’une demande réelle | un cas inventé et dit comme tel (« Say your boiler stops in January… ») |
| un téléphone ou un e-mail, même pour « aider » | « Post your request on youseed.eu, link in bio » |
| un faux avis, un faux client, une fausse statistique | `{{chiffre}}` à compléter par Youssef |

Pour le demandeur, c’est gratuit (« Posting your request is free »). Les contacts sont cachés des deux côtés
jusqu’à ce qu’un devis soit accepté et la commission réglée : on peut le dire (« Your number stays hidden until
you accept a quote »), jamais le contredire.

## Commentaires, DM, prospection

- On répond aux commentaires sous **nos** posts (`/ig-reply`). On ne commente pas chez les autres et on n’écrit
  pas de DM à froid : contacter un pro, c’est de la prospection, et elle passe uniquement par `prospects.js`.
- Un DM ne part que vers quelqu’un qui nous a écrit ou a commenté le mot demandé, à la main, par Youssef.
- On ne demande jamais d’avis à un client (règle des avis, `CLAUDE.md`).
- Rien de lié à CBRE, jamais.

## Licence de l’original

```
MIT License

Copyright (c) 2026 Jake Schincariol

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
