import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { desetinneCteni } from './temata-desetinne-zlomky.ts';

// Mise 2 sveta 5 (vaha-v-kuchyni): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => desetinneCteni(n,'m5-02',0,1),
  (n, jazyk) => desetinneCteni(n,'m5-02',1,1),
  (n, jazyk) => desetinneCteni(n,'m5-02',2,1),
  (n, jazyk) => desetinneCteni(n,'m5-02',3,1),
  (n, jazyk) => desetinneCteni(n,'m5-02',0,1),
  (n, jazyk) => desetinneCteni(n,'m5-02',2,1),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseVahaVKuchyni: MiseDefinice = {
  id: 'vaha-v-kuchyni',
  svetId: 'kuchyne-laborator',
  poradi: 402,
  dovednostIds: ['kuchyne-desetinne-cteni'],
  nazevKlic: 'mise.vaha-v-kuchyni.nazev',
  pribehKlic: 'mise.vaha-v-kuchyni.pribeh',
  cilKlic: 'mise.vaha-v-kuchyni.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-vaha-v-kuchyni',
  pocetVariaci: 90,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
