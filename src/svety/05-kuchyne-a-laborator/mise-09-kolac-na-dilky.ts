import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { zlomekOperace } from './temata-desetinne-zlomky.ts';

// Mise 9 sveta 5 (kolac-na-dilky): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => zlomekOperace(n,'m5-09',0,'plus'),
  (n, jazyk) => zlomekOperace(n,'m5-09',1,'plus'),
  (n, jazyk) => zlomekOperace(n,'m5-09',2,'plus'),
  (n, jazyk) => zlomekOperace(n,'m5-09',3,'plus'),
  (n, jazyk) => zlomekOperace(n,'m5-09',0,'plus'),
  (n, jazyk) => zlomekOperace(n,'m5-09',1,'plus'),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseKolacNaDilky: MiseDefinice = {
  id: 'kolac-na-dilky',
  svetId: 'kuchyne-laborator',
  poradi: 409,
  dovednostIds: ['kuchyne-zlomky-operace'],
  nazevKlic: 'mise.kolac-na-dilky.nazev',
  pribehKlic: 'mise.kolac-na-dilky.pribeh',
  cilKlic: 'mise.kolac-na-dilky.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-kolac-na-dilky',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
