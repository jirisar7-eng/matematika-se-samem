import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { soumernostUloha, trojuhelnikUloha } from './temata-mereni-geometrie.ts';

// Mise 26 sveta 4 (soumernost-a-trojuhelnik): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => soumernostUloha(n,'m4-26',0),
  (n, jazyk) => trojuhelnikUloha(n,'m4-26',0),
  (n, jazyk) => soumernostUloha(n,'m4-26',1),
  (n, jazyk) => trojuhelnikUloha(n,'m4-26',1),
  (n, jazyk) => trojuhelnikUloha(n,'m4-26',2),
  (n, jazyk) => soumernostUloha(n,'m4-26',0),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseSoumernostATrojuhelnik: MiseDefinice = {
  id: 'soumernost-a-trojuhelnik',
  svetId: 'samova-vyprava',
  poradi: 326,
  dovednostIds: ['vyprava-soumernost-trojuhelnik'],
  nazevKlic: 'mise.soumernost-a-trojuhelnik.nazev',
  pribehKlic: 'mise.soumernost-a-trojuhelnik.pribeh',
  cilKlic: 'mise.soumernost-a-trojuhelnik.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-soumernost-a-trojuhelnik',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
