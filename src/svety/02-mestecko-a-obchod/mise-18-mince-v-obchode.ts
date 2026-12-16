import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { minceChybi, minceSoucet, minceZaplat } from './temata-pocitani.ts';

// Mise 18 sveta 2 (mince-v-obchode): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => minceSoucet(n),
  (n) => minceZaplat(n),
  (n) => minceChybi(n),
  (n) => minceSoucet(n),
  (n) => minceZaplat(n),
  (n) => minceChybi(n),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const miseMinceVObchode: MiseDefinice = {
  id: 'mince-v-obchode',
  svetId: 'mestecko-obchod',
  poradi: 118,
  dovednostIds: ['mestecko-mince'],
  nazevKlic: 'mise.mince-v-obchode.nazev',
  pribehKlic: 'mise.mince-v-obchode.pribeh',
  cilKlic: 'mise.mince-v-obchode.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-mince-v-obchode',
  pocetVariaci: 925,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
