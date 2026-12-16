import type { ZaznamDovednosti } from './typy.ts';

// Ramec adaptace: urcuje miru podpory (napoveda, ukazka), ne samotne ukoly.
// 3 = Sam ukazuje krok za krokem, 0 = dite pracuje samostatne.
export type UrovenPodpory = 0 | 1 | 2 | 3;

export function doporucenaPodpora(zaznam: ZaznamDovednosti | undefined): UrovenPodpory {
  if (!zaznam || zaznam.stav === 'nova') return 3;
  if (zaznam.stav === 'uci-se') return 2;
  if (zaznam.stav === 'zvlada') return 1;
  return 0;
}

// Opakovani se schovava do novych misi: dovednost je zrala na opakovani,
// kdyz od posledni aktivity uplynuly aspon 3 dny a neni jeste jista.
export function jeZralaNaOpakovani(zaznam: ZaznamDovednosti, ted: Date = new Date()): boolean {
  if (zaznam.stav === 'jista' || zaznam.stav === 'nova') return false;
  const rozdilDnu = (ted.getTime() - new Date(zaznam.aktualizovano).getTime()) / 86_400_000;
  return rozdilDnu >= 3;
}
