import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { zavorky } from './temata-pocitani.ts';

// Mise 5 sveta 2 (zavorky-v-obchode): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => zavorky(n, 'plus'),
  (n) => zavorky(n, 'minus'),
  (n) => zavorky(n, 'pribeh'),
  (n) => zavorky(n, 'plus'),
  (n) => zavorky(n, 'minus'),
  (n) => zavorky(n, 'pribeh'),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const miseZavorkyVObchode: MiseDefinice = {
  id: 'zavorky-v-obchode',
  svetId: 'mestecko-obchod',
  poradi: 105,
  dovednostIds: ['mestecko-zavorky'],
  nazevKlic: 'mise.zavorky-v-obchode.nazev',
  pribehKlic: 'mise.zavorky-v-obchode.pribeh',
  cilKlic: 'mise.zavorky-v-obchode.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-zavorky-v-obchode',
  pocetVariaci: 1096,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
