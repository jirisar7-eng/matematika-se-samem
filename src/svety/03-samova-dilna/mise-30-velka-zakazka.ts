import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { slovniUloha } from './temata-operace.ts';
import { obvodUloha } from './temata-mereni-geometrie.ts';

// Mise 30 sveta 3 (velka-zakazka): sablony z temata-*.ts, sloty v poradi
// pribeh -> ukazka -> spolecne -> samostatne -> oslava (PrubehMise).
const SLOTY: Array<(nahoda: Nahoda, jazyk: Jazyk) => Uloha> = [
  (n, jazyk) => slovniUloha(n,'m3-30',0),
  (n, jazyk) => slovniUloha(n,'m3-30',1),
  (n, jazyk) => slovniUloha(n,'m3-30',2),
  (n, jazyk) => slovniUloha(n,'m3-30',3),
  (n, jazyk) => obvodUloha(n,'m3-30',0),
  (n, jazyk) => slovniUloha(n,'m3-30',1),
];

function vytvor(nahoda: Nahoda, slot: number, jazyk: Jazyk): Uloha {
  return SLOTY[slot % SLOTY.length](nahoda, jazyk);
}

export const miseVelkaZakazka: MiseDefinice = {
  id: 'velka-zakazka',
  svetId: 'samova-dilna',
  poradi: 230,
  dovednostIds: ['dilna-slovni', 'dilna-obvod-plocha'],
  nazevKlic: 'mise.velka-zakazka.nazev',
  pribehKlic: 'mise.velka-zakazka.pribeh',
  cilKlic: 'mise.velka-zakazka.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-velka-zakazka',
  pocetVariaci: 70,
  generuj: (seed, jazyk = 'cs') => generujSloty(
    `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot, jazyk)),
  generujUkazku: (seed, jazyk = 'cs') => ukazkaZeSlotu(
    `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot, jazyk)),
};
