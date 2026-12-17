import type { Jazyk } from '../../jadro/typy.ts';
import { dosad } from '../../lokalizace/index.ts';
import { textyDilnaCs, type KlicTextuDilny } from './texty-cs.ts';
import { textyDilnaSk } from './texty-sk.ts';

const texty: Record<Jazyk, Record<KlicTextuDilny, string>> = {
  cs: textyDilnaCs,
  sk: textyDilnaSk,
};

export function textDilny(
  jazyk: Jazyk, klic: string, parametry: Record<string, number | string> = {},
): string {
  const sablona = texty[jazyk][klic as KlicTextuDilny];
  return sablona ? dosad(sablona, parametry) : klic;
}

export function maTextDilny(klic: string): boolean {
  return klic in textyDilnaCs && klic in textyDilnaSk;
}

export { textyDilnaCs, textyDilnaSk, type KlicTextuDilny };
