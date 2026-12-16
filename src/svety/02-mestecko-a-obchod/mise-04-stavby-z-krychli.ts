import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { stavbaChybi, stavbaPocet, stavbaVyssi } from './temata-geometrie.ts';

// Mise 4 sveta 2 (stavby-z-krychli): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => stavbaPocet(n),
  (n) => stavbaVyssi(n),
  (n) => stavbaPocet(n),
  (n) => stavbaChybi(n),
  (n) => stavbaVyssi(n),
  (n) => stavbaPocet(n),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const miseStavbyZKrychli: MiseDefinice = {
  id: 'stavby-z-krychli',
  svetId: 'mestecko-obchod',
  poradi: 104,
  dovednostIds: ['mestecko-stavby-krychli'],
  nazevKlic: 'mise.stavby-z-krychli.nazev',
  pribehKlic: 'mise.stavby-z-krychli.pribeh',
  cilKlic: 'mise.stavby-z-krychli.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-stavby-z-krychli',
  pocetVariaci: 477,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
