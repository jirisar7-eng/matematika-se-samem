import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { casHodiny, casPrevod, sitUloha, useckaDelka, useckaDelsi } from './temata-geometrie.ts';

// Mise 15 sveta 2 (den-v-mestecku): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => casHodiny(n, true),
  (n) => useckaDelsi(n),
  (n) => sitUloha(n, 'kroky'),
  (n) => casPrevod(n, 'tydny'),
  (n) => useckaDelka(n),
  (n) => sitUloha(n, 'smer'),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const miseDenVMestecku: MiseDefinice = {
  id: 'den-v-mestecku',
  svetId: 'mestecko-obchod',
  poradi: 115,
  dovednostIds: ['mestecko-jednotky-casu', 'mestecko-usecky', 'mestecko-ctvercova-sit'],
  nazevKlic: 'mise.den-v-mestecku.nazev',
  pribehKlic: 'mise.den-v-mestecku.pribeh',
  cilKlic: 'mise.den-v-mestecku.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-den-v-mestecku',
  pocetVariaci: 666,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
