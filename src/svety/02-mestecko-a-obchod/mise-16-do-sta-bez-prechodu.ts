import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { stoBezPrechodu } from './temata-pocitani.ts';

// Mise 16 sveta 2 (do-sta-bez-prechodu): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => stoBezPrechodu(n, 'plus'),
  (n) => stoBezPrechodu(n, 'minus'),
  (n) => stoBezPrechodu(n, 'plus'),
  (n) => stoBezPrechodu(n, 'minus'),
  (n) => stoBezPrechodu(n, 'plus'),
  (n) => stoBezPrechodu(n, 'minus'),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const miseDoStaBezPrechodu: MiseDefinice = {
  id: 'do-sta-bez-prechodu',
  svetId: 'mestecko-obchod',
  poradi: 116,
  dovednostIds: ['mestecko-do-100-bez-prechodu'],
  nazevKlic: 'mise.do-sta-bez-prechodu.nazev',
  pribehKlic: 'mise.do-sta-bez-prechodu.pribeh',
  cilKlic: 'mise.do-sta-bez-prechodu.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-do-sta-bez-prechodu',
  pocetVariaci: 860,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
