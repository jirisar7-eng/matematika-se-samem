import type { Rocnik } from '../jadro/typy.ts';

export interface Svet {
  id: string;
  rocnik: Rocnik;
  nazevKlic: string;
  akcent: string;
}

// Pet svetu podle rocniku; ucivo do nich doplni obsahovy balicek po ucebnicich.
export const SVETY: Svet[] = [
  { id: 'samuv-les', rocnik: 1, nazevKlic: 'svetLes', akcent: '#3E9B4F' },
  { id: 'mestecko-obchod', rocnik: 2, nazevKlic: 'svetMestecko', akcent: '#E08A2E' },
  { id: 'samova-dilna', rocnik: 3, nazevKlic: 'svetDilna', akcent: '#7A5FBF' },
  { id: 'samova-vyprava', rocnik: 4, nazevKlic: 'svetVyprava', akcent: '#2E7FB8' },
  { id: 'kuchyne-laborator', rocnik: 5, nazevKlic: 'svetKuchyne', akcent: '#C6536B' },
];

export function svetPodleId(id: string): Svet | undefined {
  return SVETY.find((s) => s.id === id);
}
