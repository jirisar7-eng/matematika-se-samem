import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { pisemnePlus, pisemneMinus, plusDo1000 } from './temata-operace.ts';

// Mise 20 sveta 3 (pisemne-do-tisice): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => pisemnePlus(n,'m3-20',true),
  (n, jazyk) => pisemneMinus(n,'m3-20',true),
  (n, jazyk) => pisemnePlus(n,'m3-20',true),
  (n, jazyk) => pisemneMinus(n,'m3-20',true),
  (n, jazyk) => plusDo1000(n,'m3-20',false),
  (n, jazyk) => pisemneMinus(n,'m3-20',true),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const misePisemneDoTisice: MiseDefinice = {
  id: 'pisemne-do-tisice',
  svetId: 'samova-dilna',
  poradi: 220,
  dovednostIds: ['dilna-pisemne', 'dilna-pocitani-1000'],
  nazevKlic: 'mise.pisemne-do-tisice.nazev',
  pribehKlic: 'mise.pisemne-do-tisice.pribeh',
  cilKlic: 'mise.pisemne-do-tisice.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-pisemne-do-tisice',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
