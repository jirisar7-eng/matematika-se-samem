import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { dvojciferna, minceZaplat } from './temata-pocitani.ts';
import { castNazev, castPocet, deleni, nasobeni } from './temata-nasobeni.ts';

// Mise 27 sveta 2 (samuv-obchod): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => nasobeni(n, 'm2-27', 'mestecko-nasobeni-6-9', [2, 3, 4, 5, 6, 7, 8, 9, 10], false),
  (n) => deleni(n, 'm2-27', 'mestecko-nasobeni-6-9', [2, 3, 4, 5, 6, 7, 8, 9, 10], false),
  (n) => minceZaplat(n),
  (n) => castNazev(n, 'm2-27', [2, 3, 4, 5, 10]),
  (n) => dvojciferna(n, 'plus'),
  (n) => castPocet(n, 'm2-27', [2, 3, 4, 5]),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const miseSamuvObchod: MiseDefinice = {
  id: 'samuv-obchod',
  svetId: 'mestecko-obchod',
  poradi: 127,
  dovednostIds: ['mestecko-nasobeni-6-9', 'mestecko-cast-celku', 'mestecko-mince', 'mestecko-dvojciferna-bez-prechodu'],
  nazevKlic: 'mise.samuv-obchod.nazev',
  pribehKlic: 'mise.samuv-obchod.pribeh',
  cilKlic: 'mise.samuv-obchod.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-samuv-obchod',
  pocetVariaci: 551,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
