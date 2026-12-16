import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha } from '../../mise/typy.ts';
import { ciselnaUloha, generujSloty, ukazkaZeSlotu } from './pomocnici.ts';
import { porovnavaciUloha } from './mise-03-ktera-hromadka-vetsi.ts';
import { plusUloha } from './mise-05-pridavame-v-lese.ts';
import { minusUloha } from './mise-06-ubirame-v-lese.ts';

// Mise 9: slovni ulohy jako pribehy. Dovednosti z predchozich
// misi se sem vraceji v jinem pribehu (opakovani bez drilu).
const NAPOVEDA: Uloha['napovedyKlice'] = [
  'napoveda.m9.1', 'napoveda.m9.2', 'napoveda.m9.3',
];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  if (slot === 0) {
    const a = nahoda.cele(2, 7);
    const b = nahoda.cele(2, 10 - a);
    const jablka = nahoda.dalsi() < 0.5;
    return plusUloha(nahoda, {
      id: 'm9', dovednostId: 'les-scitani-do-10',
      zadaniKlic: jablka ? 'zadani.m9.plus1' : 'zadani.m9.plus2',
      napovedyKlice: NAPOVEDA, vysvetleniKlic: 'vysvetleni.m9.plus',
    }, a, b, jablka ? 'jablko' : 'zalud', 10);
  }
  if (slot === 1) {
    const a = nahoda.cele(4, 10);
    const b = nahoda.cele(2, a - 1);
    const sisky = nahoda.dalsi() < 0.5;
    return minusUloha(nahoda, {
      id: 'm9', dovednostId: 'les-odcitani-do-10',
      zadaniKlic: sisky ? 'zadani.m9.minus1' : 'zadani.m9.minus2',
      napovedyKlice: NAPOVEDA, vysvetleniKlic: 'vysvetleni.m9.minus',
    }, a, b, sisky ? 'siska' : 'jablko', 10);
  }
  if (slot === 2) {
    const a = nahoda.cele(2, 10);
    let b = nahoda.cele(2, 10);
    if (b === a) b = a === 10 ? 9 : a + 1;
    return porovnavaciUloha(nahoda, {
      id: 'm9', dovednostId: 'les-porovnavani-do-10',
      zadaniKlic: 'zadani.m9.porovnani',
      napovedyKlice: ['napoveda.m3.1', 'napoveda.m3.2', 'napoveda.m3.3'],
      vysvetleniKlic: 'vysvetleni.m9.porovnani',
    }, a, b, 'zalud');
  }
  if (slot === 3) {
    const n = nahoda.cele(4, 10);
    const a = nahoda.cele(1, n - 1);
    const b = n - a;
    return ciselnaUloha({
      id: 'm9', dovednostId: 'les-rozklad-do-10',
      zadaniKlic: 'zadani.m9.rozklad',
      parametry: { n, a, b, vysledek: b },
      vizual: {
        typ: 'skupiny',
        skupiny: [
          { predmet: 'houba', pocet: a },
          { predmet: 'houba', pocet: b, jinaBarva: true },
        ],
      },
      napovedyKlice: NAPOVEDA,
      vysvetleniKlic: 'vysvetleni.m9.rozklad',
      kontrola: { operace: 'rozklad', a, b, vysledek: b },
    }, nahoda, 3, 10, [n, a]);
  }
  const jednotky = nahoda.cele(1, 6);
  const a = 10 + jednotky;
  const b = nahoda.cele(2, 9 - jednotky);
  return plusUloha(nahoda, {
    id: 'm9', dovednostId: 'les-cisla-do-20',
    zadaniKlic: 'zadani.m9.do20',
    napovedyKlice: NAPOVEDA, vysvetleniKlic: 'vysvetleni.m9.plus',
  }, a, b, 'list', 20, 4);
}

export const miseSamuvPribeh: MiseDefinice = {
  id: 'samuv-pribeh',
  svetId: 'samuv-les',
  poradi: 9,
  dovednostIds: [
    'les-scitani-do-10', 'les-odcitani-do-10', 'les-porovnavani-do-10',
    'les-rozklad-do-10', 'les-cisla-do-20',
  ],
  nazevKlic: 'mise.samuv-pribeh.nazev',
  pribehKlic: 'mise.samuv-pribeh.pribeh',
  cilKlic: 'mise.samuv-pribeh.cil',
  pocetKroku: 5,
  odmenaId: 'nalepka-samuv-pribeh',
  pocetVariaci: 300,
  generuj: (seed) => generujSloty(seed, 5, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
