import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { castNazev, zlomekZapis, zlomekZMnozstvi, zlomekDoplneni, castPocet } from './temata-nasobeni-deleni.ts';

// Mise 27 sveta 3 (zlomky-v-dilne): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => castNazev(n,'m3-27',[2,3,4,5,10]),
  (n, jazyk) => zlomekZapis(n,'m3-27'),
  (n, jazyk) => zlomekZMnozstvi(n,'m3-27'),
  (n, jazyk) => zlomekDoplneni(n,'m3-27'),
  (n, jazyk) => castPocet(n,'m3-27',[2,3,4,5,6,10]),
  (n, jazyk) => zlomekZapis(n,'m3-27'),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseZlomkyVDilne: MiseDefinice = {
  id: 'zlomky-v-dilne',
  svetId: 'samova-dilna',
  poradi: 227,
  dovednostIds: ['dilna-zlomky'],
  nazevKlic: 'mise.zlomky-v-dilne.nazev',
  pribehKlic: 'mise.zlomky-v-dilne.pribeh',
  cilKlic: 'mise.zlomky-v-dilne.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-zlomky-v-dilne',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
