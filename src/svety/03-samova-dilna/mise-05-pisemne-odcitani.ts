import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { pisemneMinus } from './temata-operace.ts';

// Mise 5 sveta 3 (pisemne-odcitani): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => pisemneMinus(n,'m3-05'),
  (n, jazyk) => pisemneMinus(n,'m3-05'),
  (n, jazyk) => pisemneMinus(n,'m3-05'),
  (n, jazyk) => pisemneMinus(n,'m3-05',true),
  (n, jazyk) => pisemneMinus(n,'m3-05',true),
  (n, jazyk) => pisemneMinus(n,'m3-05',true),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const misePisemneOdcitani: MiseDefinice = {
  id: 'pisemne-odcitani',
  svetId: 'samova-dilna',
  poradi: 205,
  dovednostIds: ['dilna-pisemne'],
  nazevKlic: 'mise.pisemne-odcitani.nazev',
  pribehKlic: 'mise.pisemne-odcitani.pribeh',
  cilKlic: 'mise.pisemne-odcitani.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-pisemne-odcitani',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
