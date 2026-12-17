import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { rovnice } from './temata-nasobeni-deleni.ts';
import { prumerUloha } from './temata-zlomky-data.ts';

// Mise 28 sveta 4 (rovnice-a-prumer): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => rovnice(n,'m4-28',0),
  (n, jazyk) => prumerUloha(n,'m4-28',0),
  (n, jazyk) => rovnice(n,'m4-28',1),
  (n, jazyk) => prumerUloha(n,'m4-28',1),
  (n, jazyk) => rovnice(n,'m4-28',2),
  (n, jazyk) => prumerUloha(n,'m4-28',0),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseRovniceAPrumer: MiseDefinice = {
  id: 'rovnice-a-prumer',
  svetId: 'samova-vyprava',
  poradi: 328,
  dovednostIds: ['vyprava-rovnice-prumer'],
  nazevKlic: 'mise.rovnice-a-prumer.nazev',
  pribehKlic: 'mise.rovnice-a-prumer.pribeh',
  cilKlic: 'mise.rovnice-a-prumer.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-rovnice-a-prumer',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
