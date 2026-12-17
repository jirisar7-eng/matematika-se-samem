import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { radovaHodnotaVelka, pocitaniVelke } from './temata-velka-cisla.ts';
import { pisemneNasobeni, nulyOperace } from './temata-nasobeni-deleni.ts';
import { penizeUloha, slovniUloha } from './temata-zlomky-data.ts';

// Mise 6 sveta 4 (prvni-tabor): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => radovaHodnotaVelka(n,'m4-06',10000),
  (n, jazyk) => pisemneNasobeni(n,'m4-06'),
  (n, jazyk) => penizeUloha(n,'m4-06',jazyk,2),
  (n, jazyk) => pocitaniVelke(n,'m4-06',10000,'minus'),
  (n, jazyk) => nulyOperace(n,'m4-06',0),
  (n, jazyk) => slovniUloha(n,'m4-06',jazyk,1),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const misePrvniTabor: MiseDefinice = {
  id: 'prvni-tabor',
  svetId: 'samova-vyprava',
  poradi: 306,
  dovednostIds: ['vyprava-cisla-10000', 'vyprava-pisemne-nasobeni', 'vyprava-penize', 'vyprava-pocitani-10000', 'vyprava-nuly', 'vyprava-slovni'],
  nazevKlic: 'mise.prvni-tabor.nazev',
  pribehKlic: 'mise.prvni-tabor.pribeh',
  cilKlic: 'mise.prvni-tabor.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-prvni-tabor',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
