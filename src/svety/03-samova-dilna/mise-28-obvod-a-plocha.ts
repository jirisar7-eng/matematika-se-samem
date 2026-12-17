import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { obvodUloha, plochaUloha } from './temata-mereni-geometrie.ts';

// Mise 28 sveta 3 (obvod-a-plocha): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => obvodUloha(n,'m3-28',0),
  (n, jazyk) => plochaUloha(n,'m3-28'),
  (n, jazyk) => obvodUloha(n,'m3-28',2),
  (n, jazyk) => plochaUloha(n,'m3-28'),
  (n, jazyk) => obvodUloha(n,'m3-28',1),
  (n, jazyk) => plochaUloha(n,'m3-28'),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseObvodAPlocha: MiseDefinice = {
  id: 'obvod-a-plocha',
  svetId: 'samova-dilna',
  poradi: 228,
  dovednostIds: ['dilna-obvod-plocha'],
  nazevKlic: 'mise.obvod-a-plocha.nazev',
  pribehKlic: 'mise.obvod-a-plocha.pribeh',
  cilKlic: 'mise.obvod-a-plocha.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-obvod-a-plocha',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
