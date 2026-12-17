import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { chybejiciCislo } from './temata-operace.ts';

// Mise 15 sveta 3 (zkouska-spravnosti): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => chybejiciCislo(n,'m3-15','plus'),
  (n, jazyk) => chybejiciCislo(n,'m3-15','minus'),
  (n, jazyk) => chybejiciCislo(n,'m3-15','krat'),
  (n, jazyk) => chybejiciCislo(n,'m3-15','plus'),
  (n, jazyk) => chybejiciCislo(n,'m3-15','minus'),
  (n, jazyk) => chybejiciCislo(n,'m3-15','krat'),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseZkouskaSpravnosti: MiseDefinice = {
  id: 'zkouska-spravnosti',
  svetId: 'samova-dilna',
  poradi: 215,
  dovednostIds: ['dilna-zkouska'],
  nazevKlic: 'mise.zkouska-spravnosti.nazev',
  pribehKlic: 'mise.zkouska-spravnosti.pribeh',
  cilKlic: 'mise.zkouska-spravnosti.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-zkouska-spravnosti',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
