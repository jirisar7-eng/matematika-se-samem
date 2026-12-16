import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, PredmetDruh, Uloha } from '../../mise/typy.ts';
import { ciselnaUloha, generujSloty, ukazkaZeSlotu } from './pomocnici.ts';

// Mise 4: rozklad cisla do 10 na dve casti (n = a + ?).
// Vizual: prvni cast v kosiku, druha na trave (jina barva).
const PREDMETY: PredmetDruh[] = ['jablko', 'houba', 'zalud'];

function vytvor(nahoda: Nahoda): Uloha {
  const n = nahoda.cele(3, 10);
  const a = nahoda.cele(1, n - 1);
  const b = n - a;
  const predmet = nahoda.vyber(PREDMETY);
  return ciselnaUloha({
    id: 'm4',
    dovednostId: 'les-rozklad-do-10',
    zadaniKlic: `zadani.m4.${predmet}`,
    parametry: { n, a, b, vysledek: b },
    vizual: {
      typ: 'skupiny',
      skupiny: [
        { predmet, pocet: a },
        { predmet, pocet: b, jinaBarva: true },
      ],
    },
    napovedyKlice: ['napoveda.m4.1', 'napoveda.m4.2', 'napoveda.m4.3'],
    vysvetleniKlic: 'vysvetleni.m4',
    kontrola: { operace: 'rozklad', a, b, vysledek: b },
  }, nahoda, 3, 10, [n, a]);
}

export const miseRozdelimeJablka: MiseDefinice = {
  id: 'rozdelime-jablka',
  svetId: 'samuv-les',
  poradi: 4,
  dovednostIds: ['les-rozklad-do-10'],
  nazevKlic: 'mise.rozdelime-jablka.nazev',
  pribehKlic: 'mise.rozdelime-jablka.pribeh',
  cilKlic: 'mise.rozdelime-jablka.cil',
  pocetKroku: 5,
  odmenaId: 'nalepka-rozdelime-jablka',
  pocetVariaci: 132, // rozklady 3-10 (44) x 3 predmety
  generuj: (seed) => generujSloty(seed, 5, (n) => vytvor(n)),
  generujUkazku: (seed) => ukazkaZeSlotu(seed, (n) => vytvor(n)),
};
