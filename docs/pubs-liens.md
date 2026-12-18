# Liens des pubs : arriver sur une demande déjà commencée

Une pub mène sur la page du métier, pas sur l'accueil. Le haut de la page `/secteurs/<métier>` est le
formulaire, déjà réglé sur ce métier : la personne coche ce qu'il lui faut et clique sur
« Recevoir mes devis » ; la demande s'ouvre avec le métier et le besoin remplis.

- **Métier seul** : `https://youseed.eu/secteurs/pompe-a-chaleur`
- **Métier + besoin déjà coché** : ajouter `?sv=<besoin>`, par ex.
  `https://youseed.eu/secteurs/plomberie?sv=fuite`
- **Une province belge** : `https://youseed.eu/secteurs/toiture/liege?sv=reparation` (la province suit
  jusque dans la demande).
- **Une région française** : `https://youseed.eu/secteurs/plomberie/fr-ile-de-france?sv=fuite` (treize régions
  de métropole, slug `fr-<région>` de `src/data/sectors.ts`, par ex. `fr-auvergne-rhone-alpes`).
- **Aller droit au formulaire complet** (pub très chaude, retargeting) :
  `https://youseed.eu/demande?s=plomberie&sv=fuite&q=Fuite%20sous%20l%E2%80%99%C3%A9vier`
  (`q` pré-remplit la description).
- Les paramètres `utm_*` peuvent s'ajouter, ils ne gênent rien ; le site ne les enregistre pas encore.

Règles de com (projet) : « jusqu'à trois devis », jamais « remboursé », pas de délai promis, pas de
« meilleurs pros d'abord », pas d'appel annoncé. Le visuel d'une pub montre le métier, jamais un pro
nommé ni son logo.

## Métiers et besoins (`sv`)

Source : `src/data/sectors.ts`. Toute modification du catalogue doit aussi aller dans
`functions/packages/site/api/catalog.js`.

| Métier | Page d'arrivée | Besoins (`sv`) |
|---|---|---|
| pompe-a-chaleur | `https://youseed.eu/secteurs/pompe-a-chaleur` | `pac-air-eau`, `pac-air-air`, `geothermie`, `chauffe-eau`, `hybride`, `chaudiere`, `ventilation`, `entretien` |
| bornes-de-recharge | `https://youseed.eu/secteurs/bornes-de-recharge` | `maison`, `entreprise`, `copropriete`, `public`, `charge-rapide`, `gestion-charge`, `depannage` |
| toiture | `https://youseed.eu/secteurs/toiture` | `renovation`, `reparation`, `isolation`, `toit-plat`, `zinguerie`, `charpente`, `fenetre-toit`, `demoussage`, `toiture-verte` |
| panneaux-solaires | `https://youseed.eu/secteurs/panneaux-solaires` | `panneaux`, `batterie`, `extension`, `entretien`, `toit-pro`, `carport`, `nettoyage` |
| chassis | `https://youseed.eu/secteurs/chassis` | `fenetres`, `porte`, `baie`, `vitrage`, `volets`, `porte-garage`, `veranda`, `reparation` |
| isolation-facade | `https://youseed.eu/secteurs/isolation-facade` | `murs-ext`, `murs-creux`, `sol`, `combles`, `facade`, `bardage`, `humidite`, `audit` |
| nettoyage | `https://youseed.eu/secteurs/nettoyage` | `bureaux`, `communs`, `vitres`, `apres-travaux`, `commerce`, `industriel`, `sols`, `desinfection` |
| jardin | `https://youseed.eu/secteurs/jardin` | `entretien`, `haies`, `amenagement`, `terrasse`, `abattage`, `pelouse`, `arrosage`, `deneigement`, `sapin` |
| traiteur | `https://youseed.eu/secteurs/traiteur` | `petit-dejeuner`, `lunch`, `fruits`, `evenement`, `patisserie`, `repas-chauds`, `boissons` |
| developpement-web | `https://youseed.eu/secteurs/developpement-web` | `site-vitrine`, `e-commerce`, `application`, `refonte`, `maintenance`, `seo`, `app-mobile` |
| serrurerie | `https://youseed.eu/secteurs/serrurerie` | `ouverture`, `cylindre`, `multipoint`, `porte-blindee`, `apres-effraction` |
| plomberie | `https://youseed.eu/secteurs/plomberie` | `fuite`, `debouchage`, `chauffe-eau`, `sanitaire`, `salle-de-bain`, `canalisation` |
| electricite | `https://youseed.eu/secteurs/electricite` | `panne`, `tableau`, `prises`, `conformite`, `renovation`, `domotique`, `illuminations` |
| chauffagiste | `https://youseed.eu/secteurs/chauffagiste` | `panne`, `entretien`, `remplacement`, `radiateurs`, `conversion` |
| demenagement | `https://youseed.eu/secteurs/demenagement` | `complet`, `transport`, `monte-meubles`, `emballage`, `garde-meubles`, `bureaux` |
