import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { dvojciferna, minceSoucet, minceZaplat, stoBezPrechodu } from './temata-pocitani.ts';

// Mise 19 sveta 2 (nakupni-den): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => stoBezPrechodu(n, 'plus'),
  (n) => dvojciferna(n, 'plus'),
  (n) => minceSoucet(n),
  (n) => stoBezPrechodu(n, 'minus'),
  (n) => dvojciferna(n, 'minus'),
  (n) => minceZaplat(n),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const miseNakupniDen: MiseDefinice = {
  id: 'nakupni-den',
  svetId: 'mestecko-obchod',
  poradi: 119,
  dovednostIds: ['mestecko-do-100-bez-prechodu', 'mestecko-dvojciferna-bez-prechodu', 'mestecko-mince'],
  nazevKlic: 'mise.nakupni-den.nazev',
  pribehKlic: 'mise.nakupni-den.pribeh',
  cilKlic: 'mise.nakupni-den.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-nakupni-den',
  pocetVariaci: 1381,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
