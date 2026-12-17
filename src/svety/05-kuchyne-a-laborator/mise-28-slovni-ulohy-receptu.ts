import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { slovni5 } from './temata-finance-slovni.ts';

// Mise 28 sveta 5 (slovni-ulohy-receptu): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => slovni5(n,'m5-28',0,jazyk),
  (n, jazyk) => slovni5(n,'m5-28',1,jazyk),
  (n, jazyk) => slovni5(n,'m5-28',2,jazyk),
  (n, jazyk) => slovni5(n,'m5-28',3,jazyk),
  (n, jazyk) => slovni5(n,'m5-28',0,jazyk),
  (n, jazyk) => slovni5(n,'m5-28',1,jazyk),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseSlovniReceptu: MiseDefinice = {
  id: 'slovni-ulohy-receptu',
  svetId: 'kuchyne-laborator',
  poradi: 428,
  dovednostIds: ['kuchyne-slovni'],
  nazevKlic: 'mise.slovni-ulohy-receptu.nazev',
  pribehKlic: 'mise.slovni-ulohy-receptu.pribeh',
  cilKlic: 'mise.slovni-ulohy-receptu.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-slovni-ulohy-receptu',
  pocetVariaci: 100,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
