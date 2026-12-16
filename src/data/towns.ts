import type { Translatable } from '../i18n/types'

/**
 * The main municipalities of each Belgian province, shown on the trade-and-province pages (/secteurs/:slug/:region)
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
}
