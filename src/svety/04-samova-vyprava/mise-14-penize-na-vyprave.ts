import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { penizeUloha } from './temata-zlomky-data.ts';

// Mise 14 sveta 4 (penize-na-vyprave): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => penizeUloha(n,'m4-14',jazyk,0),
  (n, jazyk) => penizeUloha(n,'m4-14',jazyk,1),
  (n, jazyk) => penizeUloha(n,'m4-14',jazyk,2),
  (n, jazyk) => penizeUloha(n,'m4-14',jazyk,3),
  (n, jazyk) => penizeUloha(n,'m4-14',jazyk,1),
  (n, jazyk) => penizeUloha(n,'m4-14',jazyk,2),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const misePenizeNaVyprave: MiseDefinice = {
  id: 'penize-na-vyprave',
  svetId: 'samova-vyprava',
  poradi: 314,
  dovednostIds: ['vyprava-penize'],
  nazevKlic: 'mise.penize-na-vyprave.nazev',
  pribehKlic: 'mise.penize-na-vyprave.pribeh',
  cilKlic: 'mise.penize-na-vyprave.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-penize-na-vyprave',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
