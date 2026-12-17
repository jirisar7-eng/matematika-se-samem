import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { desetinneScitani } from './temata-desetinne-zlomky.ts';

// Mise 5 sveta 5 (pridavame-suroviny): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => desetinneScitani(n,'m5-05',0),
  (n, jazyk) => desetinneScitani(n,'m5-05',1),
  (n, jazyk) => desetinneScitani(n,'m5-05',2),
  (n, jazyk) => desetinneScitani(n,'m5-05',3),
  (n, jazyk) => desetinneScitani(n,'m5-05',4),
  (n, jazyk) => desetinneScitani(n,'m5-05',5),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const misePridavameSuroviny: MiseDefinice = {
  id: 'pridavame-suroviny',
  svetId: 'kuchyne-laborator',
  poradi: 405,
  dovednostIds: ['kuchyne-desetinne-scitani-odcitani'],
  nazevKlic: 'mise.pridavame-suroviny.nazev',
  pribehKlic: 'mise.pridavame-suroviny.pribeh',
  cilKlic: 'mise.pridavame-suroviny.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-pridavame-suroviny',
  pocetVariaci: 100,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
