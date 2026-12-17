import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { plusDo1000, minusDo1000 } from './temata-operace.ts';

// Mise 19 sveta 3 (pocitani-do-tisice): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => plusDo1000(n,'m3-19'),
  (n, jazyk) => minusDo1000(n,'m3-19'),
  (n, jazyk) => plusDo1000(n,'m3-19',false),
  (n, jazyk) => minusDo1000(n,'m3-19',false),
  (n, jazyk) => plusDo1000(n,'m3-19'),
  (n, jazyk) => minusDo1000(n,'m3-19'),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const misePocitaniDoTisice: MiseDefinice = {
  id: 'pocitani-do-tisice',
  svetId: 'samova-dilna',
  poradi: 219,
  dovednostIds: ['dilna-pocitani-1000'],
  nazevKlic: 'mise.pocitani-do-tisice.nazev',
  pribehKlic: 'mise.pocitani-do-tisice.pribeh',
  cilKlic: 'mise.pocitani-do-tisice.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-pocitani-do-tisice',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
