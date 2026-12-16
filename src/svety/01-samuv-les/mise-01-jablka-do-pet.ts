import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, PredmetDruh, Uloha } from '../../mise/typy.ts';
import { ciselnaUloha, generujSloty, ukazkaZeSlotu } from './pomocnici.ts';

// Mise 1: pocitani do 5. Kazde cislo 1-5 jednou, predmet se meni.
const PREDMETY: PredmetDruh[] = ['jablko', 'houba', 'list', 'siska', 'zalud', 'kvet'];

function vytvor(nahoda: Nahoda, slot: number): Uloha {
  const pocet = slot + 1;
  const predmet = nahoda.vyber(PREDMETY);
  return ciselnaUloha({
    id: 'm1',
    dovednostId: 'les-pocitani-do-5',
    zadaniKlic: `zadani.m1.${predmet}`,
    parametry: { a: pocet, vysledek: pocet },
    vizual: { typ: 'skupiny', skupiny: [{ predmet, pocet }] },
    napovedyKlice: ['napoveda.m1.1', 'napoveda.m1.2', 'napoveda.m1.3'],
    vysvetleniKlic: 'vysvetleni.m1',
    kontrola: { operace: 'pocet', a: pocet, b: 0, vysledek: pocet },
  }, nahoda, 3, 5);
}

export const miseJablkaDoPet: MiseDefinice = {
  id: 'jablka-do-pet',
  svetId: 'samuv-les',
  poradi: 1,
  dovednostIds: ['les-pocitani-do-5'],
  nazevKlic: 'mise.jablka-do-pet.nazev',
  pribehKlic: 'mise.jablka-do-pet.pribeh',
  cilKlic: 'mise.jablka-do-pet.cil',
  pocetKroku: 5,
  odmenaId: 'nalepka-jablka-do-pet',
  pocetVariaci: 30, // 5 poctu x 6 predmetu
  generuj: (seed) => generujSloty(seed, 5, vytvor),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
};
