import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { zaokrouhleni, odhad } from './temata-cisla.ts';

// Mise 18 sveta 3 (zaokrouhlovani-v-dilne): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => zaokrouhleni(n,'m3-18',jazyk,10),
  (n, jazyk) => zaokrouhleni(n,'m3-18',jazyk,100),
  (n, jazyk) => odhad(n,'m3-18',jazyk),
  (n, jazyk) => zaokrouhleni(n,'m3-18',jazyk,10),
  (n, jazyk) => zaokrouhleni(n,'m3-18',jazyk,100),
  (n, jazyk) => odhad(n,'m3-18',jazyk),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseZaokrouhlovaniVDilne: MiseDefinice = {
  id: 'zaokrouhlovani-v-dilne',
  svetId: 'samova-dilna',
  poradi: 218,
  dovednostIds: ['dilna-zaokrouhlovani'],
  nazevKlic: 'mise.zaokrouhlovani-v-dilne.nazev',
  pribehKlic: 'mise.zaokrouhlovani-v-dilne.pribeh',
  cilKlic: 'mise.zaokrouhlovani-v-dilne.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-zaokrouhlovani-v-dilne',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
