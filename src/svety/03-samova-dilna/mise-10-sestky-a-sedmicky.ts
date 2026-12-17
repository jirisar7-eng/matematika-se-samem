import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { nasobeni, deleni, castPocet } from './temata-nasobeni-deleni.ts';

// Mise 10 sveta 3 (sestky-a-sedmicky): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => nasobeni(n,'m3-10','dilna-nasobilka-6-7',[6,7],false),
  (n, jazyk) => deleni(n,'m3-10','dilna-nasobilka-6-7',[6,7],false),
  (n, jazyk) => castPocet(n,'m3-10',[6,7]),
  (n, jazyk) => nasobeni(n,'m3-10','dilna-nasobilka-6-7',[6,7],true),
  (n, jazyk) => deleni(n,'m3-10','dilna-nasobilka-6-7',[6,7],true),
  (n, jazyk) => nasobeni(n,'m3-10','dilna-nasobilka-6-7',[6,7],true),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseSestkyASedmicky: MiseDefinice = {
  id: 'sestky-a-sedmicky',
  svetId: 'samova-dilna',
  poradi: 210,
  dovednostIds: ['dilna-nasobilka-6-7', 'dilna-zlomky'],
  nazevKlic: 'mise.sestky-a-sedmicky.nazev',
  pribehKlic: 'mise.sestky-a-sedmicky.pribeh',
  cilKlic: 'mise.sestky-a-sedmicky.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-sestky-a-sedmicky',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
