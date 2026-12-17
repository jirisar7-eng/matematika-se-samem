import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { opakovaniVypravy } from './temata-desetinne-zlomky.ts';

// Mise 1 sveta 5 (navrat-z-vypravy): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => opakovaniVypravy(n,'m5-01',0),
  (n, jazyk) => opakovaniVypravy(n,'m5-01',1),
  (n, jazyk) => opakovaniVypravy(n,'m5-01',2),
  (n, jazyk) => opakovaniVypravy(n,'m5-01',3),
  (n, jazyk) => opakovaniVypravy(n,'m5-01',1),
  (n, jazyk) => opakovaniVypravy(n,'m5-01',0),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseNavratZVypravy: MiseDefinice = {
  id: 'navrat-z-vypravy',
  svetId: 'kuchyne-laborator',
  poradi: 401,
  dovednostIds: ['kuchyne-opakovani'],
  nazevKlic: 'mise.navrat-z-vypravy.nazev',
  pribehKlic: 'mise.navrat-z-vypravy.pribeh',
  cilKlic: 'mise.navrat-z-vypravy.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-navrat-z-vypravy',
  pocetVariaci: 80,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
