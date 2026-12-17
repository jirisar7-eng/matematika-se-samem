import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { tabulky5 } from './temata-deleni-velka-data.ts';

// Mise 17 sveta 5 (tabulka-receptu): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => tabulky5(n,'m5-17',0),
  (n, jazyk) => tabulky5(n,'m5-17',1),
  (n, jazyk) => tabulky5(n,'m5-17',2),
  (n, jazyk) => tabulky5(n,'m5-17',3),
  (n, jazyk) => tabulky5(n,'m5-17',0),
  (n, jazyk) => tabulky5(n,'m5-17',3),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseTabulkaReceptu: MiseDefinice = {
  id: 'tabulka-receptu',
  svetId: 'kuchyne-laborator',
  poradi: 417,
  dovednostIds: ['kuchyne-data-tabulky'],
  nazevKlic: 'mise.tabulka-receptu.nazev',
  pribehKlic: 'mise.tabulka-receptu.pribeh',
  cilKlic: 'mise.tabulka-receptu.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-tabulka-receptu',
  pocetVariaci: 100,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
