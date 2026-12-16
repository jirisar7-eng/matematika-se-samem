import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { dvojciferna } from './temata-pocitani.ts';

// Mise 17 sveta 2 (dvojciferna-cisla): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => dvojciferna(n, 'plus'),
  (n) => dvojciferna(n, 'minus'),
  (n) => dvojciferna(n, 'plus'),
  (n) => dvojciferna(n, 'minus'),
  (n) => dvojciferna(n, 'plus'),
  (n) => dvojciferna(n, 'minus'),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const miseDvojcifernaCisla: MiseDefinice = {
  id: 'dvojciferna-cisla',
  svetId: 'mestecko-obchod',
  poradi: 117,
  dovednostIds: ['mestecko-dvojciferna-bez-prechodu'],
  nazevKlic: 'mise.dvojciferna-cisla.nazev',
  pribehKlic: 'mise.dvojciferna-cisla.pribeh',
  cilKlic: 'mise.dvojciferna-cisla.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-dvojciferna-cisla',
  pocetVariaci: 1397,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
