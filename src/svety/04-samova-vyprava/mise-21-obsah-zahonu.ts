import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { obsahUloha, obvodUloha } from './temata-mereni-geometrie.ts';

// Mise 21 sveta 4 (obsah-zahonu): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => obsahUloha(n,'m4-21',0),
  (n, jazyk) => obsahUloha(n,'m4-21',1),
  (n, jazyk) => obsahUloha(n,'m4-21',2),
  (n, jazyk) => obsahUloha(n,'m4-21',0),
  (n, jazyk) => obvodUloha(n,'m4-21',0),
  (n, jazyk) => obsahUloha(n,'m4-21',1),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseObsahZahonu: MiseDefinice = {
  id: 'obsah-zahonu',
  svetId: 'samova-vyprava',
  poradi: 321,
  dovednostIds: ['vyprava-obsah', 'vyprava-obvod'],
  nazevKlic: 'mise.obsah-zahonu.nazev',
  pribehKlic: 'mise.obsah-zahonu.pribeh',
  cilKlic: 'mise.obsah-zahonu.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-obsah-zahonu',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
