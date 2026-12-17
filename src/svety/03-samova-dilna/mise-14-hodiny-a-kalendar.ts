import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { hodinyCtvrt, casPrevod, kalendarUloha } from './temata-mereni-geometrie.ts';

// Mise 14 sveta 3 (hodiny-a-kalendar): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => hodinyCtvrt(n,'m3-14'),
  (n, jazyk) => casPrevod(n,'m3-14',0),
  (n, jazyk) => kalendarUloha(n,'m3-14',0),
  (n, jazyk) => hodinyCtvrt(n,'m3-14'),
  (n, jazyk) => casPrevod(n,'m3-14',3),
  (n, jazyk) => kalendarUloha(n,'m3-14',1),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseHodinyAKalendar: MiseDefinice = {
  id: 'hodiny-a-kalendar',
  svetId: 'samova-dilna',
  poradi: 214,
  dovednostIds: ['dilna-cas-kalendar'],
  nazevKlic: 'mise.hodiny-a-kalendar.nazev',
  pribehKlic: 'mise.hodiny-a-kalendar.pribeh',
  cilKlic: 'mise.hodiny-a-kalendar.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-hodiny-a-kalendar',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
