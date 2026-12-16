import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, PredmetDruh, Uloha } from '../../mise/typy.ts';
import { ciselnaUloha, generujSloty, ukazkaZeSlotu } from './pomocnici.ts';

// Mise 6: odcitani do 10 na predmetech; ubrane kusy jsou
// preskrtnute, ale stale viditelne. Jeden slot ma vysledek 0.
const PREDMETY: PredmetDruh[] = ['jablko', 'houba', 'siska', 'zalud'];
const KONTEXTY = ['kosik', 'hromadka', 'strom'] as const;

export function minusUloha(
  nahoda: Nahoda,
  zaklad: Pick<Uloha, 'id' | 'dovednostId' | 'zadaniKlic' | 'napovedyKlice' | 'vysvetleniKlic'>,
  a: number,
  b: number,
  predmet: PredmetDruh,
  maxOboru: number,
  pocetMoznosti: 3 | 4 = 3,
): Uloha {
  return ciselnaUloha({
    ...zaklad,
    parametry: { a, b, vysledek: a - b },
    vizual: {
      typ: 'skupiny',
      skupiny: [{ predmet, pocet: a, preskrtnuto: b }],
    },
    kontrola: { operace: 'minus', a, b, vysledek: a - b },
  }, nahoda, pocetMoznosti, maxOboru, [a + b, a, b]);
}

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  const a = nahoda.cele(2, 10);
  const b = slot === 4 ? a : nahoda.cele(1, a - 1);
  return minusUloha(nahoda, {
    id: 'm6',
    dovednostId: 'les-odcitani-do-10',
    zadaniKlic: `zadani.m6.${nahoda.vyber(KONTEXTY)}`,
    napovedyKlice: ['napoveda.m6.1', 'napoveda.m6.2', 'napoveda.m6.3'],
    vysvetleniKlic: 'vysvetleni.m6',
  }, a, b, nahoda.vyber(PREDMETY), 10);
}

export const miseUbirameVlese: MiseDefinice = {
  id: 'ubirame-v-lese',
  svetId: 'samuv-les',
  poradi: 6,
  dovednostIds: ['les-odcitani-do-10'],
  nazevKlic: 'mise.ubirame-v-lese.nazev',
  pribehKlic: 'mise.ubirame-v-lese.pribeh',
  cilKlic: 'mise.ubirame-v-lese.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-ubirame-v-lese',
  pocetVariaci: 528, // dvojice a-b (44) x 4 predmety x 3 kontexty
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, (n) => vytvor(n, 0)),
};
