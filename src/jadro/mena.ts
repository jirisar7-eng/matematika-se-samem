import type { Jazyk, Mena } from './typy.ts';

export function formatujCastku(castka: number, mena: Mena, jazyk: Jazyk): string {
  return new Intl.NumberFormat(jazyk === 'sk' ? 'sk-SK' : 'cs-CZ', {
    style: 'currency', currency: mena,
  }).format(castka);
}
