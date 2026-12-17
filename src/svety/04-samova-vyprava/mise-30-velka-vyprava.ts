import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { slovniUloha, zlomekScitani, teplotaUloha, grafUloha } from './temata-zlomky-data.ts';
import { obsahUloha } from './temata-mereni-geometrie.ts';
import { pisemneNasobeniDvoj } from './temata-nasobeni-deleni.ts';

// Mise 30 sveta 4 (velka-vyprava): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => slovniUloha(n,'m4-30',jazyk,1),
  (n, jazyk) => zlomekScitani(n,'m4-30',0),
  (n, jazyk) => obsahUloha(n,'m4-30',1),
  (n, jazyk) => teplotaUloha(n,'m4-30',2),
  (n, jazyk) => pisemneNasobeniDvoj(n,'m4-30'),
  (n, jazyk) => grafUloha(n,'m4-30',2),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseVelkaVyprava: MiseDefinice = {
  id: 'velka-vyprava',
  svetId: 'samova-vyprava',
  poradi: 330,
  dovednostIds: ['vyprava-slovni', 'vyprava-zlomky-scitani', 'vyprava-obsah', 'vyprava-zaporna', 'vyprava-pisemne-nasobeni', 'vyprava-grafy'],
  nazevKlic: 'mise.velka-vyprava.nazev',
  pribehKlic: 'mise.velka-vyprava.pribeh',
  cilKlic: 'mise.velka-vyprava.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-velka-vyprava',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
