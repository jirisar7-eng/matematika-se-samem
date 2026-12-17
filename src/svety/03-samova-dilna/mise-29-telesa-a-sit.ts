import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { telesaUloha, sitUloha } from './temata-mereni-geometrie.ts';

// Mise 29 sveta 3 (telesa-a-sit): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => telesaUloha(n,'m3-29',0),
  (n, jazyk) => sitUloha(n,'m3-29',0),
  (n, jazyk) => telesaUloha(n,'m3-29',1),
  (n, jazyk) => sitUloha(n,'m3-29',1),
  (n, jazyk) => telesaUloha(n,'m3-29',2),
  (n, jazyk) => sitUloha(n,'m3-29',2),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseTelesaASit: MiseDefinice = {
  id: 'telesa-a-sit',
  svetId: 'samova-dilna',
  poradi: 229,
  dovednostIds: ['dilna-telesa-sit'],
  nazevKlic: 'mise.telesa-a-sit.nazev',
  pribehKlic: 'mise.telesa-a-sit.pribeh',
  cilKlic: 'mise.telesa-a-sit.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-telesa-a-sit',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
