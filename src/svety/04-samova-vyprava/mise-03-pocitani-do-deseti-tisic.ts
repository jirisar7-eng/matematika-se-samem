import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { pocitaniVelke, pisemneVelke } from './temata-velka-cisla.ts';

// Mise 3 sveta 4 (pocitani-do-deseti-tisic): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => pocitaniVelke(n,'m4-03',10000,'plus'),
  (n, jazyk) => pocitaniVelke(n,'m4-03',10000,'minus'),
  (n, jazyk) => pisemneVelke(n,'m4-03',10000,'plus'),
  (n, jazyk) => pisemneVelke(n,'m4-03',10000,'minus'),
  (n, jazyk) => pocitaniVelke(n,'m4-03',10000,'plus'),
  (n, jazyk) => pisemneVelke(n,'m4-03',10000,'plus'),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const misePocitaniDoDesetiTisic: MiseDefinice = {
  id: 'pocitani-do-deseti-tisic',
  svetId: 'samova-vyprava',
  poradi: 303,
  dovednostIds: ['vyprava-pocitani-10000'],
  nazevKlic: 'mise.pocitani-do-deseti-tisic.nazev',
  pribehKlic: 'mise.pocitani-do-deseti-tisic.pribeh',
  cilKlic: 'mise.pocitani-do-deseti-tisic.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-pocitani-do-deseti-tisic',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
