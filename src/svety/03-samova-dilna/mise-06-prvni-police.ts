import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { plusDo100, penizeVraceni, pisemnePlus, pisemneMinus, minusDo100 } from './temata-operace.ts';

// Mise 6 sveta 3 (prvni-police): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => plusDo100(n,'m3-06','dilna-opakovani'),
  (n, jazyk) => penizeVraceni(n,'m3-06'),
  (n, jazyk) => pisemnePlus(n,'m3-06'),
  (n, jazyk) => pisemneMinus(n,'m3-06'),
  (n, jazyk) => minusDo100(n,'m3-06','dilna-opakovani'),
  (n, jazyk) => pisemnePlus(n,'m3-06',true),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const misePrvniPolice: MiseDefinice = {
  id: 'prvni-police',
  svetId: 'samova-dilna',
  poradi: 206,
  dovednostIds: ['dilna-opakovani', 'dilna-penize', 'dilna-pisemne'],
  nazevKlic: 'mise.prvni-police.nazev',
  pribehKlic: 'mise.prvni-police.pribeh',
  cilKlic: 'mise.prvni-police.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-prvni-police',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
