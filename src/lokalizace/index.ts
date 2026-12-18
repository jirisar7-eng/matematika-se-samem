import type { Jazyk } from '../jadro/typy.ts';
import { cs, type KlicTextu } from './cs.ts';
import { sk } from './sk.ts';

const texty: Record<Jazyk, Record<KlicTextu, string>> = { cs, sk };

export function t(jazyk: Jazyk, klic: KlicTextu): string {
  return texty[jazyk][klic] ?? cs[klic];
}

// Tvar slova podle poctu v cestine i slovenstine: 1 / 2-4 / 0 a 5+
// (tedy i 21, 22 a 25 maji treti tvar: 21 knih, 22 knih, 25 knih).
export function tvarPodlePoctu(
  pocet: number, tvar1: string, tvar234: string, tvar5: string,
): string {
  if (pocet === 1) return tvar1;
  if (pocet >= 2 && pocet <= 4) return tvar234;
  return tvar5;
}

// Dosadi parametry {a}, {b}, ... do sablony textu. Skloňovani podle
// poctu se pise primo v sablone: {a|kniha|knihy|knih} dosadi cislo
// i spravny tvar (1 kniha, 3 knihy, 7 knih). Shoda slovesa bez
// cisla: {a#je|jsou|je} dosadi jen tvar podle hodnoty parametru a.
export function dosad(sablona: string, parametry: Record<string, number | string>): string {
  return sablona.replace(
    /\{(\w+)([|#])([^}|]+)\|([^}|]+)\|([^}]+)\}|\{(\w+)\}/g,
    (cele, klicTvaru?: string, druh?: string, tvar1?: string, tvar234?: string,
      tvar5?: string, klic?: string) => {
      if (klic !== undefined) {
        return parametry[klic] === undefined ? cele : String(parametry[klic]);
      }
      const hodnota = parametry[klicTvaru as string];
      if (hodnota === undefined) return cele;
      const tvar = tvarPodlePoctu(Number(hodnota), tvar1 as string, tvar234 as string, tvar5 as string);
      return druh === '#' ? tvar : `${hodnota} ${tvar}`;
    },
  );
}

export function tSParametry(
  jazyk: Jazyk, klic: KlicTextu, parametry: Record<string, number | string>,
): string {
  return dosad(t(jazyk, klic), parametry);
}

export { cs, sk, type KlicTextu };
