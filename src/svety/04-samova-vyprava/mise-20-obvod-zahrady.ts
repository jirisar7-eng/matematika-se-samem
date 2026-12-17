import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { obvodUloha, jednotkyUloha } from './temata-mereni-geometrie.ts';

// Mise 20 sveta 4 (obvod-zahrady): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => obvodUloha(n,'m4-20',0),
  (n, jazyk) => obvodUloha(n,'m4-20',1),
  (n, jazyk) => obvodUloha(n,'m4-20',2),
  (n, jazyk) => obvodUloha(n,'m4-20',0),
  (n, jazyk) => jednotkyUloha(n,'m4-20',0),
  (n, jazyk) => obvodUloha(n,'m4-20',1),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseObvodZahrady: MiseDefinice = {
  id: 'obvod-zahrady',
  svetId: 'samova-vyprava',
  poradi: 320,
  dovednostIds: ['vyprava-obvod', 'vyprava-jednotky'],
  nazevKlic: 'mise.obvod-zahrady.nazev',
  pribehKlic: 'mise.obvod-zahrady.pribeh',
  cilKlic: 'mise.obvod-zahrady.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-obvod-zahrady',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
