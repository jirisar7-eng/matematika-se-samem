import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { zlomekDesetinne } from './temata-desetinne-zlomky.ts';

// Mise 12 sveta 5 (zlomky-a-desetinne): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => zlomekDesetinne(n,'m5-12',0),
  (n, jazyk) => zlomekDesetinne(n,'m5-12',1),
  (n, jazyk) => zlomekDesetinne(n,'m5-12',2),
  (n, jazyk) => zlomekDesetinne(n,'m5-12',3),
  (n, jazyk) => zlomekDesetinne(n,'m5-12',0),
  (n, jazyk) => zlomekDesetinne(n,'m5-12',3),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseZlomkyADesetinne: MiseDefinice = {
  id: 'zlomky-a-desetinne',
  svetId: 'kuchyne-laborator',
  poradi: 412,
  dovednostIds: ['kuchyne-zlomky-desetinne'],
  nazevKlic: 'mise.zlomky-a-desetinne.nazev',
  pribehKlic: 'mise.zlomky-a-desetinne.pribeh',
  cilKlic: 'mise.zlomky-a-desetinne.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-zlomky-a-desetinne',
  pocetVariaci: 80,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
