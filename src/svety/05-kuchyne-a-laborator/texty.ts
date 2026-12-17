import type { Jazyk } from '../../jadro/typy.ts';
import { dosad } from '../../lokalizace/index.ts';
import { textyKuchyneCs, type KlicTextuKuchyne } from './texty-cs.ts';
import { textyKuchyneSk } from './texty-sk.ts';

const texty: Record<Jazyk, Record<KlicTextuKuchyne, string>> = {
  cs: textyKuchyneCs,
  sk: textyKuchyneSk,
};

export function textKuchyne(
  jazyk: Jazyk, klic: string, parametry: Record<string, number | string> = {},
): string {
  const sablona = texty[jazyk][klic as KlicTextuKuchyne];
  return sablona ? dosad(sablona, parametry) : klic;
}

export function maTextKuchyne(klic: string): boolean {
  return klic in textyKuchyneCs && klic in textyKuchyneSk;
}

export { textyKuchyneCs, textyKuchyneSk, type KlicTextuKuchyne };
