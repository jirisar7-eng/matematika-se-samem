import type { ImageSourcePropType } from 'react-native';

// Graficka scena sveta 5: profesionalni kuchyne a merici laborator
// pro starsi deti (druhy stupen), tematicky i vizualne vyspelejsi nez
// svety 1-2: merici technika, laboratorni pristroje, varny blok,
// chladici zona, sklad a rozpocet/hostina jako projekt. Sam zustava
// pruvodcem v misich, ve scene samotne nevystupuje.
// 10 prvku po 3 misich (30 misi sveta), kazdy prvek ma ctyri vzhledy:
// 0 prazdne, 1 po prvni misi, 2 po druhe, 3 plne zarizene/plne.
// Stav se odvozuje jen z dokoncenych misi; zarazovani se nikdy
// neztraci a opakovani mise nic neodecita.
// Pozice: stred x, zakladna y a sirka, vse v % sceny 1152x1536.
// Zadni rada u steny (zakladna na spoji steny a podlahy), stredni
// a predni rada v prostoru; velikost klesa s hloubkou.
export interface PrvekSceny {
  id: string;
  nazevKlic: string;
  poradiMisi: number[];
  akcent: string;
  pozice: { x: number; y: number; sirka: number };
  obrazky: ImageSourcePropType[];
}

export const POZADI_KUCHYNE = require('../../../assets/kuchyne-scena/pozadi.webp');

