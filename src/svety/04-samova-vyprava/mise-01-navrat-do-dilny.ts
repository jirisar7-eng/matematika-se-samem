import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { opakovaniDilny } from './temata-nasobeni-deleni.ts';
import { pocitaniVelke, pisemneVelke } from './temata-velka-cisla.ts';

// Mise 1 sveta 4 (navrat-do-dilny): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => opakovaniDilny(n,'m4-01',0),
  (n, jazyk) => opakovaniDilny(n,'m4-01',1),
  (n, jazyk) => opakovaniDilny(n,'m4-01',2),
  (n, jazyk) => pocitaniVelke(n,'m4-01',10000,'plus'),
  (n, jazyk) => opakovaniDilny(n,'m4-01',1),
  (n, jazyk) => pisemneVelke(n,'m4-01',10000,'minus'),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseNavratDoDilny: MiseDefinice = {
  id: 'navrat-do-dilny',
  svetId: 'samova-vyprava',
  poradi: 301,
  dovednostIds: ['vyprava-opakovani', 'vyprava-pocitani-10000'],
  nazevKlic: 'mise.navrat-do-dilny.nazev',
  pribehKlic: 'mise.navrat-do-dilny.pribeh',
  cilKlic: 'mise.navrat-do-dilny.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-navrat-do-dilny',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
