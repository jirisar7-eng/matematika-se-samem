import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { desetinneOdcitani } from './temata-desetinne-zlomky.ts';

// Mise 6 sveta 5 (ubirame-z-misy): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => desetinneOdcitani(n,'m5-06',0),
  (n, jazyk) => desetinneOdcitani(n,'m5-06',1),
  (n, jazyk) => desetinneOdcitani(n,'m5-06',2),
  (n, jazyk) => desetinneOdcitani(n,'m5-06',3),
  (n, jazyk) => desetinneOdcitani(n,'m5-06',4),
  (n, jazyk) => desetinneOdcitani(n,'m5-06',5),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseUbirameZMisy: MiseDefinice = {
  id: 'ubirame-z-misy',
  svetId: 'kuchyne-laborator',
  poradi: 406,
  dovednostIds: ['kuchyne-desetinne-scitani-odcitani'],
  nazevKlic: 'mise.ubirame-z-misy.nazev',
  pribehKlic: 'mise.ubirame-z-misy.pribeh',
  cilKlic: 'mise.ubirame-z-misy.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-ubirame-z-misy',
  pocetVariaci: 100,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
