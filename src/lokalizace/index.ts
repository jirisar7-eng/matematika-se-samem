import type { Jazyk } from '../jadro/typy.ts';
import { cs, type KlicTextu } from './cs.ts';
import { sk } from './sk.ts';

const texty: Record<Jazyk, Record<KlicTextu, string>> = { cs, sk };

export function t(jazyk: Jazyk, klic: KlicTextu): string {
  return texty[jazyk][klic] ?? cs[klic];
}

// Dosadi parametry {a}, {b}, ... do sablony textu.
export function dosad(sablona: string, parametry: Record<string, number | string>): string {
  return sablona.replace(/\{(\w+)\}/g, (cele, klic: string) =>
    parametry[klic] === undefined ? cele : String(parametry[klic]));
}

export function tSParametry(
  jazyk: Jazyk, klic: KlicTextu, parametry: Record<string, number | string>,
): string {
  return dosad(t(jazyk, klic), parametry);
}

export { cs, sk, type KlicTextu };
