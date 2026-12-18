import type { ImageSourcePropType } from 'react-native';

// Graficky Samuv les sveta 1: 3 prvky po 3 misich. Kazdy prvek ma ctyri
// vzhledy (0 zacatek, 1 po prvni misi, 2 po druhe, 3 hotovo), takze les
// se s kazdou dokoncenou misi viditelne probouzi a rozkveta. Stav se
// odvozuje jen z nalepek dokoncenych misi v profilu; probuzeni se nikdy
// neztraci a opakovani mise nic neodecita.
// Pozice prvku ve scene: stred x, zakladna y a sirka, vse v % sceny
// 1152x1536 (pozadi.webp). Prvky jsou velke a dobre tukatelne, cesti
// vede od jablone pres spizirnu az k Samove chaloupce.
export interface PrvekSceny {
  id: string;
  nazevKlic: string;
  poradiMisi: number[];
  akcent: string;
  pozice: { x: number; y: number; sirka: number };
  obrazky: ImageSourcePropType[];
}

export const POZADI_LESA = require('../../../assets/les-scena/pozadi.webp');

export const PRVKY_LESA: PrvekSceny[] = [
  {
    // Mise 1-3: jablka, kosik, hromadky. Spici jablon se probouzi,
    // obrazi listim a kvety a nakonec je plna zralych jablek.
    id: 'jablonova-mytina',
    nazevKlic: 'prvekLesJablonovaMytina',
    poradiMisi: [1, 2, 3, 4, 5, 6],
    akcent: '#C93B2E',
    pozice: { x: 28, y: 95, sirka: 48 },
    obrazky: [
      require('../../../assets/les-scena/01-jablonova-mytina-0.webp'),
      require('../../../assets/les-scena/01-jablonova-mytina-1.webp'),
      require('../../../assets/les-scena/01-jablonova-mytina-2.webp'),
      require('../../../assets/les-scena/01-jablonova-mytina-3.webp'),
    ],
  },
  {
    // Mise 4-6: rozdelovani do dvou kosiku, pridavani a ubirani.
    // Prazdna spizirna v parezu se postupne plni zasobami.
    id: 'lesni-spizirna',
    nazevKlic: 'prvekLesLesniSpizirna',
    poradiMisi: [7, 8, 9, 10, 11, 12],
    akcent: '#B7791F',
    pozice: { x: 73, y: 67, sirka: 46 },
    obrazky: [
      require('../../../assets/les-scena/02-lesni-spizirna-0.webp'),
      require('../../../assets/les-scena/02-lesni-spizirna-1.webp'),
      require('../../../assets/les-scena/02-lesni-spizirna-2.webp'),
      require('../../../assets/les-scena/02-lesni-spizirna-3.webp'),
    ],
  },
  {
    // Mise 7-9: cesta k dvaceti ke chaloupce, tvary (kulate a hranate
    // okno, trojuhelnikova strecha) a Samuv pribeh. Ticha chaloupka
    // se rozsviti a nakonec vita s vlajeckami a rozkvetlou zahradkou.
    id: 'samova-chaloupka',
    nazevKlic: 'prvekLesSamovaChaloupka',
    poradiMisi: [13, 14, 15, 16, 17, 18, 19],
    akcent: '#2E7FB8',
    pozice: { x: 32, y: 47, sirka: 44 },
    obrazky: [
      require('../../../assets/les-scena/03-samova-chaloupka-0.webp'),
      require('../../../assets/les-scena/03-samova-chaloupka-1.webp'),
      require('../../../assets/les-scena/03-samova-chaloupka-2.webp'),
      require('../../../assets/les-scena/03-samova-chaloupka-3.webp'),
    ],
  },
];
