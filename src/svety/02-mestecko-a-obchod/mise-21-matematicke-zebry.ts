import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { zebraRadaCisel, zebraRadaTvaru, zebraSudaLicha, zebraVetrelec } from './temata-geometrie.ts';

// Mise 21 sveta 2 (matematicke-zebry): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => zebraRadaCisel(n),
  (n) => zebraRadaTvaru(n),
  (n) => zebraVetrelec(n),
  (n) => zebraSudaLicha(n),
  (n) => zebraRadaCisel(n),
  (n) => zebraRadaTvaru(n),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const miseMatematickeZebry: MiseDefinice = {
  id: 'matematicke-zebry',
  svetId: 'mestecko-obchod',
  poradi: 121,
  dovednostIds: ['mestecko-logika-zebry'],
  nazevKlic: 'mise.matematicke-zebry.nazev',
  pribehKlic: 'mise.matematicke-zebry.pribeh',
  cilKlic: 'mise.matematicke-zebry.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-matematicke-zebry',
  pocetVariaci: 554,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
