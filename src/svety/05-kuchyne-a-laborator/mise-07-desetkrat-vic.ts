import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { desetinneNuly } from './temata-desetinne-zlomky.ts';

// Mise 7 sveta 5 (desetkrat-vic): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => desetinneNuly(n,'m5-07',0),
  (n, jazyk) => desetinneNuly(n,'m5-07',1),
  (n, jazyk) => desetinneNuly(n,'m5-07',2),
  (n, jazyk) => desetinneNuly(n,'m5-07',3),
  (n, jazyk) => desetinneNuly(n,'m5-07',0),
  (n, jazyk) => desetinneNuly(n,'m5-07',3),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseDesetkratVic: MiseDefinice = {
  id: 'desetkrat-vic',
  svetId: 'kuchyne-laborator',
  poradi: 407,
  dovednostIds: ['kuchyne-desetinne-nuly'],
  nazevKlic: 'mise.desetkrat-vic.nazev',
  pribehKlic: 'mise.desetkrat-vic.pribeh',
  cilKlic: 'mise.desetkrat-vic.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-desetkrat-vic',
  pocetVariaci: 85,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
