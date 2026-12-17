import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { deleniDvojcifernyZbytek } from './temata-deleni-velka-data.ts';

// Mise 14 sveta 5 (zbytek-v-krabici): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => deleniDvojcifernyZbytek(n,'m5-14',0),
  (n, jazyk) => deleniDvojcifernyZbytek(n,'m5-14',1),
  (n, jazyk) => deleniDvojcifernyZbytek(n,'m5-14',2),
  (n, jazyk) => deleniDvojcifernyZbytek(n,'m5-14',3),
  (n, jazyk) => deleniDvojcifernyZbytek(n,'m5-14',0),
  (n, jazyk) => deleniDvojcifernyZbytek(n,'m5-14',2),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseZbytekVKrabici: MiseDefinice = {
  id: 'zbytek-v-krabici',
  svetId: 'kuchyne-laborator',
  poradi: 414,
  dovednostIds: ['kuchyne-deleni-dvojciferny'],
  nazevKlic: 'mise.zbytek-v-krabici.nazev',
  pribehKlic: 'mise.zbytek-v-krabici.pribeh',
  cilKlic: 'mise.zbytek-v-krabici.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-zbytek-v-krabici',
  pocetVariaci: 120,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
