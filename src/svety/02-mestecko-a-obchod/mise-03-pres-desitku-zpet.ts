import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { prechodMinus } from './temata-pocitani.ts';

// Mise 3 sveta 2 (pres-desitku-zpet): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => prechodMinus(n),
  (n) => prechodMinus(n),
  (n) => prechodMinus(n),
  (n) => prechodMinus(n),
  (n) => prechodMinus(n),
  (n) => prechodMinus(n),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const misePresDesitkuZpet: MiseDefinice = {
  id: 'pres-desitku-zpet',
  svetId: 'mestecko-obchod',
  poradi: 103,
  dovednostIds: ['mestecko-prechod-desitky'],
  nazevKlic: 'mise.pres-desitku-zpet.nazev',
  pribehKlic: 'mise.pres-desitku-zpet.pribeh',
  cilKlic: 'mise.pres-desitku-zpet.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-pres-desitku-zpet',
  pocetVariaci: 108,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
