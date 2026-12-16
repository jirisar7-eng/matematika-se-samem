import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { telesoNajdi, telesoPocitej } from './temata-geometrie.ts';

// Mise 20 sveta 2 (jehlan-a-kuzel): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => telesoNajdi(n),
  (n) => telesoPocitej(n),
  (n) => telesoNajdi(n),
  (n) => telesoPocitej(n),
  (n) => telesoNajdi(n),
  (n) => telesoPocitej(n),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const miseJehlanAKuzel: MiseDefinice = {
  id: 'jehlan-a-kuzel',
  svetId: 'mestecko-obchod',
  poradi: 120,
  dovednostIds: ['mestecko-telesa'],
  nazevKlic: 'mise.jehlan-a-kuzel.nazev',
  pribehKlic: 'mise.jehlan-a-kuzel.pribeh',
  cilKlic: 'mise.jehlan-a-kuzel.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-jehlan-a-kuzel',
  pocetVariaci: 838,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
