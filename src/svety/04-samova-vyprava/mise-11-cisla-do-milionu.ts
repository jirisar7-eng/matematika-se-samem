import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { radovaHodnotaVelka, rozkladVelkeho, sousedVelkeho } from './temata-velka-cisla.ts';

// Mise 11 sveta 4 (cisla-do-milionu): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => radovaHodnotaVelka(n,'m4-11',1000000),
  (n, jazyk) => rozkladVelkeho(n,'m4-11',1000000),
  (n, jazyk) => sousedVelkeho(n,'m4-11',1000000,'za'),
  (n, jazyk) => sousedVelkeho(n,'m4-11',1000000,'pred'),
  (n, jazyk) => radovaHodnotaVelka(n,'m4-11',1000000),
  (n, jazyk) => rozkladVelkeho(n,'m4-11',1000000),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseCislaDoMilionu: MiseDefinice = {
  id: 'cisla-do-milionu',
  svetId: 'samova-vyprava',
  poradi: 311,
  dovednostIds: ['vyprava-cisla-milion'],
  nazevKlic: 'mise.cisla-do-milionu.nazev',
  pribehKlic: 'mise.cisla-do-milionu.pribeh',
  cilKlic: 'mise.cisla-do-milionu.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-cisla-do-milionu',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
