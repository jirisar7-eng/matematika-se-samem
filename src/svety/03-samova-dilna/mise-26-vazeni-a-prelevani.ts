import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { jednotkyHmotnostObjem } from './temata-mereni-geometrie.ts';

// Mise 26 sveta 3 (vazeni-a-prelevani): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => jednotkyHmotnostObjem(n,'m3-26',0),
  (n, jazyk) => jednotkyHmotnostObjem(n,'m3-26',1),
  (n, jazyk) => jednotkyHmotnostObjem(n,'m3-26',2),
  (n, jazyk) => jednotkyHmotnostObjem(n,'m3-26',3),
  (n, jazyk) => jednotkyHmotnostObjem(n,'m3-26',4),
  (n, jazyk) => jednotkyHmotnostObjem(n,'m3-26',5),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseVazeniAPrelevani: MiseDefinice = {
  id: 'vazeni-a-prelevani',
  svetId: 'samova-dilna',
  poradi: 226,
  dovednostIds: ['dilna-jednotky-hmotnost-objem'],
  nazevKlic: 'mise.vazeni-a-prelevani.nazev',
  pribehKlic: 'mise.vazeni-a-prelevani.pribeh',
  cilKlic: 'mise.vazeni-a-prelevani.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-vazeni-a-prelevani',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
