import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { cenySleva5 } from './temata-finance-slovni.ts';

// Mise 26 sveta 5 (ceny-a-slevy): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => cenySleva5(n,'m5-26',0,jazyk),
  (n, jazyk) => cenySleva5(n,'m5-26',1,jazyk),
  (n, jazyk) => cenySleva5(n,'m5-26',2,jazyk),
  (n, jazyk) => cenySleva5(n,'m5-26',3,jazyk),
  (n, jazyk) => cenySleva5(n,'m5-26',0,jazyk),
  (n, jazyk) => cenySleva5(n,'m5-26',3,jazyk),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseCenyASlevy: MiseDefinice = {
  id: 'ceny-a-slevy',
  svetId: 'kuchyne-laborator',
  poradi: 426,
  dovednostIds: ['kuchyne-finance-ceny'],
  nazevKlic: 'mise.ceny-a-slevy.nazev',
  pribehKlic: 'mise.ceny-a-slevy.pribeh',
  cilKlic: 'mise.ceny-a-slevy.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-ceny-a-slevy',
  pocetVariaci: 90,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
