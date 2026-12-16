import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, PredmetDruh, Uloha } from '../../mise/typy.ts';
import { generujSloty, ukazkaZeSlotu } from './pomocnici.ts';

// Mise 3: porovnavani do 10 (vic / min / stejne). Jeden slot
// je vzdy "stejne", ostatni maji ruzne pocty.
const PREDMETY: PredmetDruh[] = ['jablko', 'houba', 'list', 'zalud'];

export function porovnavaciUloha(
  nahoda: Nahoda,
  zaklad: Pick<Uloha, 'id' | 'dovednostId' | 'zadaniKlic' | 'napovedyKlice' | 'vysvetleniKlic'>,
  a: number,
  b: number,
  predmet: PredmetDruh,
): Uloha {
  const spravnaId = a > b ? 'vlevo' : b > a ? 'vpravo' : 'stejne';
  return {
    ...zaklad,
    parametry: { a, b, vysledek: Math.max(a, b) },
    vizual: {
      typ: 'skupiny',
      skupiny: [
        { predmet, pocet: a },
        { predmet, pocet: b, jinaBarva: true },
      ],
    },
    moznosti: [
      { id: 'vlevo', textKlic: 'moznost.vlevo' },
      { id: 'vpravo', textKlic: 'moznost.vpravo' },
      { id: 'stejne', textKlic: 'moznost.stejne' },
    ],
    spravnaId,
    kontrola: { operace: 'porovnani', a, b, vysledek: Math.max(a, b) },
  };
}

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  const a = nahoda.cele(1, 10);
  let b = nahoda.cele(1, 10);
  if (slot === 2) b = a;
  else if (b === a) b = a === 10 ? 9 : a + 1;
  const predmet = nahoda.vyber(PREDMETY);
  return porovnavaciUloha(nahoda, {
    id: 'm3',
    dovednostId: 'les-porovnavani-do-10',
    zadaniKlic: `zadani.m3.${predmet}`,
    napovedyKlice: ['napoveda.m3.1', 'napoveda.m3.2', 'napoveda.m3.3'],
    vysvetleniKlic: 'vysvetleni.m3',
  }, a, b, predmet);
}

export const miseKteraHromadkaVetsi: MiseDefinice = {
  id: 'ktera-hromadka-vetsi',
  svetId: 'samuv-les',
  poradi: 3,
  dovednostIds: ['les-porovnavani-do-10'],
  nazevKlic: 'mise.ktera-hromadka-vetsi.nazev',
  pribehKlic: 'mise.ktera-hromadka-vetsi.pribeh',
  cilKlic: 'mise.ktera-hromadka-vetsi.cil',
  pocetKroku: 5,
  odmenaId: 'nalepka-ktera-hromadka-vetsi',
  pocetVariaci: 400, // 10 x 10 dvojic x 4 predmety
  generuj: (seed) => generujSloty(seed, 5, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
