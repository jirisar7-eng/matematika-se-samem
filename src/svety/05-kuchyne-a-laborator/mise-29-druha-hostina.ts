import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { zlomekOperace } from './temata-desetinne-zlomky.ts';
import { deleniDvojciferny, grafy5, prumer5 } from './temata-deleni-velka-data.ts';
import { souradnice5 } from './temata-geometrie-jednotky.ts';
import { cenySleva5 } from './temata-finance-slovni.ts';

// Mise 29 sveta 5 (druha-hostina): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => zlomekOperace(n,'m5-29',0,'plus'),
  (n, jazyk) => grafy5(n,'m5-29',2),
  (n, jazyk) => souradnice5(n,'m5-29',2),
  (n, jazyk) => cenySleva5(n,'m5-29',0,jazyk),
  (n, jazyk) => deleniDvojciferny(n,'m5-29',0),
  (n, jazyk) => prumer5(n,'m5-29',0),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseDruhaHostina: MiseDefinice = {
  id: 'druha-hostina',
  svetId: 'kuchyne-laborator',
  poradi: 429,
  dovednostIds: ['kuchyne-zlomky-operace', 'kuchyne-data-grafy', 'kuchyne-geometrie-souradnice', 'kuchyne-finance-ceny', 'kuchyne-deleni-dvojciferny', 'kuchyne-prumer'],
  nazevKlic: 'mise.druha-hostina.nazev',
  pribehKlic: 'mise.druha-hostina.pribeh',
  cilKlic: 'mise.druha-hostina.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-druha-hostina',
  pocetVariaci: 90,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
