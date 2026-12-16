import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { castNazev, castPocet, deleni, nasobeni } from './temata-nasobeni.ts';

// Mise 23 sveta 2 (rady-dvojky-a-trojky): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => nasobeni(n, 'm2-23', 'mestecko-nasobeni-2-3', [2, 3], false),
  (n) => deleni(n, 'm2-23', 'mestecko-nasobeni-2-3', [2, 3], false),
  (n) => castNazev(n, 'm2-23', [2, 3]),
  (n) => nasobeni(n, 'm2-23', 'mestecko-nasobeni-2-3', [2, 3], true),
  (n) => deleni(n, 'm2-23', 'mestecko-nasobeni-2-3', [2, 3], true),
  (n) => castPocet(n, 'm2-23', [2, 3]),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const miseRadyDvojkyATrojky: MiseDefinice = {
  id: 'rady-dvojky-a-trojky',
  svetId: 'mestecko-obchod',
  poradi: 123,
  dovednostIds: ['mestecko-nasobeni-2-3', 'mestecko-cast-celku'],
  nazevKlic: 'mise.rady-dvojky-a-trojky.nazev',
  pribehKlic: 'mise.rady-dvojky-a-trojky.pribeh',
  cilKlic: 'mise.rady-dvojky-a-trojky.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-rady-dvojky-a-trojky',
  pocetVariaci: 86,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
