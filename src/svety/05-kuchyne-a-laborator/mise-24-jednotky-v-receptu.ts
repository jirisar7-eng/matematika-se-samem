import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { jednotky5 } from './temata-geometrie-jednotky.ts';

// Mise 24 sveta 5 (jednotky-v-receptu): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => jednotky5(n,'m5-24',0),
  (n, jazyk) => jednotky5(n,'m5-24',1),
  (n, jazyk) => jednotky5(n,'m5-24',2),
  (n, jazyk) => jednotky5(n,'m5-24',3),
  (n, jazyk) => jednotky5(n,'m5-24',4),
  (n, jazyk) => jednotky5(n,'m5-24',5),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseJednotkyVReceptu: MiseDefinice = {
  id: 'jednotky-v-receptu',
  svetId: 'kuchyne-laborator',
  poradi: 424,
  dovednostIds: ['kuchyne-jednotky'],
  nazevKlic: 'mise.jednotky-v-receptu.nazev',
  pribehKlic: 'mise.jednotky-v-receptu.pribeh',
  cilKlic: 'mise.jednotky-v-receptu.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-jednotky-v-receptu',
  pocetVariaci: 100,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
