import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { zlomekPorovnani, zlomekCast } from './temata-zlomky-data.ts';

// Mise 17 sveta 4 (porovnavani-zlomku): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => zlomekPorovnani(n,'m4-17',0),
  (n, jazyk) => zlomekPorovnani(n,'m4-17',1),
  (n, jazyk) => zlomekCast(n,'m4-17',0),
  (n, jazyk) => zlomekPorovnani(n,'m4-17',0),
  (n, jazyk) => zlomekPorovnani(n,'m4-17',1),
  (n, jazyk) => zlomekPorovnani(n,'m4-17',0),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const misePorovnavaniZlomku: MiseDefinice = {
  id: 'porovnavani-zlomku',
  svetId: 'samova-vyprava',
  poradi: 317,
  dovednostIds: ['vyprava-zlomky-porovnani', 'vyprava-zlomky-cast'],
  nazevKlic: 'mise.porovnavani-zlomku.nazev',
  pribehKlic: 'mise.porovnavani-zlomku.pribeh',
  cilKlic: 'mise.porovnavani-zlomku.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-porovnavani-zlomku',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
