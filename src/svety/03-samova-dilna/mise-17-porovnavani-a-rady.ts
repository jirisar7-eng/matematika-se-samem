import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { porovnaniTisice, sudaLicha, radaCisel } from './temata-cisla.ts';

// Mise 17 sveta 3 (porovnavani-a-rady): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => porovnaniTisice(n,'m3-17',jazyk),
  (n, jazyk) => sudaLicha(n,'m3-17','dilna-porovnavani'),
  (n, jazyk) => radaCisel(n,'m3-17',jazyk),
  (n, jazyk) => porovnaniTisice(n,'m3-17',jazyk),
  (n, jazyk) => radaCisel(n,'m3-17',jazyk),
  (n, jazyk) => sudaLicha(n,'m3-17','dilna-porovnavani'),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const misePorovnavaniARady: MiseDefinice = {
  id: 'porovnavani-a-rady',
  svetId: 'samova-dilna',
  poradi: 217,
  dovednostIds: ['dilna-porovnavani'],
  nazevKlic: 'mise.porovnavani-a-rady.nazev',
  pribehKlic: 'mise.porovnavani-a-rady.pribeh',
  cilKlic: 'mise.porovnavani-a-rady.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-porovnavani-a-rady',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
