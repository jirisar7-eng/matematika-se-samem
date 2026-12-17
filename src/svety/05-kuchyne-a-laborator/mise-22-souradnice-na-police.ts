import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { souradnice5 } from './temata-geometrie-jednotky.ts';

// Mise 22 sveta 5 (souradnice-na-police): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => souradnice5(n,'m5-22',0),
  (n, jazyk) => souradnice5(n,'m5-22',1),
  (n, jazyk) => souradnice5(n,'m5-22',2),
  (n, jazyk) => souradnice5(n,'m5-22',3),
  (n, jazyk) => souradnice5(n,'m5-22',2),
  (n, jazyk) => souradnice5(n,'m5-22',3),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseSouradnice: MiseDefinice = {
  id: 'souradnice-na-police',
  svetId: 'kuchyne-laborator',
  poradi: 422,
  dovednostIds: ['kuchyne-geometrie-souradnice'],
  nazevKlic: 'mise.souradnice-na-police.nazev',
  pribehKlic: 'mise.souradnice-na-police.pribeh',
  cilKlic: 'mise.souradnice-na-police.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-souradnice-na-police',
  pocetVariaci: 80,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
