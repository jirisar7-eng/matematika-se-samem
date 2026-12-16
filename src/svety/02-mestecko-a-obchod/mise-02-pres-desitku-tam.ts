import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { prechodPlus } from './temata-pocitani.ts';

// Mise 2 sveta 2 (pres-desitku-tam): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda) => Uloha> = [
  (n) => prechodPlus(n),
  (n) => prechodPlus(n),
  (n) => prechodPlus(n),
  (n) => prechodPlus(n),
  (n) => prechodPlus(n),
  (n) => prechodPlus(n),
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda);
}

export const misePresDesitkuTam: MiseDefinice = {
  id: 'pres-desitku-tam',
  svetId: 'mestecko-obchod',
  poradi: 102,
  dovednostIds: ['mestecko-prechod-desitky'],
  nazevKlic: 'mise.pres-desitku-tam.nazev',
  pribehKlic: 'mise.pres-desitku-tam.pribeh',
  cilKlic: 'mise.pres-desitku-tam.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-pres-desitku-tam',
  pocetVariaci: 90,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
