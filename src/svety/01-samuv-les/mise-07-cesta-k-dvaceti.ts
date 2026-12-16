import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { ciselnaUloha, generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { minusUloha, } from './mise-06-ubirame-v-lese.ts';
import { plusUloha } from './mise-05-pridavame-v-lese.ts';

// Mise 7: cisla do 20 bez prechodu pres desitku.
// Sloty: 10+n, plus, minus, plus, minus, vetsi cislo. 4 moznosti.
const NAPOVEDA: Uloha['napovedyKlice'] = [
  'napoveda.m7.1', 'napoveda.m7.2', 'napoveda.m7.3',
];
const ZAKLAD = {
  id: 'm7',
  dovednostId: 'les-cisla-do-20',
  napovedyKlice: NAPOVEDA,
};

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  if (slot === 0) {
    const b = nahoda.cele(1, 9);
    return ciselnaUloha({
      ...ZAKLAD,
      zadaniKlic: 'zadani.m7.pocet',
      parametry: { a: 10, b, vysledek: 10 + b },
      vizual: {
        typ: 'skupiny',
        skupiny: [
          { predmet: 'zalud', pocet: 10 },
          { predmet: 'zalud', pocet: b, jinaBarva: true },
        ],
      },
      vysvetleniKlic: 'vysvetleni.m7.pocet',
      kontrola: { operace: 'pocet', a: 10, b, vysledek: 10 + b },
    }, nahoda, 4, 20, [b, 10]);
  }
  if (slot === 1 || slot === 3) {
    const jednotky = nahoda.cele(1, 7);
    const a = 10 + jednotky;
    const b = nahoda.cele(1, 9 - jednotky);
    return plusUloha(nahoda, {
      ...ZAKLAD, zadaniKlic: 'zadani.m7.plus', vysvetleniKlic: 'vysvetleni.m7.plus',
    }, a, b, 'zalud', 20, 4);
  }
  if (slot === 2 || slot === 4) {
    const jednotky = nahoda.cele(2, 9);
    const a = 10 + jednotky;
    const b = nahoda.cele(1, jednotky);
    return minusUloha(nahoda, {
      ...ZAKLAD, zadaniKlic: 'zadani.m7.minus', vysvetleniKlic: 'vysvetleni.m7.minus',
    }, a, b, 'zalud', 20, 4);
  }
  const a = nahoda.cele(11, 20);
  let b = nahoda.cele(11, 20);
  if (b === a) b = a === 20 ? 19 : a + 1;
  const vysledek = Math.max(a, b);
  return ciselnaUloha({
    ...ZAKLAD,
    zadaniKlic: 'zadani.m7.vetsi',
    parametry: { a, b, vysledek },
    vizual: { typ: 'osa', min: 10, max: 20, krok: 1, oznacene: [a, b] },
    vysvetleniKlic: 'vysvetleni.m7.vetsi',
    kontrola: { operace: 'porovnani', a, b, vysledek },
  }, nahoda, 4, 20, [Math.min(a, b)]);
}

export const miseCestaKDvaceti: MiseDefinice = {
  id: 'cesta-k-dvaceti',
  svetId: 'samuv-les',
  poradi: 7,
  dovednostIds: ['les-cisla-do-20'],
  nazevKlic: 'mise.cesta-k-dvaceti.nazev',
  pribehKlic: 'mise.cesta-k-dvaceti.pribeh',
  cilKlic: 'mise.cesta-k-dvaceti.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-cesta-k-dvaceti',
  pocetVariaci: 178,
  generuj: (seed) => generujSloty(seed, 6, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
