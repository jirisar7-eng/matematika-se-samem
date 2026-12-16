import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { castPocet, deleni, deleniNuly, nasobeni } from './temata-nasobeni.ts';

// Mise 24 sveta 2 (jedna-a-nula): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => nasobeni(n, 'm2-24', 'mestecko-nasobeni-1-0', [1], false),
  (n) => nasobeni(n, 'm2-24', 'mestecko-nasobeni-1-0', [0], false),
  (n) => deleni(n, 'm2-24', 'mestecko-nasobeni-1-0', [1], false),
  (n) => deleniNuly(n, 'm2-24', 'mestecko-nasobeni-1-0'),
  (n) => castPocet(n, 'm2-24', [1]),
  (n) => nasobeni(n, 'm2-24', 'mestecko-nasobeni-1-0', [0, 1], true),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const miseJednaANula: MiseDefinice = {
  id: 'jedna-a-nula',
  svetId: 'mestecko-obchod',
  poradi: 124,
  dovednostIds: ['mestecko-nasobeni-1-0', 'mestecko-cast-celku'],
  nazevKlic: 'mise.jedna-a-nula.nazev',
  pribehKlic: 'mise.jedna-a-nula.pribeh',
  cilKlic: 'mise.jedna-a-nula.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-jedna-a-nula',
  pocetVariaci: 60,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
