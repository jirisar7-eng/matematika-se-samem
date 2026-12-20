import type { ImageSourcePropType } from 'react-native';

// Nerusiva dekorace mise podle sveta (Jiri 20. 12. 2026: obsah na
// stred a do volneho mista obrazky). Vygenerovane siroke obrazky
// ve stylu Sama, bez textu a cisel, osobne prohlidnute; vyplnuji
// volne misto pod obsahem mise a nic neprozrazuji o uloze.
import {
  DEKORACE_DILNA as DILNA, DEKORACE_KUCHYNE as KUCHYNE,
  DEKORACE_LES as LES, DEKORACE_MESTECKO as MESTECKO,
  DEKORACE_VYPRAVA as VYPRAVA,
} from './dekoraceObrazky.ts';

export const DEKORACE_SVETU: Record<string, ImageSourcePropType> = {
  'samuv-les': LES,
  'les-mytina': LES,
  'les-spizirna': LES,
  'les-chaloupka': LES,
  'mestecko-obchod': MESTECKO,
  'mestecko-brana': MESTECKO,
  'mestecko-ulice': MESTECKO,
  'mestecko-obchudek': MESTECKO,
  'mestecko-oslava': MESTECKO,
  'samova-dilna': DILNA,
  'dilna-ponk': DILNA,
  'dilna-tisic': DILNA,
  'dilna-zakazka': DILNA,
  'samova-vyprava': VYPRAVA,
  'vyprava-zakladna': VYPRAVA,
  'vyprava-cesta': VYPRAVA,
  'vyprava-vrchol': VYPRAVA,
  'kuchyne-laborator': KUCHYNE,
  'kuchyne-vaha': KUCHYNE,
  'kuchyne-recept': KUCHYNE,
  'kuchyne-mereni': KUCHYNE,
  'kuchyne-hostina': KUCHYNE,
};
