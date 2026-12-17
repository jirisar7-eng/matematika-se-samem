import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { desetinneCteni, desetinneNuly, desetinneOdcitani, desetinnePorovnani, desetinneScitani } from './temata-desetinne-zlomky.ts';

// Mise 8 sveta 5 (prvni-hostina): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => desetinneCteni(n,'m5-08',0,2),
  (n, jazyk) => desetinnePorovnani(n,'m5-08',0),
  (n, jazyk) => desetinneScitani(n,'m5-08',2),
  (n, jazyk) => desetinneOdcitani(n,'m5-08',1),
  (n, jazyk) => desetinneNuly(n,'m5-08',0),
  (n, jazyk) => desetinnePorovnani(n,'m5-08',2),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const misePrvniHostina: MiseDefinice = {
  id: 'prvni-hostina',
  svetId: 'kuchyne-laborator',
  poradi: 408,
  dovednostIds: ['kuchyne-desetinne-cteni', 'kuchyne-desetinne-porovnani', 'kuchyne-desetinne-scitani-odcitani', 'kuchyne-desetinne-nuly'],
  nazevKlic: 'mise.prvni-hostina.nazev',
  pribehKlic: 'mise.prvni-hostina.pribeh',
  cilKlic: 'mise.prvni-hostina.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-prvni-hostina',
  pocetVariaci: 90,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
