import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { pisemneNasobeniDvoj, pisemneNasobeni, nulyCinitel } from './temata-nasobeni-deleni.ts';

// Mise 7 sveta 4 (pisemne-nasobeni-dvojciferne): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => pisemneNasobeniDvoj(n,'m4-07'),
  (n, jazyk) => pisemneNasobeni(n,'m4-07'),
  (n, jazyk) => pisemneNasobeniDvoj(n,'m4-07'),
  (n, jazyk) => pisemneNasobeniDvoj(n,'m4-07'),
  (n, jazyk) => nulyCinitel(n,'m4-07',0),
  (n, jazyk) => pisemneNasobeniDvoj(n,'m4-07'),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const misePisemneNasobeniDvoj: MiseDefinice = {
  id: 'pisemne-nasobeni-dvojciferne',
  svetId: 'samova-vyprava',
  poradi: 307,
  dovednostIds: ['vyprava-pisemne-nasobeni', 'vyprava-nuly'],
  nazevKlic: 'mise.pisemne-nasobeni-dvojciferne.nazev',
  pribehKlic: 'mise.pisemne-nasobeni-dvojciferne.pribeh',
  cilKlic: 'mise.pisemne-nasobeni-dvojciferne.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-pisemne-nasobeni-dvojciferne',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
