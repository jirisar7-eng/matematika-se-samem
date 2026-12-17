import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { povrchKvadr5 } from './temata-geometrie-jednotky.ts';

// Mise 23 sveta 5 (krabice-na-kolace): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => povrchKvadr5(n,'m5-23',0),
  (n, jazyk) => povrchKvadr5(n,'m5-23',1),
  (n, jazyk) => povrchKvadr5(n,'m5-23',2),
  (n, jazyk) => povrchKvadr5(n,'m5-23',3),
  (n, jazyk) => povrchKvadr5(n,'m5-23',2),
  (n, jazyk) => povrchKvadr5(n,'m5-23',1),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseKrabiceNaKolace: MiseDefinice = {
  id: 'krabice-na-kolace',
  svetId: 'kuchyne-laborator',
  poradi: 423,
  dovednostIds: ['kuchyne-geometrie-povrch'],
  nazevKlic: 'mise.krabice-na-kolace.nazev',
  pribehKlic: 'mise.krabice-na-kolace.pribeh',
  cilKlic: 'mise.krabice-na-kolace.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-krabice-na-kolace',
  pocetVariaci: 80,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
