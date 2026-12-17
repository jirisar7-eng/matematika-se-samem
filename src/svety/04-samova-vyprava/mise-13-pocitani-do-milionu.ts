import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { pocitaniVelke, pisemneVelke, zaokrouhleniVelke } from './temata-velka-cisla.ts';

// Mise 13 sveta 4 (pocitani-do-milionu): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => pocitaniVelke(n,'m4-13',1000000,'plus'),
  (n, jazyk) => pocitaniVelke(n,'m4-13',1000000,'minus'),
  (n, jazyk) => pisemneVelke(n,'m4-13',1000000,'plus'),
  (n, jazyk) => pisemneVelke(n,'m4-13',1000000,'minus'),
  (n, jazyk) => zaokrouhleniVelke(n,'m4-13',10000),
  (n, jazyk) => pisemneVelke(n,'m4-13',1000000,'plus'),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const misePocitaniDoMilionu: MiseDefinice = {
  id: 'pocitani-do-milionu',
  svetId: 'samova-vyprava',
  poradi: 313,
  dovednostIds: ['vyprava-pocitani-milion', 'vyprava-zaokrouhlovani-odhad'],
  nazevKlic: 'mise.pocitani-do-milionu.nazev',
  pribehKlic: 'mise.pocitani-do-milionu.pribeh',
  cilKlic: 'mise.pocitani-do-milionu.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-pocitani-do-milionu',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
