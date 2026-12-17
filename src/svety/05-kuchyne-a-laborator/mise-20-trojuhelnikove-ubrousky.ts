import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { trojuhelnikUhly5 } from './temata-geometrie-jednotky.ts';

// Mise 20 sveta 5 (trojuhelnikove-ubrousky): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => trojuhelnikUhly5(n,'m5-20',0),
  (n, jazyk) => trojuhelnikUhly5(n,'m5-20',1),
  (n, jazyk) => trojuhelnikUhly5(n,'m5-20',2),
  (n, jazyk) => trojuhelnikUhly5(n,'m5-20',3),
  (n, jazyk) => trojuhelnikUhly5(n,'m5-20',0),
  (n, jazyk) => trojuhelnikUhly5(n,'m5-20',2),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseTrojuhelnikoveUbrousky: MiseDefinice = {
  id: 'trojuhelnikove-ubrousky',
  svetId: 'kuchyne-laborator',
  poradi: 420,
  dovednostIds: ['kuchyne-geometrie-trojuhelnik-uhly'],
  nazevKlic: 'mise.trojuhelnikove-ubrousky.nazev',
  pribehKlic: 'mise.trojuhelnikove-ubrousky.pribeh',
  cilKlic: 'mise.trojuhelnikove-ubrousky.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-trojuhelnikove-ubrousky',
  pocetVariaci: 90,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
