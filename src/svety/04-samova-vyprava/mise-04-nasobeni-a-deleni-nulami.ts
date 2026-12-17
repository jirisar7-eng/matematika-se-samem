import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { nulyOperace, nulyCinitel } from './temata-nasobeni-deleni.ts';

// Mise 4 sveta 4 (nasobeni-a-deleni-nulami): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => nulyOperace(n,'m4-04',0),
  (n, jazyk) => nulyOperace(n,'m4-04',1),
  (n, jazyk) => nulyCinitel(n,'m4-04',0),
  (n, jazyk) => nulyCinitel(n,'m4-04',1),
  (n, jazyk) => nulyOperace(n,'m4-04',0),
  (n, jazyk) => nulyCinitel(n,'m4-04',0),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseNasobeniADeleniNulami: MiseDefinice = {
  id: 'nasobeni-a-deleni-nulami',
  svetId: 'samova-vyprava',
  poradi: 304,
  dovednostIds: ['vyprava-nuly'],
  nazevKlic: 'mise.nasobeni-a-deleni-nulami.nazev',
  pribehKlic: 'mise.nasobeni-a-deleni-nulami.pribeh',
  cilKlic: 'mise.nasobeni-a-deleni-nulami.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-nasobeni-a-deleni-nulami',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
