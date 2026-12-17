import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { velkaPocitaniZaokr } from './temata-deleni-velka-data.ts';

// Mise 16 sveta 5 (zaokrouhlujeme-nakup): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => velkaPocitaniZaokr(n,'m5-16',0),
  (n, jazyk) => velkaPocitaniZaokr(n,'m5-16',1),
  (n, jazyk) => velkaPocitaniZaokr(n,'m5-16',2),
  (n, jazyk) => velkaPocitaniZaokr(n,'m5-16',3),
  (n, jazyk) => velkaPocitaniZaokr(n,'m5-16',0),
  (n, jazyk) => velkaPocitaniZaokr(n,'m5-16',3),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseZaokrouhlujemeNakup: MiseDefinice = {
  id: 'zaokrouhlujeme-nakup',
  svetId: 'kuchyne-laborator',
  poradi: 416,
  dovednostIds: ['kuchyne-velka-pocitani'],
  nazevKlic: 'mise.zaokrouhlujeme-nakup.nazev',
  pribehKlic: 'mise.zaokrouhlujeme-nakup.pribeh',
  cilKlic: 'mise.zaokrouhlujeme-nakup.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-zaokrouhlujeme-nakup',
  pocetVariaci: 120,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
