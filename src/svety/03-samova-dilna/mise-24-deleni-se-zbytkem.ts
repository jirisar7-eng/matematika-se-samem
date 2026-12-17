import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { deleniSeZbytkem } from './temata-nasobeni-deleni.ts';

// Mise 24 sveta 3 (deleni-se-zbytkem): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => deleniSeZbytkem(n,'m3-24',0),
  (n, jazyk) => deleniSeZbytkem(n,'m3-24',1),
  (n, jazyk) => deleniSeZbytkem(n,'m3-24',2),
  (n, jazyk) => deleniSeZbytkem(n,'m3-24',3),
  (n, jazyk) => deleniSeZbytkem(n,'m3-24',4),
  (n, jazyk) => deleniSeZbytkem(n,'m3-24',5),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseDeleniSeZbytkem: MiseDefinice = {
  id: 'deleni-se-zbytkem',
  svetId: 'samova-dilna',
  poradi: 224,
  dovednostIds: ['dilna-deleni-zbytek'],
  nazevKlic: 'mise.deleni-se-zbytkem.nazev',
  pribehKlic: 'mise.deleni-se-zbytkem.pribeh',
  cilKlic: 'mise.deleni-se-zbytkem.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-deleni-se-zbytkem',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
