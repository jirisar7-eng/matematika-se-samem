import type { ImageSourcePropType } from 'react-native';
import { DEKORACE_VANOCE } from './dekoraceObrazky.ts';

// Obrazky svetu ve stylu Sama, bez textu a cisel. Kazdy dilci svet ma
// obrazek reprezentativniho prvku sve sceny v konecnem stavu; puvodni
// id svetu rocniku zustavaji pro stare odmeny ve sbirce.
export const OBRAZKY_SVETU: Record<string, ImageSourcePropType> = {
  'samuv-les': require('../../assets/samuv-les-jablka.webp'),
  'mestecko-obchod': require('../../assets/mestecko-obchod.webp'),
  'samova-dilna': require('../../assets/samova-dilna.webp'),
  'samova-vyprava': require('../../assets/samova-vyprava.webp'),
  'kuchyne-laborator': require('../../assets/kuchyne-vazeni.webp'),
  'les-mytina': require('../../assets/les-scena/01-jablonova-mytina-3.webp'),
  'les-spizirna': require('../../assets/les-scena/02-lesni-spizirna-3.webp'),
  'les-chaloupka': require('../../assets/les-scena/03-samova-chaloupka-3.webp'),
  'mestecko-brana': require('../../assets/mestecko-scena/01-brana-z-lesa-3.webp'),
  'mestecko-ulice': require('../../assets/mestecko-scena/03-ulice-sta-cisel-3.webp'),
  'mestecko-obchudek': require('../../assets/mestecko-scena/06-obchudek-3.webp'),
  'mestecko-oslava': require('../../assets/mestecko-scena/08-slavnostni-radnice-3.webp'),
  'dilna-ponk': require('../../assets/dilna-scena/01-vstupni-ponk-3.webp'),
  'dilna-tisic': require('../../assets/dilna-scena/06-skrin-na-material-3.webp'),
  'dilna-zakazka': require('../../assets/dilna-scena/10-stul-na-zakazky-3.webp'),
  'vyprava-zakladna': require('../../assets/vyprava-scena/01-vychozi-zakladna-3.webp'),
  'vyprava-cesta': require('../../assets/vyprava-scena/05-obchodni-stanice-3.webp'),
  'vyprava-vrchol': require('../../assets/vyprava-scena/10-vrchol-s-pokladem-3.webp'),
  'kuchyne-vaha': require('../../assets/kuchyne-scena/01-vazici-stanice-3.webp'),
  'kuchyne-recept': require('../../assets/kuchyne-scena/06-merici-a-datovy-kout-3.webp'),
  'kuchyne-mereni': require('../../assets/kuchyne-scena/07-servirovaci-stanice-3.webp'),
  'kuchyne-hostina': require('../../assets/kuchyne-scena/10-hostinovy-stul-3.webp'),

  'vanoce-1': DEKORACE_VANOCE,
  'vanoce-2': DEKORACE_VANOCE,
  'vanoce-3': DEKORACE_VANOCE,
  'vanoce-4': DEKORACE_VANOCE,
  'vanoce-5': DEKORACE_VANOCE,
};
