import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { deleniRozklad } from './temata-nasobeni-deleni.ts';

// Mise 23 sveta 3 (deleni-rozkladem): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => deleniRozklad(n,'m3-23',0),
  (n, jazyk) => deleniRozklad(n,'m3-23',1),
  (n, jazyk) => deleniRozklad(n,'m3-23',2),
  (n, jazyk) => deleniRozklad(n,'m3-23',3),
  (n, jazyk) => deleniRozklad(n,'m3-23',4),
  (n, jazyk) => deleniRozklad(n,'m3-23',5),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseDeleniRozkladem: MiseDefinice = {
  id: 'deleni-rozkladem',
  svetId: 'samova-dilna',
  poradi: 223,
  dovednostIds: ['dilna-deleni-rozklad'],
  nazevKlic: 'mise.deleni-rozkladem.nazev',
  pribehKlic: 'mise.deleni-rozkladem.pribeh',
  cilKlic: 'mise.deleni-rozkladem.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-deleni-rozkladem',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
