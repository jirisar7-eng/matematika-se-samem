import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { pisemnePlus } from './temata-operace.ts';

// Mise 4 sveta 3 (pisemne-scitani): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => pisemnePlus(n,'m3-04'),
  (n, jazyk) => pisemnePlus(n,'m3-04'),
  (n, jazyk) => pisemnePlus(n,'m3-04'),
  (n, jazyk) => pisemnePlus(n,'m3-04',true),
  (n, jazyk) => pisemnePlus(n,'m3-04',true),
  (n, jazyk) => pisemnePlus(n,'m3-04',true),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const misePisemneScitani: MiseDefinice = {
  id: 'pisemne-scitani',
  svetId: 'samova-dilna',
  poradi: 204,
  dovednostIds: ['dilna-pisemne'],
  nazevKlic: 'mise.pisemne-scitani.nazev',
  pribehKlic: 'mise.pisemne-scitani.pribeh',
  cilKlic: 'mise.pisemne-scitani.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-pisemne-scitani',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
