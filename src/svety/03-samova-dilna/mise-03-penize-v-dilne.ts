import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { penizeSoucet, penizeVraceni, penizeChybi, penizePrevod } from './temata-operace.ts';

// Mise 3 sveta 3 (penize-v-dilne): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => penizeSoucet(n,'m3-03'),
  (n, jazyk) => penizeVraceni(n,'m3-03'),
  (n, jazyk) => penizeChybi(n,'m3-03'),
  (n, jazyk) => penizePrevod(n,'m3-03'),
  (n, jazyk) => penizeSoucet(n,'m3-03'),
  (n, jazyk) => penizeVraceni(n,'m3-03'),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const misePenizeVDilne: MiseDefinice = {
  id: 'penize-v-dilne',
  svetId: 'samova-dilna',
  poradi: 203,
  dovednostIds: ['dilna-penize'],
  nazevKlic: 'mise.penize-v-dilne.nazev',
  pribehKlic: 'mise.penize-v-dilne.pribeh',
  cilKlic: 'mise.penize-v-dilne.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-penize-v-dilne',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
