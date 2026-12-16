import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { cisla100DesitkyJednotky, cisla100Pocet, cisla100Soused, cisla100Vetsi } from './temata-pocitani.ts';

// Mise 8 sveta 2 (ulice-sta-cisel): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => cisla100DesitkyJednotky(n),
  (n) => cisla100Soused(n, 'za'),
  (n) => cisla100Vetsi(n),
  (n) => cisla100Pocet(n),
  (n) => cisla100Soused(n, 'pred'),
  (n) => cisla100DesitkyJednotky(n),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const miseUliceStaCisel: MiseDefinice = {
  id: 'ulice-sta-cisel',
  svetId: 'mestecko-obchod',
  poradi: 108,
  dovednostIds: ['mestecko-cisla-do-100'],
  nazevKlic: 'mise.ulice-sta-cisel.nazev',
  pribehKlic: 'mise.ulice-sta-cisel.pribeh',
  cilKlic: 'mise.ulice-sta-cisel.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-ulice-sta-cisel',
  pocetVariaci: 603,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
