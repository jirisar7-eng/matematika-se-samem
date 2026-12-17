import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { zlomekCast5 } from './temata-desetinne-zlomky.ts';

// Mise 11 sveta 5 (cast-z-kosiku): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => zlomekCast5(n,'m5-11',0),
  (n, jazyk) => zlomekCast5(n,'m5-11',1),
  (n, jazyk) => zlomekCast5(n,'m5-11',2),
  (n, jazyk) => zlomekCast5(n,'m5-11',0),
  (n, jazyk) => zlomekCast5(n,'m5-11',1),
  (n, jazyk) => zlomekCast5(n,'m5-11',2),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseCastZKosiku: MiseDefinice = {
  id: 'cast-z-kosiku',
  svetId: 'kuchyne-laborator',
  poradi: 411,
  dovednostIds: ['kuchyne-zlomky-cast'],
  nazevKlic: 'mise.cast-z-kosiku.nazev',
  pribehKlic: 'mise.cast-z-kosiku.pribeh',
  cilKlic: 'mise.cast-z-kosiku.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-cast-z-kosiku',
  pocetVariaci: 90,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
