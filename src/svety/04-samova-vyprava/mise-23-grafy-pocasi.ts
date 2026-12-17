import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { grafUloha, teplotaUloha } from './temata-zlomky-data.ts';

// Mise 23 sveta 4 (grafy-pocasi): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => grafUloha(n,'m4-23',0),
  (n, jazyk) => grafUloha(n,'m4-23',1),
  (n, jazyk) => grafUloha(n,'m4-23',2),
  (n, jazyk) => grafUloha(n,'m4-23',3),
  (n, jazyk) => teplotaUloha(n,'m4-23',3),
  (n, jazyk) => grafUloha(n,'m4-23',0),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseGrafyPocasi: MiseDefinice = {
  id: 'grafy-pocasi',
  svetId: 'samova-vyprava',
  poradi: 323,
  dovednostIds: ['vyprava-grafy', 'vyprava-zaporna'],
  nazevKlic: 'mise.grafy-pocasi.nazev',
  pribehKlic: 'mise.grafy-pocasi.pribeh',
  cilKlic: 'mise.grafy-pocasi.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-grafy-pocasi',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
