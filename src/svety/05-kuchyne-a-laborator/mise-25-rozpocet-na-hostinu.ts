import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { rozpocet5 } from './temata-finance-slovni.ts';

// Mise 25 sveta 5 (rozpocet-na-hostinu): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => rozpocet5(n,'m5-25',0,jazyk),
  (n, jazyk) => rozpocet5(n,'m5-25',1,jazyk),
  (n, jazyk) => rozpocet5(n,'m5-25',2,jazyk),
  (n, jazyk) => rozpocet5(n,'m5-25',3,jazyk),
  (n, jazyk) => rozpocet5(n,'m5-25',0,jazyk),
  (n, jazyk) => rozpocet5(n,'m5-25',2,jazyk),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseRozpocet: MiseDefinice = {
  id: 'rozpocet-na-hostinu',
  svetId: 'kuchyne-laborator',
  poradi: 425,
  dovednostIds: ['kuchyne-finance-rozpocet'],
  nazevKlic: 'mise.rozpocet-na-hostinu.nazev',
  pribehKlic: 'mise.rozpocet-na-hostinu.pribeh',
  cilKlic: 'mise.rozpocet-na-hostinu.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-rozpocet-na-hostinu',
  pocetVariaci: 90,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
