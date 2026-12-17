import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { deleniZbytekVelke, pisemneDeleni } from './temata-nasobeni-deleni.ts';

// Mise 9 sveta 4 (deleni-se-zbytkem-na-vyprave): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => deleniZbytekVelke(n,'m4-09',0),
  (n, jazyk) => deleniZbytekVelke(n,'m4-09',1),
  (n, jazyk) => deleniZbytekVelke(n,'m4-09',2),
  (n, jazyk) => deleniZbytekVelke(n,'m4-09',0),
  (n, jazyk) => pisemneDeleni(n,'m4-09'),
  (n, jazyk) => deleniZbytekVelke(n,'m4-09',1),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseDeleniSeZbytkem: MiseDefinice = {
  id: 'deleni-se-zbytkem-na-vyprave',
  svetId: 'samova-vyprava',
  poradi: 309,
  dovednostIds: ['vyprava-deleni-zbytek', 'vyprava-pisemne-deleni'],
  nazevKlic: 'mise.deleni-se-zbytkem-na-vyprave.nazev',
  pribehKlic: 'mise.deleni-se-zbytkem-na-vyprave.pribeh',
  cilKlic: 'mise.deleni-se-zbytkem-na-vyprave.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-deleni-se-zbytkem-na-vyprave',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