export const PRVKY_KUCHYNE: PrvekSceny[] = [
  {
    id: 'vazici-stanice',
    nazevKlic: 'prvekKuchyneVaziciStanice',
    poradiMisi: [1, 2, 3],
    akcent: '#2E7FB8',
    pozice: { x: 16, y: 79, sirka: 28 },
    obrazky: [
      require('../../../assets/kuchyne-scena/01-vazici-stanice-0.webp'),
      require('../../../assets/kuchyne-scena/01-vazici-stanice-1.webp'),
      require('../../../assets/kuchyne-scena/01-vazici-stanice-2.webp'),
      require('../../../assets/kuchyne-scena/01-vazici-stanice-3.webp'),
    ],
  },
  {
    id: 'pripravna-surovin',
    nazevKlic: 'prvekKuchynePripravnaSurovin',
    poradiMisi: [4, 5, 6],
    akcent: '#3E9B6F',
    pozice: { x: 16, y: 97, sirka: 30 },
    obrazky: [
      require('../../../assets/kuchyne-scena/02-pripravna-surovin-0.webp'),
      require('../../../assets/kuchyne-scena/02-pripravna-surovin-1.webp'),
      require('../../../assets/kuchyne-scena/02-pripravna-surovin-2.webp'),
      require('../../../assets/kuchyne-scena/02-pripravna-surovin-3.webp'),
    ],
  },
  {
    id: 'varny-blok',
    nazevKlic: 'prvekKuchyneVarnyBlok',
    poradiMisi: [7, 8, 9, 10],
    akcent: '#C6533B',
    pozice: { x: 84, y: 79, sirka: 28 },
    obrazky: [
      require('../../../assets/kuchyne-scena/03-varny-blok-0.webp'),
      require('../../../assets/kuchyne-scena/03-varny-blok-1.webp'),
      require('../../../assets/kuchyne-scena/03-varny-blok-2.webp'),
      require('../../../assets/kuchyne-scena/03-varny-blok-3.webp'),
    ],
  },
  {
    id: 'chladici-zona',
    nazevKlic: 'prvekKuchyneChladiciZona',
    poradiMisi: [11, 12, 13, 14],
    akcent: '#4A90C2',
    pozice: { x: 87, y: 62, sirka: 22 },
    obrazky: [
      require('../../../assets/kuchyne-scena/04-chladici-zona-0.webp'),
      require('../../../assets/kuchyne-scena/04-chladici-zona-1.webp'),
      require('../../../assets/kuchyne-scena/04-chladici-zona-2.webp'),
      require('../../../assets/kuchyne-scena/04-chladici-zona-3.webp'),
    ],
  },
  {
    id: 'sklad-balicku-a-zasob',
    nazevKlic: 'prvekKuchyneSkladBalickuAZasob',
    poradiMisi: [15, 16, 17],
    akcent: '#B7791F',
    pozice: { x: 13, y: 62, sirka: 22 },
    obrazky: [
      require('../../../assets/kuchyne-scena/05-sklad-balicku-a-zasob-0.webp'),
      require('../../../assets/kuchyne-scena/05-sklad-balicku-a-zasob-1.webp'),
      require('../../../assets/kuchyne-scena/05-sklad-balicku-a-zasob-2.webp'),
      require('../../../assets/kuchyne-scena/05-sklad-balicku-a-zasob-3.webp'),
    ],
  },
  {
    id: 'merici-a-datovy-kout',
    nazevKlic: 'prvekKuchyneMericiADatovyKout',
    poradiMisi: [18, 19, 20],
    akcent: '#7A5FBF',
    pozice: { x: 38, y: 62, sirka: 22 },
    obrazky: [
      require('../../../assets/kuchyne-scena/06-merici-a-datovy-kout-0.webp'),
      require('../../../assets/kuchyne-scena/06-merici-a-datovy-kout-1.webp'),
      require('../../../assets/kuchyne-scena/06-merici-a-datovy-kout-2.webp'),
      require('../../../assets/kuchyne-scena/06-merici-a-datovy-kout-3.webp'),
    ],
  },
  {
    id: 'servirovaci-stanice',
    nazevKlic: 'prvekKuchyneServirovaciStanice',
    poradiMisi: [21, 22, 23, 24],
    akcent: '#C6536B',
    pozice: { x: 50, y: 78, sirka: 28 },
    obrazky: [
      require('../../../assets/kuchyne-scena/07-servirovaci-stanice-0.webp'),
      require('../../../assets/kuchyne-scena/07-servirovaci-stanice-1.webp'),
      require('../../../assets/kuchyne-scena/07-servirovaci-stanice-2.webp'),
      require('../../../assets/kuchyne-scena/07-servirovaci-stanice-3.webp'),
    ],
  },
  {
    id: 'skladovy-regal',
    nazevKlic: 'prvekKuchyneSkladovyRegal',
    poradiMisi: [25, 26, 27, 28],
    akcent: '#8A6D3B',
    pozice: { x: 62, y: 62, sirka: 22 },
    obrazky: [
      require('../../../assets/kuchyne-scena/08-skladovy-regal-0.webp'),
      require('../../../assets/kuchyne-scena/08-skladovy-regal-1.webp'),
      require('../../../assets/kuchyne-scena/08-skladovy-regal-2.webp'),
      require('../../../assets/kuchyne-scena/08-skladovy-regal-3.webp'),
    ],
  },
  {
    id: 'nakupni-a-rozpoctovy-pult',
    nazevKlic: 'prvekKuchyneNakupniARozpoctovyPult',
    poradiMisi: [29, 30, 31, 32],
    akcent: '#2F8F83',
    pozice: { x: 84, y: 97, sirka: 30 },
    obrazky: [
      require('../../../assets/kuchyne-scena/09-nakupni-a-rozpoctovy-pult-0.webp'),
      require('../../../assets/kuchyne-scena/09-nakupni-a-rozpoctovy-pult-1.webp'),
      require('../../../assets/kuchyne-scena/09-nakupni-a-rozpoctovy-pult-2.webp'),
      require('../../../assets/kuchyne-scena/09-nakupni-a-rozpoctovy-pult-3.webp'),
    ],
  },
  {
    id: 'hostinovy-stul',
    nazevKlic: 'prvekKuchyneHostinovyStul',
    poradiMisi: [33, 34, 35, 36, 37],
    akcent: '#D97742',
    pozice: { x: 50, y: 98, sirka: 36 },
    obrazky: [
      require('../../../assets/kuchyne-scena/10-hostinovy-stul-0.webp'),
      require('../../../assets/kuchyne-scena/10-hostinovy-stul-1.webp'),
      require('../../../assets/kuchyne-scena/10-hostinovy-stul-2.webp'),
      require('../../../assets/kuchyne-scena/10-hostinovy-stul-3.webp'),
    ],
  },
];
