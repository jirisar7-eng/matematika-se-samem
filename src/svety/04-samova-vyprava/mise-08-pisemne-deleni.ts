import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { pisemneDeleni, nulyOperace, odhadPodilu } from './temata-nasobeni-deleni.ts';

// Mise 8 sveta 4 (pisemne-deleni): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => pisemneDeleni(n,'m4-08'),
  (n, jazyk) => pisemneDeleni(n,'m4-08'),
  (n, jazyk) => nulyOperace(n,'m4-08',1),
  (n, jazyk) => pisemneDeleni(n,'m4-08',true),
  (n, jazyk) => pisemneDeleni(n,'m4-08'),
  (n, jazyk) => odhadPodilu(n,'m4-08'),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const misePisemneDeleni: MiseDefinice = {
  id: 'pisemne-deleni',
  svetId: 'samova-vyprava',
  poradi: 308,
  dovednostIds: ['vyprava-pisemne-deleni', 'vyprava-nuly', 'vyprava-zaokrouhlovani-odhad'],
  nazevKlic: 'mise.pisemne-deleni.nazev',
  pribehKlic: 'mise.pisemne-deleni.pribeh',
  cilKlic: 'mise.pisemne-deleni.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-pisemne-deleni',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
