import type { Nahoda } from '../../mise/nahoda.ts';
import type { Uloha } from '../../mise/typy.ts';
import {
  cislo, napovedy, vyber, type Zaklad,
} from '../02-mestecko-a-obchod/pomocnici.ts';

// Spolecni pomocnici Samovy vypravy (4. trida). Stejne vzory jako
// predchozi svety: overene sablony, deterministicky seed,
// distraktorova pravidla, napoveda ve 3 krocich. Kazda mise ma
// vlastni soubor, sablony jsou v temata-*.ts.
export {
  generujSloty, ukazkaZeSlotu, podpisUlohy,
} from '../02-mestecko-a-obchod/pomocnici.ts';
export { cislo, napovedy, vyber, type Zaklad };

export function Z(
  id: string, dovednostId: string, zadaniKlic: string,
  napovedaPrefix: string, vysvetleniKlic: string,
): Zaklad {
  return {
    id, dovednostId, zadaniKlic,
    napovedyKlice: napovedy(`v4.${napovedaPrefix}`), vysvetleniKlic,
  };
}

export type { Nahoda, Uloha };
