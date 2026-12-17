import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { plusDo100, minusDo100, viceCisel } from './temata-operace.ts';

// Mise 2 sveta 3 (pocitani-do-sta): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => plusDo100(n,'m3-02','dilna-pocitani-100'),
  (n, jazyk) => minusDo100(n,'m3-02','dilna-pocitani-100'),
  (n, jazyk) => plusDo100(n,'m3-02','dilna-pocitani-100',false),
  (n, jazyk) => minusDo100(n,'m3-02','dilna-pocitani-100',false),
  (n, jazyk) => viceCisel(n,'m3-02','dilna-pocitani-100'),
  (n, jazyk) => plusDo100(n,'m3-02','dilna-pocitani-100'),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const misePocitaniDoSta: MiseDefinice = {
  id: 'pocitani-do-sta',
  svetId: 'samova-dilna',
  poradi: 202,
  dovednostIds: ['dilna-pocitani-100'],
  nazevKlic: 'mise.pocitani-do-sta.nazev',
  pribehKlic: 'mise.pocitani-do-sta.pribeh',
  cilKlic: 'mise.pocitani-do-sta.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-pocitani-do-sta',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
