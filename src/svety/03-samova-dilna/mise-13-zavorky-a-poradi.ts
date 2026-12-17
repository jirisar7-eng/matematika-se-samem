import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { zavorky } from './temata-operace.ts';

// Mise 13 sveta 3 (zavorky-a-poradi): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => zavorky(n,'m3-13','plus'),
  (n, jazyk) => zavorky(n,'m3-13','krat'),
  (n, jazyk) => zavorky(n,'m3-13','poradi'),
  (n, jazyk) => zavorky(n,'m3-13','plus'),
  (n, jazyk) => zavorky(n,'m3-13','krat'),
  (n, jazyk) => zavorky(n,'m3-13','poradi'),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseZavorkyAPoradi: MiseDefinice = {
  id: 'zavorky-a-poradi',
  svetId: 'samova-dilna',
  poradi: 213,
  dovednostIds: ['dilna-zavorky'],
  nazevKlic: 'mise.zavorky-a-poradi.nazev',
  pribehKlic: 'mise.zavorky-a-poradi.pribeh',
  cilKlic: 'mise.zavorky-a-poradi.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-zavorky-a-poradi',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
