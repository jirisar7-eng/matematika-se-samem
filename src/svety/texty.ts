import type { Jazyk } from '../jadro/typy.ts';
import { dosad } from '../lokalizace/index.ts';
import { textyLesCs } from './01-samuv-les/texty-cs.ts';
import { textyLesSk } from './01-samuv-les/texty-sk.ts';
import { textyMesteckoCs } from './02-mestecko-a-obchod/texty-cs.ts';
import { textyMesteckoSk } from './02-mestecko-a-obchod/texty-sk.ts';
import { textyDilnaCs } from './03-samova-dilna/texty-cs.ts';
import { textyDilnaSk } from './03-samova-dilna/texty-sk.ts';
import { textyVypravaCs } from './04-samova-vyprava/texty-cs.ts';
import { textyVypravaSk } from './04-samova-vyprava/texty-sk.ts';
import { textyKuchyneCs } from './05-kuchyne-a-laborator/texty-cs.ts';
import { textyKuchyneSk } from './05-kuchyne-a-laborator/texty-sk.ts';
import { textyPlusMinusCs } from '../mise/plus-minus-texty-cs.ts';
import { textyPlusMinusSk } from '../mise/plus-minus-texty-sk.ts';
import { textyVanoceCs, textyVanoceSk } from './vanoce-texty.ts';

// Spolecny resolver obsahovych textu vsech svetu pro PrubehMise
// a seznam misi. Kazdy svet ma vlastni texty-cs/sk; klice misi
// jsou jedinecne napric svety, spolecne klice (moznost.*, tvar.*)
// maji v kazdem svete stejny vyznam.
const texty: Record<Jazyk, Record<string, string>> = {
  cs: { ...textyLesCs, ...textyMesteckoCs, ...textyDilnaCs, ...textyVypravaCs, ...textyKuchyneCs, ...textyPlusMinusCs, ...textyVanoceCs },
  sk: { ...textyLesSk, ...textyMesteckoSk, ...textyDilnaSk, ...textyVypravaSk, ...textyKuchyneSk, ...textyPlusMinusSk, ...textyVanoceSk },
};

export function textMise(
  jazyk: Jazyk, klic: string, parametry: Record<string, number | string> = {},
): string {
  const sablona = texty[jazyk][klic];
  return sablona ? dosad(sablona, parametry) : klic;
}

export function maTextMise(klic: string): boolean {
  return klic in texty.cs && klic in texty.sk;
}
