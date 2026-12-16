import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { caraBody, caraNajdi } from './temata-geometrie.ts';

// Mise 7 sveta 2 (cary-primka-a-bod): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => caraNajdi(n),
  (n) => caraNajdi(n),
  (n) => caraBody(n),
  (n) => caraNajdi(n),
  (n) => caraBody(n),
  (n) => caraNajdi(n),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const miseCaryPrimkaABod: MiseDefinice = {
  id: 'cary-primka-a-bod',
  svetId: 'mestecko-obchod',
  poradi: 107,
  dovednostIds: ['mestecko-cary-primka-bod'],
  nazevKlic: 'mise.cary-primka-a-bod.nazev',
  pribehKlic: 'mise.cary-primka-a-bod.pribeh',
  cilKlic: 'mise.cary-primka-a-bod.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-cary-primka-a-bod',
  pocetVariaci: 40,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
