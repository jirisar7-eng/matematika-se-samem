import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { nasobeniRozklad } from './temata-nasobeni-deleni.ts';

// Mise 22 sveta 3 (nasobeni-rozkladem): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => nasobeniRozklad(n,'m3-22',0),
  (n, jazyk) => nasobeniRozklad(n,'m3-22',1),
  (n, jazyk) => nasobeniRozklad(n,'m3-22',2),
  (n, jazyk) => nasobeniRozklad(n,'m3-22',3),
  (n, jazyk) => nasobeniRozklad(n,'m3-22',4),
  (n, jazyk) => nasobeniRozklad(n,'m3-22',5),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseNasobeniRozkladem: MiseDefinice = {
  id: 'nasobeni-rozkladem',
  svetId: 'samova-dilna',
  poradi: 222,
  dovednostIds: ['dilna-nasobeni-rozklad'],
  nazevKlic: 'mise.nasobeni-rozkladem.nazev',
  pribehKlic: 'mise.nasobeni-rozkladem.pribeh',
  cilKlic: 'mise.nasobeni-rozkladem.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-nasobeni-rozkladem',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
