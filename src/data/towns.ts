import type { Translatable } from '../i18n/types'

/**
 * The main municipalities of each Belgian province and French region, shown on the trade-and-province pages (/secteurs/:slug/:region)
 * so that a visitor (and a search engine) sees which places the page covers. Front only: the catalogue
 * (sectors.ts / catalog.js) does not need them. Bilingual names where both are in use.
 */
const two = (fr: string, nl: string, en = fr): Translatable => ({ fr, nl, en })

export const TOWNS: Record<string, Translatable[]> = {
  bruxelles: [
    two('Bruxelles-Ville', 'Brussel-Stad', 'City of Brussels'), 'Anderlecht', two('Auderghem', 'Oudergem'), two('Berchem-Sainte-Agathe', 'Sint-Agatha-Berchem'),
    'Etterbeek', 'Evere', two('Forest', 'Vorst'), 'Ganshoren', two('Ixelles', 'Elsene'), 'Jette', 'Koekelberg',
    two('Molenbeek-Saint-Jean', 'Sint-Jans-Molenbeek'), two('Saint-Gilles', 'Sint-Gillis'), two('Saint-Josse-ten-Noode', 'Sint-Joost-ten-Node'),
    two('Schaerbeek', 'Schaarbeek'), two('Uccle', 'Ukkel'), two('Watermael-Boitsfort', 'Watermaal-Bosvoorde'),
    two('Woluwe-Saint-Lambert', 'Sint-Lambrechts-Woluwe'), two('Woluwe-Saint-Pierre', 'Sint-Pieters-Woluwe'),
  ],
  'brabant-wallon': ['Wavre', two('Nivelles', 'Nijvel'), 'Ottignies-Louvain-la-Neuve', 'Braine-l’Alleud', 'Waterloo', 'Rixensart', 'Tubize', 'Jodoigne', 'La Hulpe', 'Genappe'],
  hainaut: ['Charleroi', two('Mons', 'Bergen'), two('Tournai', 'Doornik'), 'La Louvière', two('Mouscron', 'Moeskroen'), two('Ath', 'Aat'), 'Binche', two('Soignies', 'Zinnik'), 'Châtelet', two('Enghien', 'Edingen')],
  liege: [two('Liège', 'Luik'), 'Verviers', 'Seraing', 'Herstal', two('Huy', 'Hoei'), 'Spa', two('Waremme', 'Borgworm'), 'Eupen', 'Ans', two('Visé', 'Wezet')],
  luxembourg: [two('Arlon', 'Aarlen'), 'Marche-en-Famenne', two('Bastogne', 'Bastenaken'), 'Libramont-Chevigny', 'Virton', 'Bouillon', 'Durbuy', 'Neufchâteau', 'Aubange'],
  namur: [two('Namur', 'Namen'), 'Dinant', two('Gembloux', 'Gembloers'), 'Andenne', 'Ciney', 'Philippeville', 'Couvin', 'Sambreville', 'Jambes'],
  'vlaams-brabant': [two('Louvain', 'Leuven', 'Leuven'), 'Vilvoorde', two('Hal', 'Halle', 'Halle'), 'Zaventem', two('Tirlemont', 'Tienen', 'Tienen'), 'Aarschot', 'Dilbeek', 'Grimbergen', 'Asse'],
  antwerpen: [two('Anvers', 'Antwerpen', 'Antwerp'), two('Malines', 'Mechelen', 'Mechelen'), 'Turnhout', two('Lierre', 'Lier', 'Lier'), 'Mol', 'Geel', 'Herentals', 'Boom', 'Brasschaat'],
  limburg: ['Hasselt', 'Genk', two('Saint-Trond', 'Sint-Truiden', 'Sint-Truiden'), two('Tongres', 'Tongeren', 'Tongeren'), 'Beringen', 'Lommel', 'Maasmechelen', 'Bilzen'],
  'oost-vlaanderen': [two('Gand', 'Gent', 'Ghent'), two('Alost', 'Aalst', 'Aalst'), 'Sint-Niklaas', two('Termonde', 'Dendermonde', 'Dendermonde'), two('Audenarde', 'Oudenaarde', 'Oudenaarde'), two('Renaix', 'Ronse', 'Ronse'), 'Eeklo', 'Lokeren', 'Ninove'],
  'west-vlaanderen': [two('Bruges', 'Brugge', 'Bruges'), two('Courtrai', 'Kortrijk', 'Kortrijk'), two('Ostende', 'Oostende', 'Ostend'), two('Roulers', 'Roeselare', 'Roeselare'), two('Ypres', 'Ieper', 'Ypres'), 'Waregem', 'Knokke-Heist', two('Menin', 'Menen', 'Menen'), 'Poperinge'],
  // France: the largest cities of each metropolitan region (INSEE), one name in every language.
  'fr-ile-de-france': ['Paris', 'Boulogne-Billancourt', 'Saint-Denis', 'Argenteuil', 'Montreuil', 'Nanterre', 'Versailles', 'Créteil', 'Vitry-sur-Seine', 'Cergy'],
  'fr-auvergne-rhone-alpes': ['Lyon', 'Saint-Étienne', 'Grenoble', 'Villeurbanne', 'Clermont-Ferrand', 'Annecy', 'Valence', 'Chambéry', 'Vénissieux', 'Bourg-en-Bresse'],
  'fr-bourgogne-franche-comte': ['Dijon', 'Besançon', 'Belfort', 'Chalon-sur-Saône', 'Auxerre', 'Mâcon', 'Nevers', 'Montbéliard', 'Sens', 'Dole'],
  'fr-bretagne': ['Rennes', 'Brest', 'Quimper', 'Lorient', 'Vannes', 'Saint-Malo', 'Saint-Brieuc', 'Lanester', 'Fougères', 'Lannion'],
  'fr-centre-val-de-loire': ['Tours', 'Orléans', 'Bourges', 'Blois', 'Chartres', 'Châteauroux', 'Joué-lès-Tours', 'Dreux', 'Vierzon', 'Olivet'],
  'fr-corse': ['Ajaccio', 'Bastia', 'Porto-Vecchio', 'Borgo', 'Corte', 'Calvi', 'Biguglia'],
  'fr-grand-est': ['Strasbourg', 'Reims', 'Metz', 'Mulhouse', 'Nancy', 'Colmar', 'Troyes', 'Charleville-Mézières', 'Châlons-en-Champagne', 'Épinal'],
  'fr-hauts-de-france': ['Lille', 'Amiens', 'Roubaix', 'Tourcoing', 'Dunkerque', 'Calais', 'Villeneuve-d’Ascq', 'Saint-Quentin', 'Beauvais', 'Valenciennes'],
  'fr-normandie': ['Le Havre', 'Rouen', 'Caen', 'Cherbourg-en-Cotentin', 'Évreux', 'Dieppe', 'Saint-Étienne-du-Rouvray', 'Alençon', 'Lisieux', 'Saint-Lô'],
  'fr-nouvelle-aquitaine': ['Bordeaux', 'Limoges', 'Poitiers', 'Pau', 'La Rochelle', 'Mérignac', 'Pessac', 'Bayonne', 'Angoulême', 'Niort'],
  'fr-occitanie': ['Toulouse', 'Montpellier', 'Nîmes', 'Perpignan', 'Béziers', 'Montauban', 'Narbonne', 'Albi', 'Carcassonne', 'Tarbes'],
  'fr-pays-de-la-loire': ['Nantes', 'Angers', 'Le Mans', 'Saint-Nazaire', 'Cholet', 'La Roche-sur-Yon', 'Laval', 'Saint-Herblain', 'Rezé', 'Saumur'],
  'fr-provence-alpes-cote-d-azur': ['Marseille', 'Nice', 'Toulon', 'Aix-en-Provence', 'Avignon', 'Antibes', 'Cannes', 'La Seyne-sur-Mer', 'Hyères', 'Fréjus'],
}
