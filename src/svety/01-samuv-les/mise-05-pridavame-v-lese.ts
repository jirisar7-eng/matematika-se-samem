import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, PredmetDruh, Uloha } from '../../mise/typy.ts';
import { ciselnaUloha, generujSloty, ukazkaZeSlotu } from './pomocnici.ts';

// Mise 5: scitani do 10 na predmetech (nejdriv zkusenost,
// zapis a + b = c az ve vysvetleni po odpovedi).
const PREDMETY: PredmetDruh[] = ['jablko', 'houba', 'siska', 'zalud', 'kvet'];
const KONTEXTY = ['kosiky', 'hromadky', 'kapsy'] as const;

export function plusUloha(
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
    parametry: { a, b, vysledek: a + b },
    vizual: {
      typ: 'skupiny',
      skupiny: [
        { predmet, pocet: a },
        { predmet, pocet: b, jinaBarva: true },
      ],
    },
    kontrola: { operace: 'plus', a, b, vysledek: a + b },
  }, nahoda, pocetMoznosti, maxOboru, [Math.abs(a - b), a, b]);
}

function vytvor(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(1, 9);
  const b = nahoda.cele(1, 10 - a);
  return plusUloha(nahoda, {
    id: 'm5',
    dovednostId: 'les-scitani-do-10',
    zadaniKlic: `zadani.m5.${nahoda.vyber(KONTEXTY)}`,
    napovedyKlice: ['napoveda.m5.1', 'napoveda.m5.2', 'napoveda.m5.3'],
    vysvetleniKlic: 'vysvetleni.m5',
  }, a, b, nahoda.vyber(PREDMETY), 10);
}

export const misePridavameVlese: MiseDefinice = {
  id: 'pridavame-v-lese',
  svetId: 'samuv-les',
  poradi: 5,
  dovednostIds: ['les-scitani-do-10'],
  nazevKlic: 'mise.pridavame-v-lese.nazev',
  pribehKlic: 'mise.pridavame-v-lese.pribeh',
  cilKlic: 'mise.pridavame-v-lese.cil',
  pocetKroku: 6,
  odmenaId: 'nalepka-pridavame-v-lese',
  pocetVariaci: 675, // dvojice a+b<=10 (45) x 5 predmetu x 3 kontexty
  generuj: (seed) => generujSloty(seed, 6, (n) => vytvor(n)),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, (n) => vytvor(n)),
};
