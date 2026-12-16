import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, PredmetDruh, Uloha } from '../../mise/typy.ts';
import { ciselnaUloha, generujSloty, ukazkaZeSlotu } from './pomocnici.ts';

// Mise 2: pocitani do 10 a nula (nula az po petce, tady po misi 1).
// Prvni slot je vzdy prazdny kosik, ostatni pocty 3-10.
const PREDMETY: PredmetDruh[] = ['jablko', 'houba', 'siska', 'zalud'];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  const pocet = slot === 0 ? 0 : nahoda.cele(3, 10);
  const predmet = nahoda.vyber(PREDMETY);
  return ciselnaUloha({
    id: 'm2',
    dovednostId: 'les-pocitani-do-10-a-nula',
    zadaniKlic: pocet === 0 ? 'zadani.m2.prazdny' : `zadani.m2.${predmet}`,
    parametry: { a: pocet, vysledek: pocet },
    vizual: { typ: 'skupiny', skupiny: [{ predmet: pocet === 0 ? 'jablko' : predmet, pocet }] },
    napovedyKlice: ['napoveda.m2.1', 'napoveda.m2.2', 'napoveda.m2.3'],
    vysvetleniKlic: 'vysvetleni.m2',
    kontrola: { operace: 'pocet', a: pocet, b: 0, vysledek: pocet },
  }, nahoda, 3, 10);
}

export const miseKosikDoDeseti: MiseDefinice = {
  id: 'kosik-do-deseti',
  svetId: 'samuv-les',
  poradi: 2,
  dovednostIds: ['les-pocitani-do-10-a-nula'],
  nazevKlic: 'mise.kosik-do-deseti.nazev',
  pribehKlic: 'mise.kosik-do-deseti.pribeh',
  cilKlic: 'mise.kosik-do-deseti.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-kosik-do-deseti',
  pocetVariaci: 33, // nula + pocty 3-10 x 4 predmety
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, (n) => vytvor(n, 1)),
};
