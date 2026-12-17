import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { nasobeni, deleni, castNazev, castPocet } from './temata-nasobeni-deleni.ts';

// Mise 9 sveta 3 (ctyrky-a-petky): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => nasobeni(n,'m3-09','dilna-nasobilka-4-5',[4,5],false),
  (n, jazyk) => deleni(n,'m3-09','dilna-nasobilka-4-5',[4,5],false),
  (n, jazyk) => castNazev(n,'m3-09',[4,5]),
  (n, jazyk) => nasobeni(n,'m3-09','dilna-nasobilka-4-5',[4,5],true),
  (n, jazyk) => deleni(n,'m3-09','dilna-nasobilka-4-5',[4,5],true),
  (n, jazyk) => castPocet(n,'m3-09',[4,5]),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseCtyrkyAPetky: MiseDefinice = {
  id: 'ctyrky-a-petky',
  svetId: 'samova-dilna',
  poradi: 209,
  dovednostIds: ['dilna-nasobilka-4-5', 'dilna-zlomky'],
  nazevKlic: 'mise.ctyrky-a-petky.nazev',
  pribehKlic: 'mise.ctyrky-a-petky.pribeh',
  cilKlic: 'mise.ctyrky-a-petky.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-ctyrky-a-petky',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
