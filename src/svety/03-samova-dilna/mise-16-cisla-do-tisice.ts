import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { radovaHodnota, cisloZObrazku, rozkladTisice, sousedTisice } from './temata-cisla.ts';

// Mise 16 sveta 3 (cisla-do-tisice): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => radovaHodnota(n,'m3-16',jazyk),
  (n, jazyk) => cisloZObrazku(n,'m3-16',jazyk),
  (n, jazyk) => rozkladTisice(n,'m3-16',jazyk),
  (n, jazyk) => sousedTisice(n,'m3-16',jazyk,'za'),
  (n, jazyk) => sousedTisice(n,'m3-16',jazyk,'pred'),
  (n, jazyk) => cisloZObrazku(n,'m3-16',jazyk),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseCislaDoTisice: MiseDefinice = {
  id: 'cisla-do-tisice',
  svetId: 'samova-dilna',
  poradi: 216,
  dovednostIds: ['dilna-cisla-1000'],
  nazevKlic: 'mise.cisla-do-tisice.nazev',
  pribehKlic: 'mise.cisla-do-tisice.pribeh',
  cilKlic: 'mise.cisla-do-tisice.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-cisla-do-tisice',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
