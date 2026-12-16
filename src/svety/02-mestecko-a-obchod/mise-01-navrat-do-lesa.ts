import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { opakDo20, opakMinus, opakPlus, opakPorovnani, opakRozklad } from './temata-pocitani.ts';

// Mise 1 sveta 2 (navrat-do-lesa): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => opakPlus(n),
  (n) => opakMinus(n),
  (n) => opakPorovnani(n),
  (n) => opakRozklad(n),
  (n) => opakDo20(n),
  (n) => opakMinus(n),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const miseNavratDoLesa: MiseDefinice = {
  id: 'navrat-do-lesa',
  svetId: 'mestecko-obchod',
  poradi: 101,
  dovednostIds: ['mestecko-opakovani'],
  nazevKlic: 'mise.navrat-do-lesa.nazev',
  pribehKlic: 'mise.navrat-do-lesa.pribeh',
  cilKlic: 'mise.navrat-do-lesa.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-navrat-do-lesa',
  pocetVariaci: 218,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
