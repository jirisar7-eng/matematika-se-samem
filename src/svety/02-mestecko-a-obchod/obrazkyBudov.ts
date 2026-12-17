import type { ImageSourcePropType } from 'react-native';

// Jedna scena mestecka: pozadi s ulici a namestim a 9 budov x 4 stupne
// opravy jako pruhledne vyrezy na pevnych pozicich. Stejny motiv a budovy
// jako prototyp karet, generovane ve stylu Sama, bez textu a cisel.
export const POZADI_MESTECKA = require('../../../assets/mestecko-scena/pozadi.webp');
// Pozice budov ve scene: stred x, zakladna y a sirka, vse v % sceny.
export const POZICE_BUDOV: Record<string, { x: number; y: number; sirka: number }> = {
  'brana-z-lesa': { x: 18, y: 72, sirka: 31 },
  'dilna-stavitelu': { x: 83, y: 74, sirka: 31 },
  'ulice-sta-cisel': { x: 15, y: 53, sirka: 27 },
  'trznice-s-vezou': { x: 86, y: 56, sirka: 27 },
  'mericsky-dum': { x: 19, y: 41, sirka: 23 },
  'obchudek': { x: 80, y: 43, sirka: 23 },
  'pekarna': { x: 26, y: 32, sirka: 19 },
  'slavnostni-radnice': { x: 73, y: 33, sirka: 19 },
  'samuv-obchod': { x: 49, y: 25, sirka: 17 },
};
export const OBRAZKY_BUDOV: Record<string, ImageSourcePropType[]> = {
  'brana-z-lesa': [
    require('../../../assets/mestecko-scena/01-brana-z-lesa-0.webp'),
    require('../../../assets/mestecko-scena/01-brana-z-lesa-1.webp'),
    require('../../../assets/mestecko-scena/01-brana-z-lesa-2.webp'),
    require('../../../assets/mestecko-scena/01-brana-z-lesa-3.webp'),
  ],
  'dilna-stavitelu': [
    require('../../../assets/mestecko-scena/02-dilna-stavitelu-0.webp'),
    require('../../../assets/mestecko-scena/02-dilna-stavitelu-1.webp'),
    require('../../../assets/mestecko-scena/02-dilna-stavitelu-2.webp'),
    require('../../../assets/mestecko-scena/02-dilna-stavitelu-3.webp'),
  ],
  'ulice-sta-cisel': [
    require('../../../assets/mestecko-scena/03-ulice-sta-cisel-0.webp'),
    require('../../../assets/mestecko-scena/03-ulice-sta-cisel-1.webp'),
    require('../../../assets/mestecko-scena/03-ulice-sta-cisel-2.webp'),
    require('../../../assets/mestecko-scena/03-ulice-sta-cisel-3.webp'),
  ],
  'trznice-s-vezou': [
    require('../../../assets/mestecko-scena/04-trznice-s-vezou-0.webp'),
    require('../../../assets/mestecko-scena/04-trznice-s-vezou-1.webp'),
    require('../../../assets/mestecko-scena/04-trznice-s-vezou-2.webp'),
    require('../../../assets/mestecko-scena/04-trznice-s-vezou-3.webp'),
  ],
  'mericsky-dum': [
    require('../../../assets/mestecko-scena/05-mericsky-dum-0.webp'),
    require('../../../assets/mestecko-scena/05-mericsky-dum-1.webp'),
    require('../../../assets/mestecko-scena/05-mericsky-dum-2.webp'),
    require('../../../assets/mestecko-scena/05-mericsky-dum-3.webp'),
  ],
  'obchudek': [
    require('../../../assets/mestecko-scena/06-obchudek-0.webp'),
    require('../../../assets/mestecko-scena/06-obchudek-1.webp'),
    require('../../../assets/mestecko-scena/06-obchudek-2.webp'),
    require('../../../assets/mestecko-scena/06-obchudek-3.webp'),
  ],
  'pekarna': [
    require('../../../assets/mestecko-scena/07-pekarna-0.webp'),
    require('../../../assets/mestecko-scena/07-pekarna-1.webp'),
    require('../../../assets/mestecko-scena/07-pekarna-2.webp'),
    require('../../../assets/mestecko-scena/07-pekarna-3.webp'),
  ],
  'slavnostni-radnice': [
    require('../../../assets/mestecko-scena/08-slavnostni-radnice-0.webp'),
    require('../../../assets/mestecko-scena/08-slavnostni-radnice-1.webp'),
    require('../../../assets/mestecko-scena/08-slavnostni-radnice-2.webp'),
    require('../../../assets/mestecko-scena/08-slavnostni-radnice-3.webp'),
  ],
  'samuv-obchod': [
    require('../../../assets/mestecko-scena/09-samuv-obchod-0.webp'),
    require('../../../assets/mestecko-scena/09-samuv-obchod-1.webp'),
    require('../../../assets/mestecko-scena/09-samuv-obchod-2.webp'),
    require('../../../assets/mestecko-scena/09-samuv-obchod-3.webp'),
  ],
};
