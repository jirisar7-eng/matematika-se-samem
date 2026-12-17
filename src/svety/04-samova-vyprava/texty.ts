import type { Jazyk } from '../../jadro/typy.ts';
import { dosad } from '../../lokalizace/index.ts';
import { textyVypravaCs, type KlicTextuVypravy } from './texty-cs.ts';
import { textyVypravaSk } from './texty-sk.ts';

const texty: Record<Jazyk, Record<KlicTextuVypravy, string>> = {
  cs: textyVypravaCs,
  sk: textyVypravaSk,
};

export function textVypravy(
  jazyk: Jazyk, klic: string, parametry: Record<string, number | string> = {},
): string {
  const sablona = texty[jazyk][klic as KlicTextuVypravy];
  return sablona ? dosad(sablona, parametry) : klic;
}

export function maTextVypravy(klic: string): boolean {
  return klic in textyVypravaCs && klic in textyVypravaSk;
}

export { textyVypravaCs, textyVypravaSk, type KlicTextuVypravy };
