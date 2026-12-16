import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { cisla100Pocet, cisla100Vetsi, desitkyPocet, zaokrouhleni } from './temata-pocitani.ts';
import { caraNajdi } from './temata-geometrie.ts';

// Mise 11 sveta 2 (trh-v-mestecku): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => caraNajdi(n),
  (n) => cisla100Pocet(n),
  (n) => zaokrouhleni(n),
  (n) => desitkyPocet(n, 'plus'),
  (n) => cisla100Vetsi(n),
  (n) => desitkyPocet(n, 'minus'),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const miseTrhVMestecku: MiseDefinice = {
  id: 'trh-v-mestecku',
  svetId: 'mestecko-obchod',
  poradi: 111,
  dovednostIds: ['mestecko-cary-primka-bod', 'mestecko-cisla-do-100', 'mestecko-zaokrouhlovani', 'mestecko-desitky-do-100'],
  nazevKlic: 'mise.trh-v-mestecku.nazev',
  pribehKlic: 'mise.trh-v-mestecku.pribeh',
  cilKlic: 'mise.trh-v-mestecku.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-trh-v-mestecku',
  pocetVariaci: 657,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
