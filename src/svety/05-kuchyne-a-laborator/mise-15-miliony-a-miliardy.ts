import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { velkaCisla } from './temata-deleni-velka-data.ts';

// Mise 15 sveta 5 (miliony-a-miliardy): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => velkaCisla(n,'m5-15',0),
  (n, jazyk) => velkaCisla(n,'m5-15',1),
  (n, jazyk) => velkaCisla(n,'m5-15',2),
  (n, jazyk) => velkaCisla(n,'m5-15',3),
  (n, jazyk) => velkaCisla(n,'m5-15',1),
  (n, jazyk) => velkaCisla(n,'m5-15',2),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseMilionyAMiliardy: MiseDefinice = {
  id: 'miliony-a-miliardy',
  svetId: 'kuchyne-laborator',
  poradi: 415,
  dovednostIds: ['kuchyne-velka-cisla'],
  nazevKlic: 'mise.miliony-a-miliardy.nazev',
  pribehKlic: 'mise.miliony-a-miliardy.pribeh',
  cilKlic: 'mise.miliony-a-miliardy.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-miliony-a-miliardy',
  pocetVariaci: 150,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
