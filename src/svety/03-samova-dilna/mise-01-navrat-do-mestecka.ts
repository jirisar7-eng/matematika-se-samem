import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { plusDo100, minusDo100 } from './temata-operace.ts';
import { nasobeni, deleni } from './temata-nasobeni-deleni.ts';

// Mise 1 sveta 3 (navrat-do-mestecka): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => plusDo100(n,'m3-01','dilna-opakovani'),
  (n, jazyk) => minusDo100(n,'m3-01','dilna-opakovani'),
  (n, jazyk) => nasobeni(n,'m3-01','dilna-nasobilka-cela',[2,3,4,5,6,7,8,9],true),
  (n, jazyk) => deleni(n,'m3-01','dilna-nasobilka-cela',[2,3,4,5,6,7,8,9],true),
  (n, jazyk) => plusDo100(n,'m3-01','dilna-opakovani',false),
  (n, jazyk) => minusDo100(n,'m3-01','dilna-opakovani',false),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseNavratDoMestecka: MiseDefinice = {
  id: 'navrat-do-mestecka',
  svetId: 'samova-dilna',
  poradi: 201,
  dovednostIds: ['dilna-opakovani', 'dilna-nasobilka-cela'],
  nazevKlic: 'mise.navrat-do-mestecka.nazev',
  pribehKlic: 'mise.navrat-do-mestecka.pribeh',
  cilKlic: 'mise.navrat-do-mestecka.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-navrat-do-mestecka',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
