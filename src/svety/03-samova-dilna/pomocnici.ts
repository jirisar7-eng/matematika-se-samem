import type { Nahoda } from '../../mise/nahoda.ts';
import type { PredmetDruh, Uloha } from '../../mise/typy.ts';
import {
  cislo, napovedy, skupinyVizual, vyber, type Zaklad,
} from '../02-mestecko-a-obchod/pomocnici.ts';

// Spolecni pomocnici Samovy dilny (3. trida). Stejne vzory jako
// les a mestecko: overene sablony, deterministicky seed,
// distraktorova pravidla, napoveda ve 3 krocich. Kazda mise
// ma vlastni soubor, sablony jsou v temata-*.ts.
export {
  generujSloty, ukazkaZeSlotu, podpisUlohy,
} from '../02-mestecko-a-obchod/pomocnici.ts';
export { cislo, napovedy, skupinyVizual, vyber, type Zaklad };

export function Z(
  id: string, dovednostId: string, zadaniKlic: string,
  napovedaPrefix: string, vysvetleniKlic: string,
): Zaklad {
  return {
    id, dovednostId, zadaniKlic,
    napovedyKlice: napovedy(napovedaPrefix), vysvetleniKlic,
  };
}

export const PREDMETY_DILNY: PredmetDruh[] = [
  'sroubek', 'prkno', 'hrebik', 'kostka', 'kniha', 'jablko',
];

// Rada stejnych skupin (nasobilka): a rad po b kusu, pocet presny.
export function radyVizual(predmet: PredmetDruh, a: number, b: number) {
  return skupinyVizual(predmet, Array.from({ length: a }, () => b));
}

// Spravedlive rozdeleni: b krabic po vysledek kusech.
export function krabiceVizual(predmet: PredmetDruh, b: number, vKazde: number) {
  return skupinyVizual(predmet, Array.from({ length: b }, () => vKazde));
}

export type { Nahoda, Uloha };
