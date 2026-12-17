import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { nasobeni, deleni, castNazev, castPocet } from './temata-nasobeni-deleni.ts';

// Mise 8 sveta 3 (nula-jedna-desitka): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => nasobeni(n,'m3-08','dilna-nasobilka-0-1-10',[0,1,10],true),
  (n, jazyk) => deleni(n,'m3-08','dilna-nasobilka-0-1-10',[1,10],true),
  (n, jazyk) => castNazev(n,'m3-08',[10]),
  (n, jazyk) => nasobeni(n,'m3-08','dilna-nasobilka-0-1-10',[0,1,10],false),
  (n, jazyk) => deleni(n,'m3-08','dilna-nasobilka-0-1-10',[1,10],false),
  (n, jazyk) => castPocet(n,'m3-08',[10]),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseNulaJednaDesitka: MiseDefinice = {
  id: 'nula-jedna-desitka',
  svetId: 'samova-dilna',
  poradi: 208,
  dovednostIds: ['dilna-nasobilka-0-1-10', 'dilna-zlomky'],
  nazevKlic: 'mise.nula-jedna-desitka.nazev',
  pribehKlic: 'mise.nula-jedna-desitka.pribeh',
  cilKlic: 'mise.nula-jedna-desitka.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-nula-jedna-desitka',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
