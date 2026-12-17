import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { deleniDvojciferny } from './temata-deleni-velka-data.ts';

// Mise 13 sveta 5 (balicky-po-dvanacti): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => deleniDvojciferny(n,'m5-13',0),
  (n, jazyk) => deleniDvojciferny(n,'m5-13',1),
  (n, jazyk) => deleniDvojciferny(n,'m5-13',2),
  (n, jazyk) => deleniDvojciferny(n,'m5-13',3),
  (n, jazyk) => deleniDvojciferny(n,'m5-13',0),
  (n, jazyk) => deleniDvojciferny(n,'m5-13',2),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseBalicky: MiseDefinice = {
  id: 'balicky-po-dvanacti',
  svetId: 'kuchyne-laborator',
  poradi: 413,
  dovednostIds: ['kuchyne-deleni-dvojciferny'],
  nazevKlic: 'mise.balicky-po-dvanacti.nazev',
  pribehKlic: 'mise.balicky-po-dvanacti.pribeh',
  cilKlic: 'mise.balicky-po-dvanacti.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-balicky-po-dvanacti',
  pocetVariaci: 120,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
