import type { Jazyk } from '../../jadro/typy.ts';
import { dosad } from '../../lokalizace/index.ts';
import { textyLesCs, type KlicTextuLesa } from './texty-cs.ts';
import { textyLesSk } from './texty-sk.ts';

const texty: Record<Jazyk, Record<KlicTextuLesa, string>> = {
  cs: textyLesCs,
  sk: textyLesSk,
};

// Text mise podle klice; neznamy klic vrati klic samotny, aby
// chybejici lokalizace byla videt v testech i v UI, ne ticho.
export function textLesa(
  jazyk: Jazyk, klic: string, parametry: Record<string, number | string> = {},
): string {
  const sablona = texty[jazyk][klic as KlicTextuLesa];
  return sablona ? dosad(sablona, parametry) : klic;
}

export function maTextLesa(klic: string): boolean {
  return klic in textyLesCs && klic in textyLesSk;
}

export { textyLesCs, textyLesSk, type KlicTextuLesa };
