import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { radovaHodnotaVelka, rozkladVelkeho, sousedVelkeho } from './temata-velka-cisla.ts';

// Mise 2 sveta 4 (cisla-do-deseti-tisic): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => radovaHodnotaVelka(n,'m4-02',10000),
  (n, jazyk) => rozkladVelkeho(n,'m4-02',10000),
  (n, jazyk) => sousedVelkeho(n,'m4-02',10000,'za'),
  (n, jazyk) => sousedVelkeho(n,'m4-02',10000,'pred'),
  (n, jazyk) => radovaHodnotaVelka(n,'m4-02',10000),
  (n, jazyk) => rozkladVelkeho(n,'m4-02',10000),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseCislaDoDesetiTisic: MiseDefinice = {
  id: 'cisla-do-deseti-tisic',
  svetId: 'samova-vyprava',
  poradi: 302,
  dovednostIds: ['vyprava-cisla-10000'],
  nazevKlic: 'mise.cisla-do-deseti-tisic.nazev',
  pribehKlic: 'mise.cisla-do-deseti-tisic.pribeh',
  cilKlic: 'mise.cisla-do-deseti-tisic.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-cisla-do-deseti-tisic',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
