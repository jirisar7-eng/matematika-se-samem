import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { tabulkaUloha } from './temata-zlomky-data.ts';

// Mise 22 sveta 4 (tabulky-na-vyprave): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => tabulkaUloha(n,'m4-22',0),
  (n, jazyk) => tabulkaUloha(n,'m4-22',1),
  (n, jazyk) => tabulkaUloha(n,'m4-22',2),
  (n, jazyk) => tabulkaUloha(n,'m4-22',3),
  (n, jazyk) => tabulkaUloha(n,'m4-22',0),
  (n, jazyk) => tabulkaUloha(n,'m4-22',2),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseTabulkyNaVyprave: MiseDefinice = {
  id: 'tabulky-na-vyprave',
  svetId: 'samova-vyprava',
  poradi: 322,
  dovednostIds: ['vyprava-tabulky'],
  nazevKlic: 'mise.tabulky-na-vyprave.nazev',
  pribehKlic: 'mise.tabulky-na-vyprave.pribeh',
  cilKlic: 'mise.tabulky-na-vyprave.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-tabulky-na-vyprave',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
