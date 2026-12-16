import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { castNazev, castPocet, deleni, nasobeni } from './temata-nasobeni.ts';

// Mise 25 sveta 2 (ctyrky-petky-desitky): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => nasobeni(n, 'm2-25', 'mestecko-nasobeni-4-5-10', [4, 5, 10], false),
  (n) => deleni(n, 'm2-25', 'mestecko-nasobeni-4-5-10', [4, 5, 10], false),
  (n) => castNazev(n, 'm2-25', [4, 5, 10]),
  (n) => nasobeni(n, 'm2-25', 'mestecko-nasobeni-4-5-10', [4, 5, 10], true),
  (n) => deleni(n, 'm2-25', 'mestecko-nasobeni-4-5-10', [4, 5, 10], true),
  (n) => castPocet(n, 'm2-25', [4, 5, 10]),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const miseCtyrkyPetkyDesitky: MiseDefinice = {
  id: 'ctyrky-petky-desitky',
  svetId: 'mestecko-obchod',
  poradi: 125,
  dovednostIds: ['mestecko-nasobeni-4-5-10', 'mestecko-cast-celku'],
  nazevKlic: 'mise.ctyrky-petky-desitky.nazev',
  pribehKlic: 'mise.ctyrky-petky-desitky.pribeh',
  cilKlic: 'mise.ctyrky-petky-desitky.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-ctyrky-petky-desitky',
  pocetVariaci: 105,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
