import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { kruh5 } from './temata-geometrie-jednotky.ts';

// Mise 21 sveta 5 (kruh-a-kruznice): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => kruh5(n,'m5-21',0),
  (n, jazyk) => kruh5(n,'m5-21',1),
  (n, jazyk) => kruh5(n,'m5-21',2),
  (n, jazyk) => kruh5(n,'m5-21',3),
  (n, jazyk) => kruh5(n,'m5-21',0),
  (n, jazyk) => kruh5(n,'m5-21',2),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseKruhAKruznice: MiseDefinice = {
  id: 'kruh-a-kruznice',
  svetId: 'kuchyne-laborator',
  poradi: 421,
  dovednostIds: ['kuchyne-geometrie-kruh'],
  nazevKlic: 'mise.kruh-a-kruznice.nazev',
  pribehKlic: 'mise.kruh-a-kruznice.pribeh',
  cilKlic: 'mise.kruh-a-kruznice.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-kruh-a-kruznice',
  pocetVariaci: 60,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
