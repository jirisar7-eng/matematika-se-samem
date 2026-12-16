import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { prechodMinus, prechodPlus, zavorky } from './temata-pocitani.ts';
import { stavbaPocet, stavbaVyssi } from './temata-geometrie.ts';

// Mise 6 sveta 2 (samuv-den-v-mestecku): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => prechodPlus(n),
  (n) => prechodMinus(n),
  (n) => stavbaPocet(n),
  (n) => zavorky(n, 'plus'),
  (n) => stavbaVyssi(n),
  (n) => zavorky(n, 'pribeh'),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const miseSamuvDenVMestecku: MiseDefinice = {
  id: 'samuv-den-v-mestecku',
  svetId: 'mestecko-obchod',
  poradi: 106,
  dovednostIds: ['mestecko-prechod-desitky', 'mestecko-stavby-krychli', 'mestecko-zavorky'],
  nazevKlic: 'mise.samuv-den-v-mestecku.nazev',
  pribehKlic: 'mise.samuv-den-v-mestecku.pribeh',
  cilKlic: 'mise.samuv-den-v-mestecku.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-samuv-den-v-mestecku',
  pocetVariaci: 849,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
