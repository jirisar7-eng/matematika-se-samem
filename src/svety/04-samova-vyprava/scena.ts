import type { ImageSourcePropType } from 'react-native';

// Graficka scena sveta 4 Samova vyprava: 10 zastavek po 3 misich
// (30 misi). Kazda zastavka ma ctyri vzhledy (0 cesta jeste nevede /
// rozbite, 1 po prvni misi, 2 po druhe, 3 hotova zastavka), takze
// kazda dokoncena mise viditelne posune vypravu dal. Mapa vypravy:
// cesta z udoli pres reku a les az na vrchol s pokladem. Vzhled je
// zamerne vyspelejsi a dobrodruznejsi nez svety 1-2 (expedice, mapa,
// tabor, most, hrad, observator), bez zdětinštěni; Sam zustava
// pruvodcem. Obrazky bez textu, cisel a pismen.
export interface PrvekSceny {
  id: string;
  nazevKlic: string;
  poradiMisi: number[];
  akcent: string;
  pozice: { x: number; y: number; sirka: number };
  obrazky: ImageSourcePropType[];
}

export const POZADI_VYPRAVY = require('../../../assets/vyprava-scena/pozadi.webp');

// Pozice zastavek ve scene 1152x1536: stred x, zakladna y a sirka,
// vse v % sceny. Kazda zastavka stoji na rovne terase pozadi
// (oprava levitace 17. 12. 2026): zakladna y je plocha terasy,
// sirka klesa s hloubkou. Most stoji nad kameny pres reku.
export const PRVKY_VYPRAVY: PrvekSceny[] = [
  {
    id: 'vychozi-zakladna',
    nazevKlic: 'prvekVypravaVychoziZakladna',
    poradiMisi: [1, 2, 3],
    akcent: '#1F7A6D',
    pozice: { x: 22, y: 91, sirka: 30 },
    obrazky: [
      require('../../../assets/vyprava-scena/01-vychozi-zakladna-0.webp'),
      require('../../../assets/vyprava-scena/01-vychozi-zakladna-1.webp'),
      require('../../../assets/vyprava-scena/01-vychozi-zakladna-2.webp'),
      require('../../../assets/vyprava-scena/01-vychozi-zakladna-3.webp'),
    ],
  },
  {
    id: 'zasobovaci-tabor',
    nazevKlic: 'prvekVypravaZasobovaciTabor',
    poradiMisi: [4, 5, 6],
    akcent: '#C46A1B',
    pozice: { x: 80, y: 84, sirka: 28 },
    obrazky: [
      require('../../../assets/vyprava-scena/02-zasobovaci-tabor-0.webp'),
      require('../../../assets/vyprava-scena/02-zasobovaci-tabor-1.webp'),
      require('../../../assets/vyprava-scena/02-zasobovaci-tabor-2.webp'),
      require('../../../assets/vyprava-scena/02-zasobovaci-tabor-3.webp'),
    ],
  },
  {
    id: 'most-pres-reku',
    nazevKlic: 'prvekVypravaMostPresReku',
    poradiMisi: [7, 8, 9],
    akcent: '#1F6FB2',
    pozice: { x: 50, y: 73, sirka: 26 },
    obrazky: [
      require('../../../assets/vyprava-scena/03-most-pres-reku-0.webp'),
      require('../../../assets/vyprava-scena/03-most-pres-reku-1.webp'),
      require('../../../assets/vyprava-scena/03-most-pres-reku-2.webp'),
      require('../../../assets/vyprava-scena/03-most-pres-reku-3.webp'),
    ],
  },
  {
    id: 'horska-vyhliadka',
    nazevKlic: 'prvekVypravaHorskaVyhliadka',
    poradiMisi: [10, 11, 12],
    akcent: '#B23A2E',
    pozice: { x: 48, y: 67, sirka: 24 },
    obrazky: [
      require('../../../assets/vyprava-scena/04-horska-vyhliadka-0.webp'),
      require('../../../assets/vyprava-scena/04-horska-vyhliadka-1.webp'),
      require('../../../assets/vyprava-scena/04-horska-vyhliadka-2.webp'),
      require('../../../assets/vyprava-scena/04-horska-vyhliadka-3.webp'),
    ],
  },
  {
    id: 'obchodni-stanice',
    nazevKlic: 'prvekVypravaObchodniStanice',
    poradiMisi: [13, 14, 15],
    akcent: '#2E7FB8',
    pozice: { x: 22, y: 52, sirka: 23 },
    obrazky: [
      require('../../../assets/vyprava-scena/05-obchodni-stanice-0.webp'),
      require('../../../assets/vyprava-scena/05-obchodni-stanice-1.webp'),
      require('../../../assets/vyprava-scena/05-obchodni-stanice-2.webp'),
      require('../../../assets/vyprava-scena/05-obchodni-stanice-3.webp'),
    ],
  },
  {
    id: 'mlyn-u-reky',
    nazevKlic: 'prvekVypravaMlynUReky',
    poradiMisi: [16, 17, 18, 19],
    akcent: '#8A5A2B',
    pozice: { x: 78, y: 50, sirka: 22 },
    obrazky: [
      require('../../../assets/vyprava-scena/06-mlyn-u-reky-0.webp'),
      require('../../../assets/vyprava-scena/06-mlyn-u-reky-1.webp'),
      require('../../../assets/vyprava-scena/06-mlyn-u-reky-2.webp'),
      require('../../../assets/vyprava-scena/06-mlyn-u-reky-3.webp'),
    ],
  },
  {
    id: 'merici-stanice',
    nazevKlic: 'prvekVypravaMericiStanice',
    poradiMisi: [20, 21, 22],
    akcent: '#C6533B',
    pozice: { x: 80, y: 34, sirka: 21 },
    obrazky: [
      require('../../../assets/vyprava-scena/07-merici-stanice-0.webp'),
      require('../../../assets/vyprava-scena/07-merici-stanice-1.webp'),
      require('../../../assets/vyprava-scena/07-merici-stanice-2.webp'),
      require('../../../assets/vyprava-scena/07-merici-stanice-3.webp'),
    ],
  },
  {
    id: 'strazni-hrad',
    nazevKlic: 'prvekVypravaStrazniHrad',
    poradiMisi: [23, 24, 25, 26],
    akcent: '#33549E',
    pozice: { x: 24, y: 27, sirka: 20 },
    obrazky: [
      require('../../../assets/vyprava-scena/08-strazni-hrad-0.webp'),
      require('../../../assets/vyprava-scena/08-strazni-hrad-1.webp'),
      require('../../../assets/vyprava-scena/08-strazni-hrad-2.webp'),
      require('../../../assets/vyprava-scena/08-strazni-hrad-3.webp'),
    ],
  },
  {
    id: 'vysokohorska-stanice',
    nazevKlic: 'prvekVypravaVysokohorskaStanice',
    poradiMisi: [27, 28, 29, 30],
    akcent: '#D97742',
    pozice: { x: 68, y: 22, sirka: 19 },
    obrazky: [
      require('../../../assets/vyprava-scena/09-vysokohorska-stanice-0.webp'),
      require('../../../assets/vyprava-scena/09-vysokohorska-stanice-1.webp'),
      require('../../../assets/vyprava-scena/09-vysokohorska-stanice-2.webp'),
      require('../../../assets/vyprava-scena/09-vysokohorska-stanice-3.webp'),
    ],
  },
  {
    id: 'vrchol-s-pokladem',
    nazevKlic: 'prvekVypravaVrcholSPokladem',
    poradiMisi: [31, 32, 33, 34, 35, 36, 37],
    akcent: '#B7791F',
    pozice: { x: 42, y: 13, sirka: 17 },
    obrazky: [
      require('../../../assets/vyprava-scena/10-vrchol-s-pokladem-0.webp'),
      require('../../../assets/vyprava-scena/10-vrchol-s-pokladem-1.webp'),
      require('../../../assets/vyprava-scena/10-vrchol-s-pokladem-2.webp'),
      require('../../../assets/vyprava-scena/10-vrchol-s-pokladem-3.webp'),
    ],
  },
];
