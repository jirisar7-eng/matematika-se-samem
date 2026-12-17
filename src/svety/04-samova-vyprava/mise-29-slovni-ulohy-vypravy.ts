import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { slovniUloha } from './temata-zlomky-data.ts';
import { kombinovane } from './temata-nasobeni-deleni.ts';

// Mise 29 sveta 4 (slovni-ulohy-vypravy): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => slovniUloha(n,'m4-29',jazyk,0),
  (n, jazyk) => slovniUloha(n,'m4-29',jazyk,1),
  (n, jazyk) => slovniUloha(n,'m4-29',jazyk,2),
  (n, jazyk) => slovniUloha(n,'m4-29',jazyk,3),
  (n, jazyk) => kombinovane(n,'m4-29',0),
  (n, jazyk) => kombinovane(n,'m4-29',1),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseSlovniUlohy: MiseDefinice = {
  id: 'slovni-ulohy-vypravy',
  svetId: 'samova-vyprava',
  poradi: 329,
  dovednostIds: ['vyprava-slovni'],
  nazevKlic: 'mise.slovni-ulohy-vypravy.nazev',
  pribehKlic: 'mise.slovni-ulohy-vypravy.pribeh',
  cilKlic: 'mise.slovni-ulohy-vypravy.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-slovni-ulohy-vypravy',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
