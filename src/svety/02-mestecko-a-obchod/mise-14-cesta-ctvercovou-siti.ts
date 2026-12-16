import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { sitUloha } from './temata-geometrie.ts';

// Mise 14 sveta 2 (cesta-ctvercovou-siti): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => sitUloha(n, 'kroky'),
  (n) => sitUloha(n, 'smer'),
  (n) => sitUloha(n, 'vpravo'),
  (n) => sitUloha(n, 'kroky'),
  (n) => sitUloha(n, 'smer'),
  (n) => sitUloha(n, 'kroky'),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const miseCestaCtvercovouSiti: MiseDefinice = {
  id: 'cesta-ctvercovou-siti',
  svetId: 'mestecko-obchod',
  poradi: 114,
  dovednostIds: ['mestecko-ctvercova-sit'],
  nazevKlic: 'mise.cesta-ctvercovou-siti.nazev',
  pribehKlic: 'mise.cesta-ctvercovou-siti.pribeh',
  cilKlic: 'mise.cesta-ctvercovou-siti.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-cesta-ctvercovou-siti',
  pocetVariaci: 1506,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
