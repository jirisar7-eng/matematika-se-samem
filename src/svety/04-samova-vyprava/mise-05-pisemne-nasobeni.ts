import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { pisemneNasobeni, nulyCinitel } from './temata-nasobeni-deleni.ts';
import { odhadSoucinu } from './temata-velka-cisla.ts';

// Mise 5 sveta 4 (pisemne-nasobeni): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => pisemneNasobeni(n,'m4-05'),
  (n, jazyk) => pisemneNasobeni(n,'m4-05'),
  (n, jazyk) => nulyCinitel(n,'m4-05',0),
  (n, jazyk) => pisemneNasobeni(n,'m4-05',true),
  (n, jazyk) => pisemneNasobeni(n,'m4-05'),
  (n, jazyk) => odhadSoucinu(n,'m4-05'),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const misePisemneNasobeni: MiseDefinice = {
  id: 'pisemne-nasobeni',
  svetId: 'samova-vyprava',
  poradi: 305,
  dovednostIds: ['vyprava-pisemne-nasobeni', 'vyprava-nuly', 'vyprava-zaokrouhlovani-odhad'],
  nazevKlic: 'mise.pisemne-nasobeni.nazev',
  pribehKlic: 'mise.pisemne-nasobeni.pribeh',
  cilKlic: 'mise.pisemne-nasobeni.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-pisemne-nasobeni',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
