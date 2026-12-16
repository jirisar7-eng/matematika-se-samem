import { ciselnaUloha } from '../01-samuv-les/pomocnici.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type {
  KontrolaUlohy, Moznost, PredmetDruh, Uloha, Vizual,
} from '../../mise/typy.ts';

// Spolecni pomocnici generatoru mestecka. Stejne vzory jako Samuv les:
// overene sablony, deterministicky seed, distraktorova pravidla,
// napoveda ve 3 krocich. Kazda mise ma vlastni soubor.
export { generujSloty, ukazkaZeSlotu, podpisUlohy } from '../01-samuv-les/pomocnici.ts';

export type Zaklad = Pick<
  Uloha, 'id' | 'dovednostId' | 'zadaniKlic' | 'napovedyKlice' | 'vysvetleniKlic'
>;

export function napovedy(prefix: string): Uloha['napovedyKlice'] {
  return [`napoveda.${prefix}.1`, `napoveda.${prefix}.2`, `napoveda.${prefix}.3`];
}

// Uloha s ciselneymi moznostmi (4 odpovedi, distraktory v oboru).
export function cislo(
  nahoda: Nahoda,
  zaklad: Zaklad,
  parametry: Record<string, number>,
  vizual: Vizual,
  kontrola: KontrolaUlohy,
  maxOboru: number,
  kandidatiNavic: number[] = [],
): Uloha {
  return ciselnaUloha(
    { ...zaklad, parametry, vizual, kontrola },
    nahoda, 4, maxOboru, kandidatiNavic,
  );
}

// Uloha s textovymi / obrazkovymi moznostmi (poradi zamichane seedem).
export function vyber(
  nahoda: Nahoda,
  zaklad: Zaklad,
  parametry: Record<string, number>,
  vizual: Vizual,
  kontrola: KontrolaUlohy,
  moznosti: Moznost[],
  spravnaId: string,
): Uloha {
  return {
    ...zaklad, parametry, vizual, kontrola,
    moznosti: nahoda.zamichej(moznosti), spravnaId,
  };
}

export function skupinyVizual(
  predmet: PredmetDruh, pocty: number[],
): Vizual {
  return {
    typ: 'skupiny',
    skupiny: pocty.map((pocet, i) => ({
      predmet, pocet, jinaBarva: i % 2 === 1,
    })),
  };
}

// Plus s prechodem / bez: vizual dvou skupin predmetu.
export function plusPredmety(
  nahoda: Nahoda, zaklad: Zaklad, a: number, b: number,
  predmet: PredmetDruh, maxOboru: number,
): Uloha {
  return cislo(nahoda, zaklad, { a, b, vysledek: a + b },
    skupinyVizual(predmet, [a, b]),
    { operace: 'plus', a, b, vysledek: a + b }, maxOboru,
    [Math.abs(a - b), a, b]);
}

// Minus: ubrane kusy preskrtnute, ale viditelne.
export function minusPredmety(
  nahoda: Nahoda, zaklad: Zaklad, a: number, b: number,
  predmet: PredmetDruh, maxOboru: number,
): Uloha {
  return cislo(nahoda, zaklad, { a, b, vysledek: a - b },
    { typ: 'skupiny', skupiny: [{ predmet, pocet: a, preskrtnuto: b }] },
    { operace: 'minus', a, b, vysledek: a - b }, maxOboru,
    [a + b, a, b]);
}

export const PREDMETY_MESTECKA: PredmetDruh[] = [
  'rohlik', 'jablko', 'balonek', 'kniha', 'auticko', 'kvet',
];
