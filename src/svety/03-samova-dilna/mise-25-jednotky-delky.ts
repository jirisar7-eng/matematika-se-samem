import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { jednotkyDelky } from './temata-mereni-geometrie.ts';

// Mise 25 sveta 3 (jednotky-delky): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => jednotkyDelky(n,'m3-25',0),
  (n, jazyk) => jednotkyDelky(n,'m3-25',1),
  (n, jazyk) => jednotkyDelky(n,'m3-25',2),
  (n, jazyk) => jednotkyDelky(n,'m3-25',3),
  (n, jazyk) => jednotkyDelky(n,'m3-25',4),
  (n, jazyk) => jednotkyDelky(n,'m3-25',5),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseJednotkyDelky: MiseDefinice = {
  id: 'jednotky-delky',
  svetId: 'samova-dilna',
  poradi: 225,
  dovednostIds: ['dilna-jednotky-delky'],
  nazevKlic: 'mise.jednotky-delky.nazev',
  pribehKlic: 'mise.jednotky-delky.pribeh',
  cilKlic: 'mise.jednotky-delky.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-jednotky-delky',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
