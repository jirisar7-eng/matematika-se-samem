import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { rimskeUloha } from './temata-zlomky-data.ts';

// Mise 24 sveta 4 (rimske-cislice): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => rimskeUloha(n,'m4-24',0),
  (n, jazyk) => rimskeUloha(n,'m4-24',1),
  (n, jazyk) => rimskeUloha(n,'m4-24',0),
  (n, jazyk) => rimskeUloha(n,'m4-24',1),
  (n, jazyk) => rimskeUloha(n,'m4-24',0),
  (n, jazyk) => rimskeUloha(n,'m4-24',1),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseRimskeCislice: MiseDefinice = {
  id: 'rimske-cislice',
  svetId: 'samova-vyprava',
  poradi: 324,
  dovednostIds: ['vyprava-rimske'],
  nazevKlic: 'mise.rimske-cislice.nazev',
  pribehKlic: 'mise.rimske-cislice.pribeh',
  cilKlic: 'mise.rimske-cislice.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-rimske-cislice',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
