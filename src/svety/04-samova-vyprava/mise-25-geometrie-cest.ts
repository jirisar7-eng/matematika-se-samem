import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { uhelUloha, primkyUloha } from './temata-mereni-geometrie.ts';

// Mise 25 sveta 4 (geometrie-cest): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => uhelUloha(n,'m4-25',0),
  (n, jazyk) => primkyUloha(n,'m4-25',0),
  (n, jazyk) => uhelUloha(n,'m4-25',1),
  (n, jazyk) => primkyUloha(n,'m4-25',1),
  (n, jazyk) => uhelUloha(n,'m4-25',2),
  (n, jazyk) => primkyUloha(n,'m4-25',2),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseGeometrieCest: MiseDefinice = {
  id: 'geometrie-cest',
  svetId: 'samova-vyprava',
  poradi: 325,
  dovednostIds: ['vyprava-uhly-primky'],
  nazevKlic: 'mise.geometrie-cest.nazev',
  pribehKlic: 'mise.geometrie-cest.pribeh',
  cilKlic: 'mise.geometrie-cest.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-geometrie-cest',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
