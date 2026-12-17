import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { porovnaniVelkych, radaVelkych } from './temata-velka-cisla.ts';

// Mise 12 sveta 4 (porovnavani-velkych-cisel): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => porovnaniVelkych(n,'m4-12',1000000,'vetsi'),
  (n, jazyk) => porovnaniVelkych(n,'m4-12',1000000,'mensi'),
  (n, jazyk) => radaVelkych(n,'m4-12',1000000),
  (n, jazyk) => radaVelkych(n,'m4-12',10000),
  (n, jazyk) => porovnaniVelkych(n,'m4-12',10000,'vetsi'),
  (n, jazyk) => radaVelkych(n,'m4-12',1000000),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const misePorovnavaniVelkych: MiseDefinice = {
  id: 'porovnavani-velkych-cisel',
  svetId: 'samova-vyprava',
  poradi: 312,
  dovednostIds: ['vyprava-porovnavani-velkych'],
  nazevKlic: 'mise.porovnavani-velkych-cisel.nazev',
  pribehKlic: 'mise.porovnavani-velkych-cisel.pribeh',
  cilKlic: 'mise.porovnavani-velkych-cisel.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-porovnavani-velkych-cisel',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
