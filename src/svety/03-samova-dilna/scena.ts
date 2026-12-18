import type { ImageSourcePropType } from 'react-native';

// Graficka scena sveta 3 (Samova dilna): 10 prvku po 3 misich, kazdy
// prvek ma ctyri vzhledy (0 prazdny/rozbity, 1 opraveny, 2 castecne
// vybaveny, 3 plne vybaveny), takze kazda dokoncena mise viditelne
// dovybavi kousek dilny. Obrazky jsou pruhledne vyrezy 448x448 na
// pozadi interieru dilny, generovane ve stylu Sama, bez textu a cisel.
// Pozice: stred x, zakladna y a sirka, vse v % sceny 1152x1536; prvky
// jdou cikcak od popredi do hloubky a s hloubkou se zmensuji, takze
// vykresleni v obracenem poradi (od posledniho) drzi spravne prekryti.
export interface PrvekSceny {
  id: string;
  nazevKlic: string;
  // Poradi misi uvnitr sveta (1-30), vzdy tri po sobe jdouci.
  poradiMisi: number[];
  akcent: string;
  pozice: { x: number; y: number; sirka: number };
  obrazky: ImageSourcePropType[];
}

export const POZADI_DILNY = require('../../../assets/dilna-scena/pozadi.webp');

export const PRVKY_DILNY: PrvekSceny[] = [
  {
    id: 'vstupni-ponk',
    nazevKlic: 'prvekDilnaVstupniPonk',
    poradiMisi: [1, 2, 3],
    akcent: '#C6533B',
    pozice: { x: 16, y: 98, sirka: 34 },
    obrazky: [
      require('../../../assets/dilna-scena/01-vstupni-ponk-0.webp'),
      require('../../../assets/dilna-scena/01-vstupni-ponk-1.webp'),
      require('../../../assets/dilna-scena/01-vstupni-ponk-2.webp'),
      require('../../../assets/dilna-scena/01-vstupni-ponk-3.webp'),
    ],
  },
  {
    id: 'stul-na-zapisy',
    nazevKlic: 'prvekDilnaStulNaZapisy',
    poradiMisi: [4, 5, 6],
    akcent: '#2E7FB8',
    pozice: { x: 84, y: 98, sirka: 34 },
    obrazky: [
      require('../../../assets/dilna-scena/02-stul-na-zapisy-0.webp'),
      require('../../../assets/dilna-scena/02-stul-na-zapisy-1.webp'),
      require('../../../assets/dilna-scena/02-stul-na-zapisy-2.webp'),
      require('../../../assets/dilna-scena/02-stul-na-zapisy-3.webp'),
    ],
  },
  {
    id: 'stena-s-naradim',
    nazevKlic: 'prvekDilnaStenaSNaradim',
    poradiMisi: [7, 8, 9],
    akcent: '#3E9B6F',
    pozice: { x: 17, y: 87, sirka: 30 },
    obrazky: [
      require('../../../assets/dilna-scena/03-stena-s-naradim-0.webp'),
      require('../../../assets/dilna-scena/03-stena-s-naradim-1.webp'),
      require('../../../assets/dilna-scena/03-stena-s-naradim-2.webp'),
      require('../../../assets/dilna-scena/03-stena-s-naradim-3.webp'),
    ],
  },
  {
    id: 'regal-s-krabicemi',
    nazevKlic: 'prvekDilnaRegalSKrabicemi',
    poradiMisi: [10, 11, 12],
    akcent: '#D97742',
    pozice: { x: 83, y: 87, sirka: 30 },
    obrazky: [
      require('../../../assets/dilna-scena/04-regal-s-krabicemi-0.webp'),
      require('../../../assets/dilna-scena/04-regal-s-krabicemi-1.webp'),
      require('../../../assets/dilna-scena/04-regal-s-krabicemi-2.webp'),
      require('../../../assets/dilna-scena/04-regal-s-krabicemi-3.webp'),
    ],
  },
  {
    id: 'hodinovy-kout',
    nazevKlic: 'prvekDilnaHodinovyKout',
    poradiMisi: [13, 14, 15],
    akcent: '#2A9DB8',
    pozice: { x: 19, y: 77, sirka: 26 },
    obrazky: [
      require('../../../assets/dilna-scena/05-hodinovy-kout-0.webp'),
      require('../../../assets/dilna-scena/05-hodinovy-kout-1.webp'),
      require('../../../assets/dilna-scena/05-hodinovy-kout-2.webp'),
      require('../../../assets/dilna-scena/05-hodinovy-kout-3.webp'),
    ],
  },
  {
    id: 'skrin-na-material',
    nazevKlic: 'prvekDilnaSkrinNaMaterial',
    poradiMisi: [16, 17, 18, 19],
    akcent: '#2FA08C',
    pozice: { x: 81, y: 77, sirka: 26 },
    obrazky: [
      require('../../../assets/dilna-scena/06-skrin-na-material-0.webp'),
      require('../../../assets/dilna-scena/06-skrin-na-material-1.webp'),
      require('../../../assets/dilna-scena/06-skrin-na-material-2.webp'),
      require('../../../assets/dilna-scena/06-skrin-na-material-3.webp'),
    ],
  },
  {
    id: 'dlouhy-ponk',
    nazevKlic: 'prvekDilnaDlouhyPonk',
    poradiMisi: [20, 21, 22],
    akcent: '#B7791F',
    pozice: { x: 23, y: 68, sirka: 23 },
    obrazky: [
      require('../../../assets/dilna-scena/07-dlouhy-ponk-0.webp'),
      require('../../../assets/dilna-scena/07-dlouhy-ponk-1.webp'),
      require('../../../assets/dilna-scena/07-dlouhy-ponk-2.webp'),
      require('../../../assets/dilna-scena/07-dlouhy-ponk-3.webp'),
    ],
  },
  {
    id: 'strojni-ponk',
    nazevKlic: 'prvekDilnaStrojniPonk',
    poradiMisi: [23, 24, 25, 26],
    akcent: '#3E6FA3',
    pozice: { x: 77, y: 68, sirka: 23 },
    obrazky: [
      require('../../../assets/dilna-scena/08-strojni-ponk-0.webp'),
      require('../../../assets/dilna-scena/08-strojni-ponk-1.webp'),
      require('../../../assets/dilna-scena/08-strojni-ponk-2.webp'),
      require('../../../assets/dilna-scena/08-strojni-ponk-3.webp'),
    ],
  },
  {
    id: 'merici-stul',
    nazevKlic: 'prvekDilnaMericiStul',
    poradiMisi: [27, 28, 29],
    akcent: '#D95F4B',
    pozice: { x: 32, y: 61, sirka: 20 },
    obrazky: [
      require('../../../assets/dilna-scena/09-merici-stul-0.webp'),
      require('../../../assets/dilna-scena/09-merici-stul-1.webp'),
      require('../../../assets/dilna-scena/09-merici-stul-2.webp'),
      require('../../../assets/dilna-scena/09-merici-stul-3.webp'),
    ],
  },
  {
    id: 'stul-na-zakazky',
    nazevKlic: 'prvekDilnaStulNaZakazky',
    poradiMisi: [30, 31, 32, 33, 34],
    akcent: '#D9A441',
    pozice: { x: 68, y: 61, sirka: 20 },
    obrazky: [
      require('../../../assets/dilna-scena/10-stul-na-zakazky-0.webp'),
      require('../../../assets/dilna-scena/10-stul-na-zakazky-1.webp'),
      require('../../../assets/dilna-scena/10-stul-na-zakazky-2.webp'),
      require('../../../assets/dilna-scena/10-stul-na-zakazky-3.webp'),
    ],
  },
];
