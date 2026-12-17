import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { prumer5 } from './temata-deleni-velka-data.ts';

// Mise 19 sveta 5 (prumerna-porce): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => prumer5(n,'m5-19',0),
  (n, jazyk) => prumer5(n,'m5-19',1),
  (n, jazyk) => prumer5(n,'m5-19',2),
  (n, jazyk) => prumer5(n,'m5-19',3),
  (n, jazyk) => prumer5(n,'m5-19',0),
  (n, jazyk) => prumer5(n,'m5-19',3),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const misePrumernaPorce: MiseDefinice = {
  id: 'prumerna-porce',
  svetId: 'kuchyne-laborator',
  poradi: 419,
  dovednostIds: ['kuchyne-prumer'],
  nazevKlic: 'mise.prumerna-porce.nazev',
  pribehKlic: 'mise.prumerna-porce.pribeh',
  cilKlic: 'mise.prumerna-porce.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-prumerna-porce',
  pocetVariaci: 90,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
