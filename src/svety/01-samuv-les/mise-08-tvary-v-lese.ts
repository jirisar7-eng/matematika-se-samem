import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, TvarDruh, Uloha } from '../../mise/typy.ts';
import { ciselnaUloha, generujSloty, ukazkaZeSlotu } from './pomocnici.ts';

// Mise 8: zakladni tvary. Sloty stridaji "najdi tvar" (moznosti
// jsou tvary kreslene kodem) a "spocitej tvary" (ciselne moznosti).
const TVARY: TvarDruh[] = ['kruh', 'ctverec', 'trojuhelnik', 'obdelnik'];

function najdiUloha(nahoda: Nahoda): Uloha {
  const hledany = nahoda.vyber(TVARY);
  const ostatni = nahoda.zamichej(TVARY.filter((t) => t !== hledany)).slice(0, 2);
  const moznostiTvary = nahoda.zamichej([hledany, ...ostatni]);
  return {
    id: 'm8',
    dovednostId: 'les-tvary',
    zadaniKlic: `zadani.m8.najdi.${hledany}`,
    parametry: { a: 1, vysledek: 1 },
    vizual: { typ: 'zadny' },
    moznosti: moznostiTvary.map((tvar) => ({ id: `tvar-${tvar}`, tvar })),
    spravnaId: `tvar-${hledany}`,
    napovedyKlice: ['napoveda.m8.najdi.1', 'napoveda.m8.najdi.2', 'napoveda.m8.najdi.3'],
    vysvetleniKlic: `vysvetleni.m8.najdi.${hledany}`,
    kontrola: { operace: 'tvar', a: 1, b: 0, vysledek: 1, tvar: hledany },
  };
}

function pocitejUloha(nahoda: Nahoda): Uloha {
  const hledany = nahoda.vyber(TVARY);
  const pocetHledanych = nahoda.cele(1, 5);
  const pocetOstatnich = nahoda.cele(2, 4);
  const ostatni = TVARY.filter((t) => t !== hledany);
  const tvary = nahoda.zamichej([
    ...Array.from({ length: pocetHledanych }, () => hledany),
    ...Array.from({ length: pocetOstatnich }, () => nahoda.vyber(ostatni)),
  ]);
  return ciselnaUloha({
    id: 'm8',
    dovednostId: 'les-tvary',
    zadaniKlic: `zadani.m8.pocitej.${hledany}`,
    parametry: { a: pocetHledanych, vysledek: pocetHledanych },
    vizual: { typ: 'tvary', tvary },
    napovedyKlice: ['napoveda.m8.pocitej.1', 'napoveda.m8.pocitej.2', 'napoveda.m8.pocitej.3'],
    vysvetleniKlic: 'vysvetleni.m8.pocitej',
    kontrola: { operace: 'tvar', a: pocetHledanych, b: pocetOstatnich, vysledek: pocetHledanych, tvar: hledany },
  }, nahoda, 3, 9, [tvary.length]);
}

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  return slot % 2 === 0 ? najdiUloha(nahoda) : pocitejUloha(nahoda);
}

export const miseTvaryVlese: MiseDefinice = {
  id: 'tvary-v-lese',
  svetId: 'samuv-les',
  poradi: 8,
  dovednostIds: ['les-tvary'],
  nazevKlic: 'mise.tvary-v-lese.nazev',
  pribehKlic: 'mise.tvary-v-lese.pribeh',
  cilKlic: 'mise.tvary-v-lese.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-tvary-v-lese',
  pocetVariaci: 120,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
