import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { nasobeni, deleni, castNazev, castPocet } from './temata-nasobeni-deleni.ts';

// Mise 7 sveta 3 (nasobilka-dvojky-trojky): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => nasobeni(n,'m3-07','dilna-nasobilka-2-3',[2,3],false),
  (n, jazyk) => deleni(n,'m3-07','dilna-nasobilka-2-3',[2,3],false),
  (n, jazyk) => castNazev(n,'m3-07',[2,3]),
  (n, jazyk) => nasobeni(n,'m3-07','dilna-nasobilka-2-3',[2,3],true),
  (n, jazyk) => deleni(n,'m3-07','dilna-nasobilka-2-3',[2,3],true),
  (n, jazyk) => castPocet(n,'m3-07',[2,3]),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseNasobilkaDvojkyTrojky: MiseDefinice = {
  id: 'nasobilka-dvojky-trojky',
  svetId: 'samova-dilna',
  poradi: 207,
  dovednostIds: ['dilna-nasobilka-2-3', 'dilna-zlomky'],
  nazevKlic: 'mise.nasobilka-dvojky-trojky.nazev',
  pribehKlic: 'mise.nasobilka-dvojky-trojky.pribeh',
  cilKlic: 'mise.nasobilka-dvojky-trojky.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-nasobilka-dvojky-trojky',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
