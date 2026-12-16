import type { Jazyk } from '../jadro/typy.ts';
import { cs, type KlicTextu } from './cs.ts';
import { sk } from './sk.ts';

const texty: Record<Jazyk, Record<KlicTextu, string>> = { cs, sk };

export function t(jazyk: Jazyk, klic: KlicTextu): string {
  return texty[jazyk][klic] ?? cs[klic];
}

export { cs, sk, type KlicTextu };
