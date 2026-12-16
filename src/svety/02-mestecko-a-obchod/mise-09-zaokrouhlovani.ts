import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { zaokrouhleni } from './temata-pocitani.ts';

// Mise 9 sveta 2 (zaokrouhlovani-na-desitky): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => zaokrouhleni(n),
  (n) => zaokrouhleni(n),
  (n) => zaokrouhleni(n),
  (n) => zaokrouhleni(n),
  (n) => zaokrouhleni(n),
  (n) => zaokrouhleni(n),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const miseZaokrouhlovani: MiseDefinice = {
  id: 'zaokrouhlovani-na-desitky',
  svetId: 'mestecko-obchod',
  poradi: 109,
  dovednostIds: ['mestecko-zaokrouhlovani'],
  nazevKlic: 'mise.zaokrouhlovani-na-desitky.nazev',
  pribehKlic: 'mise.zaokrouhlovani-na-desitky.pribeh',
  cilKlic: 'mise.zaokrouhlovani-na-desitky.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-zaokrouhlovani-na-desitky',
  pocetVariaci: 162,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
