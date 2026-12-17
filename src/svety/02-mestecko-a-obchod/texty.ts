import type { Jazyk } from '../../jadro/typy.ts';
import { dosad } from '../../lokalizace/index.ts';
import { textyMesteckoCs, type KlicTextuMestecka } from './texty-cs.ts';
import { textyMesteckoSk } from './texty-sk.ts';

const texty: Record<Jazyk, Record<KlicTextuMestecka, string>> = {
  cs: textyMesteckoCs,
  sk: textyMesteckoSk,
};

export function textMestecka(
  jazyk: Jazyk, klic: string, parametry: Record<string, number | string> = {},
): string {
  const sablona = texty[jazyk][klic as KlicTextuMestecka];
  return sablona ? dosad(sablona, parametry) : klic;
}

export function maTextMestecka(klic: string): boolean {
  return klic in textyMesteckoCs && klic in textyMesteckoSk;
}

export { textyMesteckoCs, textyMesteckoSk, type KlicTextuMestecka };
