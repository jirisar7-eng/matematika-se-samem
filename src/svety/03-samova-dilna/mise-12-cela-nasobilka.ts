import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { nasobeni, deleni, castPocet } from './temata-nasobeni-deleni.ts';

// Mise 12 sveta 3 (cela-nasobilka): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => nasobeni(n,'m3-12','dilna-nasobilka-cela',[2,3,4,5,6,7,8,9],true),
  (n, jazyk) => deleni(n,'m3-12','dilna-nasobilka-cela',[2,3,4,5,6,7,8,9],true),
  (n, jazyk) => nasobeni(n,'m3-12','dilna-nasobilka-cela',[6,7,8,9],false),
  (n, jazyk) => deleni(n,'m3-12','dilna-nasobilka-cela',[6,7,8,9],false),
  (n, jazyk) => castPocet(n,'m3-12',[2,3,4,5,10]),
  (n, jazyk) => nasobeni(n,'m3-12','dilna-nasobilka-cela',[2,3,4,5,6,7,8,9],true),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseCelaNasobilka: MiseDefinice = {
  id: 'cela-nasobilka',
  svetId: 'samova-dilna',
  poradi: 212,
  dovednostIds: ['dilna-nasobilka-cela', 'dilna-zlomky'],
  nazevKlic: 'mise.cela-nasobilka.nazev',
  pribehKlic: 'mise.cela-nasobilka.pribeh',
  cilKlic: 'mise.cela-nasobilka.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-cela-nasobilka',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
