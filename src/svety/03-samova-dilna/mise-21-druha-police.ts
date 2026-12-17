import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { cisloZObrazku, zaokrouhleni } from './temata-cisla.ts';
import { plusDo1000, minusDo1000 } from './temata-operace.ts';
import { hodinyCtvrt } from './temata-mereni-geometrie.ts';

// Mise 21 sveta 3 (druha-police): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => cisloZObrazku(n,'m3-21',jazyk),
  (n, jazyk) => zaokrouhleni(n,'m3-21',jazyk,100),
  (n, jazyk) => plusDo1000(n,'m3-21'),
  (n, jazyk) => minusDo1000(n,'m3-21'),
  (n, jazyk) => hodinyCtvrt(n,'m3-21'),
  (n, jazyk) => plusDo1000(n,'m3-21',false),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseDruhaPolice: MiseDefinice = {
  id: 'druha-police',
  svetId: 'samova-dilna',
  poradi: 221,
  dovednostIds: ['dilna-cisla-1000', 'dilna-zaokrouhlovani', 'dilna-pocitani-1000', 'dilna-cas-kalendar'],
  nazevKlic: 'mise.druha-police.nazev',
  pribehKlic: 'mise.druha-police.pribeh',
  cilKlic: 'mise.druha-police.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-druha-police',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
