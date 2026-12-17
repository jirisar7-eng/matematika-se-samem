import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { zlomekCast } from './temata-zlomky-data.ts';

// Mise 16 sveta 4 (zlomky-na-ceste): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => zlomekCast(n,'m4-16',0),
  (n, jazyk) => zlomekCast(n,'m4-16',1),
  (n, jazyk) => zlomekCast(n,'m4-16',2),
  (n, jazyk) => zlomekCast(n,'m4-16',0),
  (n, jazyk) => zlomekCast(n,'m4-16',1),
  (n, jazyk) => zlomekCast(n,'m4-16',2),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseZlomkyNaCeste: MiseDefinice = {
  id: 'zlomky-na-ceste',
  svetId: 'samova-vyprava',
  poradi: 316,
  dovednostIds: ['vyprava-zlomky-cast'],
  nazevKlic: 'mise.zlomky-na-ceste.nazev',
  pribehKlic: 'mise.zlomky-na-ceste.pribeh',
  cilKlic: 'mise.zlomky-na-ceste.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-zlomky-na-ceste',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
