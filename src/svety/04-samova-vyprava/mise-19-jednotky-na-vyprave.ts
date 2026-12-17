import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { jednotkyUloha } from './temata-mereni-geometrie.ts';

// Mise 19 sveta 4 (jednotky-na-vyprave): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => jednotkyUloha(n,'m4-19',0),
  (n, jazyk) => jednotkyUloha(n,'m4-19',3),
  (n, jazyk) => jednotkyUloha(n,'m4-19',5),
  (n, jazyk) => jednotkyUloha(n,'m4-19',7),
  (n, jazyk) => jednotkyUloha(n,'m4-19',2),
  (n, jazyk) => jednotkyUloha(n,'m4-19',9),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseJednotkyNaVyprave: MiseDefinice = {
  id: 'jednotky-na-vyprave',
  svetId: 'samova-vyprava',
  poradi: 319,
  dovednostIds: ['vyprava-jednotky'],
  nazevKlic: 'mise.jednotky-na-vyprave.nazev',
  pribehKlic: 'mise.jednotky-na-vyprave.pribeh',
  cilKlic: 'mise.jednotky-na-vyprave.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-jednotky-na-vyprave',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
