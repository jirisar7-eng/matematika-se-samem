import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { kurzUloha } from './temata-finance-slovni.ts';

// Mise 27 sveta 5 (kurz-eura): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => kurzUloha(n,'m5-27',0),
  (n, jazyk) => kurzUloha(n,'m5-27',1),
  (n, jazyk) => kurzUloha(n,'m5-27',2),
  (n, jazyk) => kurzUloha(n,'m5-27',3),
  (n, jazyk) => kurzUloha(n,'m5-27',0),
  (n, jazyk) => kurzUloha(n,'m5-27',1),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseKurzEura: MiseDefinice = {
  id: 'kurz-eura',
  svetId: 'kuchyne-laborator',
  poradi: 427,
  dovednostIds: ['kuchyne-finance-kurz'],
  nazevKlic: 'mise.kurz-eura.nazev',
  pribehKlic: 'mise.kurz-eura.pribeh',
  cilKlic: 'mise.kurz-eura.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-kurz-eura',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
