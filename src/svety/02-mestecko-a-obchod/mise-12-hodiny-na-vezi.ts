import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { casDelsi, casHodiny, casPrevod } from './temata-geometrie.ts';

// Mise 12 sveta 2 (hodiny-na-vezi): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => casHodiny(n, false),
  (n) => casHodiny(n, true),
  (n) => casPrevod(n, 'hodiny'),
  (n) => casPrevod(n, 'tydny'),
  (n) => casDelsi(n),
  (n) => casHodiny(n, false),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const miseHodinyNaVezi: MiseDefinice = {
  id: 'hodiny-na-vezi',
  svetId: 'mestecko-obchod',
  poradi: 112,
  dovednostIds: ['mestecko-jednotky-casu'],
  nazevKlic: 'mise.hodiny-na-vezi.nazev',
  pribehKlic: 'mise.hodiny-na-vezi.pribeh',
  cilKlic: 'mise.hodiny-na-vezi.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-hodiny-na-vezi',
  pocetVariaci: 34,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
