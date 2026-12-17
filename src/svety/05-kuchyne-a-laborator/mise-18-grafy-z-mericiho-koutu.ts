import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { grafy5 } from './temata-deleni-velka-data.ts';

// Mise 18 sveta 5 (grafy-z-mericiho-koutu): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => grafy5(n,'m5-18',0),
  (n, jazyk) => grafy5(n,'m5-18',1),
  (n, jazyk) => grafy5(n,'m5-18',2),
  (n, jazyk) => grafy5(n,'m5-18',3),
  (n, jazyk) => grafy5(n,'m5-18',1),
  (n, jazyk) => grafy5(n,'m5-18',2),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseGrafy: MiseDefinice = {
  id: 'grafy-z-mericiho-koutu',
  svetId: 'kuchyne-laborator',
  poradi: 418,
  dovednostIds: ['kuchyne-data-grafy'],
  nazevKlic: 'mise.grafy-z-mericiho-koutu.nazev',
  pribehKlic: 'mise.grafy-z-mericiho-koutu.pribeh',
  cilKlic: 'mise.grafy-z-mericiho-koutu.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-grafy-z-mericiho-koutu',
  pocetVariaci: 100,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
