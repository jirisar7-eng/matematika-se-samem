import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { nasobeni, deleni, castPocet } from './temata-nasobeni-deleni.ts';

// Mise 11 sveta 3 (osmicky-a-devitky): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => nasobeni(n,'m3-11','dilna-nasobilka-8-9',[8,9],false),
  (n, jazyk) => deleni(n,'m3-11','dilna-nasobilka-8-9',[8,9],false),
  (n, jazyk) => castPocet(n,'m3-11',[8,9]),
  (n, jazyk) => nasobeni(n,'m3-11','dilna-nasobilka-8-9',[8,9],true),
  (n, jazyk) => deleni(n,'m3-11','dilna-nasobilka-8-9',[8,9],true),
  (n, jazyk) => nasobeni(n,'m3-11','dilna-nasobilka-8-9',[8,9],true),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseOsmickyADevitky: MiseDefinice = {
  id: 'osmicky-a-devitky',
  svetId: 'samova-dilna',
  poradi: 211,
  dovednostIds: ['dilna-nasobilka-8-9', 'dilna-zlomky'],
  nazevKlic: 'mise.osmicky-a-devitky.nazev',
  pribehKlic: 'mise.osmicky-a-devitky.pribeh',
  cilKlic: 'mise.osmicky-a-devitky.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-osmicky-a-devitky',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
