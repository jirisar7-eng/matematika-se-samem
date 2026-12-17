import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { zaokrouhleniVelke, odhadSouctu, odhadSoucinu } from './temata-velka-cisla.ts';
import { odhadPodilu } from './temata-nasobeni-deleni.ts';

// Mise 10 sveta 4 (odhad-a-zaokrouhlovani): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => zaokrouhleniVelke(n,'m4-10',100),
  (n, jazyk) => zaokrouhleniVelke(n,'m4-10',1000),
  (n, jazyk) => odhadSouctu(n,'m4-10'),
  (n, jazyk) => odhadSoucinu(n,'m4-10'),
  (n, jazyk) => odhadPodilu(n,'m4-10'),
  (n, jazyk) => zaokrouhleniVelke(n,'m4-10',1000),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseOdhadAZaokrouhlovani: MiseDefinice = {
  id: 'odhad-a-zaokrouhlovani',
  svetId: 'samova-vyprava',
  poradi: 310,
  dovednostIds: ['vyprava-zaokrouhlovani-odhad'],
  nazevKlic: 'mise.odhad-a-zaokrouhlovani.nazev',
  pribehKlic: 'mise.odhad-a-zaokrouhlovani.pribeh',
  cilKlic: 'mise.odhad-a-zaokrouhlovani.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-odhad-a-zaokrouhlovani',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
