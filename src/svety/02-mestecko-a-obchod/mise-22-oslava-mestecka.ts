import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { dvojciferna, minceSoucet } from './temata-pocitani.ts';
import { telesoNajdi, telesoPocitej, zebraRadaCisel, zebraVetrelec } from './temata-geometrie.ts';

// Mise 22 sveta 2 (oslava-mestecka): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => telesoNajdi(n),
  (n) => zebraRadaCisel(n),
  (n) => dvojciferna(n, 'plus'),
  (n) => telesoPocitej(n),
  (n) => zebraVetrelec(n),
  (n) => minceSoucet(n),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const miseOslavaMestecka: MiseDefinice = {
  id: 'oslava-mestecka',
  svetId: 'mestecko-obchod',
  poradi: 122,
  dovednostIds: ['mestecko-telesa', 'mestecko-logika-zebry', 'mestecko-dvojciferna-bez-prechodu', 'mestecko-mince'],
  nazevKlic: 'mise.oslava-mestecka.nazev',
  pribehKlic: 'mise.oslava-mestecka.pribeh',
  cilKlic: 'mise.oslava-mestecka.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-oslava-mestecka',
  pocetVariaci: 1268,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
