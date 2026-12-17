import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { desetinnePorovnani } from './temata-desetinne-zlomky.ts';

// Mise 4 sveta 5 (ktera-misa-je-plnejsi): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => desetinnePorovnani(n,'m5-04',0),
  (n, jazyk) => desetinnePorovnani(n,'m5-04',1),
  (n, jazyk) => desetinnePorovnani(n,'m5-04',2),
  (n, jazyk) => desetinnePorovnani(n,'m5-04',3),
  (n, jazyk) => desetinnePorovnani(n,'m5-04',0),
  (n, jazyk) => desetinnePorovnani(n,'m5-04',2),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseKteraMisa: MiseDefinice = {
  id: 'ktera-misa-je-plnejsi',
  svetId: 'kuchyne-laborator',
  poradi: 404,
  dovednostIds: ['kuchyne-desetinne-porovnani'],
  nazevKlic: 'mise.ktera-misa-je-plnejsi.nazev',
  pribehKlic: 'mise.ktera-misa-je-plnejsi.pribeh',
  cilKlic: 'mise.ktera-misa-je-plnejsi.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-ktera-misa-je-plnejsi',
  pocetVariaci: 90,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
