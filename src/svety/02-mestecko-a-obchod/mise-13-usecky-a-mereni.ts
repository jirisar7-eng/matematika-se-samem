import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { useckaDelka, useckaDelsi, useckaOKolik } from './temata-geometrie.ts';

// Mise 13 sveta 2 (usecky-a-mereni): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => useckaDelsi(n),
  (n) => useckaDelka(n),
  (n) => useckaOKolik(n),
  (n) => useckaDelsi(n),
  (n) => useckaDelka(n),
  (n) => useckaOKolik(n),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const miseUseckyAMereni: MiseDefinice = {
  id: 'usecky-a-mereni',
  svetId: 'mestecko-obchod',
  poradi: 113,
  dovednostIds: ['mestecko-usecky'],
  nazevKlic: 'mise.usecky-a-mereni.nazev',
  pribehKlic: 'mise.usecky-a-mereni.pribeh',
  cilKlic: 'mise.usecky-a-mereni.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-usecky-a-mereni',
  pocetVariaci: 142,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
