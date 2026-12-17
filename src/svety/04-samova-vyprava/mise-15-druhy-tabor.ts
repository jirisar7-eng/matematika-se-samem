import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { radovaHodnotaVelka, zaokrouhleniVelke, porovnaniVelkych } from './temata-velka-cisla.ts';
import { pisemneDeleni, deleniZbytekVelke } from './temata-nasobeni-deleni.ts';
import { slovniUloha } from './temata-zlomky-data.ts';

// Mise 15 sveta 4 (druhy-tabor): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => radovaHodnotaVelka(n,'m4-15',1000000),
  (n, jazyk) => pisemneDeleni(n,'m4-15'),
  (n, jazyk) => zaokrouhleniVelke(n,'m4-15',1000),
  (n, jazyk) => deleniZbytekVelke(n,'m4-15',0),
  (n, jazyk) => porovnaniVelkych(n,'m4-15',1000000,'vetsi'),
  (n, jazyk) => slovniUloha(n,'m4-15',jazyk,0),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseDruhyTabor: MiseDefinice = {
  id: 'druhy-tabor',
  svetId: 'samova-vyprava',
  poradi: 315,
  dovednostIds: ['vyprava-cisla-milion', 'vyprava-pisemne-deleni', 'vyprava-zaokrouhlovani-odhad', 'vyprava-deleni-zbytek', 'vyprava-porovnavani-velkych', 'vyprava-slovni'],
  nazevKlic: 'mise.druhy-tabor.nazev',
  pribehKlic: 'mise.druhy-tabor.pribeh',
  cilKlic: 'mise.druhy-tabor.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-druhy-tabor',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
