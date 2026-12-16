import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { castPocet, deleni, nasobeni } from './temata-nasobeni.ts';

// Mise 26 sveta 2 (velke-rady): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => nasobeni(n, 'm2-26', 'mestecko-nasobeni-6-9', [6, 7, 8, 9], false),
  (n) => deleni(n, 'm2-26', 'mestecko-nasobeni-6-9', [6, 7, 8, 9], false),
  (n) => castPocet(n, 'm2-26', [6, 7, 8, 9]),
  (n) => nasobeni(n, 'm2-26', 'mestecko-nasobeni-6-9', [6, 7, 8, 9], true),
  (n) => deleni(n, 'm2-26', 'mestecko-nasobeni-6-9', [6, 7, 8, 9], true),
  (n) => castPocet(n, 'm2-26', [6, 7, 8, 9]),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const miseVelkeRady: MiseDefinice = {
  id: 'velke-rady',
  svetId: 'mestecko-obchod',
  poradi: 126,
  dovednostIds: ['mestecko-nasobeni-6-9', 'mestecko-cast-celku'],
  nazevKlic: 'mise.velke-rady.nazev',
  pribehKlic: 'mise.velke-rady.pribeh',
  cilKlic: 'mise.velke-rady.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-velke-rady',
  pocetVariaci: 116,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
