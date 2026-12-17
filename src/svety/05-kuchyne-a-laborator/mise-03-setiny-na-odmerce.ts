import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { desetinneCteni } from './temata-desetinne-zlomky.ts';

// Mise 3 sveta 5 (setiny-na-odmerce): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => desetinneCteni(n,'m5-03',0,2),
  (n, jazyk) => desetinneCteni(n,'m5-03',1,2),
  (n, jazyk) => desetinneCteni(n,'m5-03',2,2),
  (n, jazyk) => desetinneCteni(n,'m5-03',3,2),
  (n, jazyk) => desetinneCteni(n,'m5-03',1,2),
  (n, jazyk) => desetinneCteni(n,'m5-03',3,2),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseSetinyNaOdmerce: MiseDefinice = {
  id: 'setiny-na-odmerce',
  svetId: 'kuchyne-laborator',
  poradi: 403,
  dovednostIds: ['kuchyne-desetinne-cteni'],
  nazevKlic: 'mise.setiny-na-odmerce.nazev',
  pribehKlic: 'mise.setiny-na-odmerce.pribeh',
  cilKlic: 'mise.setiny-na-odmerce.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-setiny-na-odmerce',
  pocetVariaci: 120,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
