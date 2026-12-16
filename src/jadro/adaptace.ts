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

// Opakovani resi opakovani.ts (intervaly podle stavu); tady zustava
// re-export pro stavajici volajici.
export { jeZralaNaOpakovani } from './opakovani.ts';
