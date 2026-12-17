import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { zlomekScitani, zlomekCast } from './temata-zlomky-data.ts';

// Mise 18 sveta 4 (scitani-zlomku): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => zlomekScitani(n,'m4-18',0),
  (n, jazyk) => zlomekScitani(n,'m4-18',1),
  (n, jazyk) => zlomekScitani(n,'m4-18',2),
  (n, jazyk) => zlomekScitani(n,'m4-18',0),
  (n, jazyk) => zlomekCast(n,'m4-18',1),
  (n, jazyk) => zlomekScitani(n,'m4-18',1),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseScitaniZlomku: MiseDefinice = {
  id: 'scitani-zlomku',
  svetId: 'samova-vyprava',
  poradi: 318,
  dovednostIds: ['vyprava-zlomky-scitani', 'vyprava-zlomky-cast'],
  nazevKlic: 'mise.scitani-zlomku.nazev',
  pribehKlic: 'mise.scitani-zlomku.pribeh',
  cilKlic: 'mise.scitani-zlomku.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-scitani-zlomku',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
