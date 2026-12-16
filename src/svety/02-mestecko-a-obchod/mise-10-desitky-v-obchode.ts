import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { desitkyPocet } from './temata-pocitani.ts';

// Mise 10 sveta 2 (desitky-v-obchode): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => desitkyPocet(n, 'plus'),
  (n) => desitkyPocet(n, 'minus'),
  (n) => desitkyPocet(n, 'plus'),
  (n) => desitkyPocet(n, 'minus'),
  (n) => desitkyPocet(n, 'plus'),
  (n) => desitkyPocet(n, 'minus'),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const miseDesitkyVObchode: MiseDefinice = {
  id: 'desitky-v-obchode',
  svetId: 'mestecko-obchod',
  poradi: 110,
  dovednostIds: ['mestecko-desitky-do-100'],
  nazevKlic: 'mise.desitky-v-obchode.nazev',
  pribehKlic: 'mise.desitky-v-obchode.pribeh',
  cilKlic: 'mise.desitky-v-obchode.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-desitky-v-obchode',
  pocetVariaci: 150,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
