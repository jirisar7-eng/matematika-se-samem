import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { kurzUloha, slovni5 } from './temata-finance-slovni.ts';
import { desetinneScitani, zlomekDesetinne } from './temata-desetinne-zlomky.ts';
import { povrchKvadr5 } from './temata-geometrie-jednotky.ts';
import { tabulky5 } from './temata-deleni-velka-data.ts';

// Mise 30 sveta 5 (velka-hostina): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => slovni5(n,'m5-30',0,jazyk),
  (n, jazyk) => desetinneScitani(n,'m5-30',3),
  (n, jazyk) => zlomekDesetinne(n,'m5-30',1),
  (n, jazyk) => povrchKvadr5(n,'m5-30',2),
  (n, jazyk) => kurzUloha(n,'m5-30',2),
  (n, jazyk) => tabulky5(n,'m5-30',1),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseVelkaHostina: MiseDefinice = {
  id: 'velka-hostina',
  svetId: 'kuchyne-laborator',
  poradi: 430,
  dovednostIds: ['kuchyne-slovni', 'kuchyne-desetinne-scitani-odcitani', 'kuchyne-zlomky-desetinne', 'kuchyne-geometrie-povrch', 'kuchyne-finance-kurz', 'kuchyne-data-tabulky'],
  nazevKlic: 'mise.velka-hostina.nazev',
  pribehKlic: 'mise.velka-hostina.pribeh',
  cilKlic: 'mise.velka-hostina.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-velka-hostina',
  pocetVariaci: 90,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
