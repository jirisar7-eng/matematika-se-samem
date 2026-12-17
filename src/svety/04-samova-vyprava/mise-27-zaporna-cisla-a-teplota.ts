import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { teplotaUloha } from './temata-zlomky-data.ts';

// Mise 27 sveta 4 (zaporna-cisla-a-teplota): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => teplotaUloha(n,'m4-27',0),
  (n, jazyk) => teplotaUloha(n,'m4-27',1),
  (n, jazyk) => teplotaUloha(n,'m4-27',2),
  (n, jazyk) => teplotaUloha(n,'m4-27',3),
  (n, jazyk) => teplotaUloha(n,'m4-27',0),
  (n, jazyk) => teplotaUloha(n,'m4-27',1),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseZapornaCisla: MiseDefinice = {
  id: 'zaporna-cisla-a-teplota',
  svetId: 'samova-vyprava',
  poradi: 327,
  dovednostIds: ['vyprava-zaporna'],
  nazevKlic: 'mise.zaporna-cisla-a-teplota.nazev',
  pribehKlic: 'mise.zaporna-cisla-a-teplota.pribeh',
  cilKlic: 'mise.zaporna-cisla-a-teplota.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-zaporna-cisla-a-teplota',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
