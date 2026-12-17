import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { zlomekOperace } from './temata-desetinne-zlomky.ts';

// Mise 10 sveta 5 (kolik-kolace-zbylo): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => zlomekOperace(n,'m5-10',0,'minus'),
  (n, jazyk) => zlomekOperace(n,'m5-10',1,'minus'),
  (n, jazyk) => zlomekOperace(n,'m5-10',2,'minus'),
  (n, jazyk) => zlomekOperace(n,'m5-10',3,'minus'),
  (n, jazyk) => zlomekOperace(n,'m5-10',0,'minus'),
  (n, jazyk) => zlomekOperace(n,'m5-10',1,'minus'),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseKolikKolaceZbylo: MiseDefinice = {
  id: 'kolik-kolace-zbylo',
  svetId: 'kuchyne-laborator',
  poradi: 410,
  dovednostIds: ['kuchyne-zlomky-operace'],
  nazevKlic: 'mise.kolik-kolace-zbylo.nazev',
  pribehKlic: 'mise.kolik-kolace-zbylo.pribeh',
  cilKlic: 'mise.kolik-kolace-zbylo.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-kolik-kolace-zbylo',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
