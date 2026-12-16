import { registrujSamuvLes } from '../svety/01-samuv-les/index.ts';
import { registrujMestecko } from '../svety/02-mestecko-a-obchod/index.ts';

// Registrace vsech obsahovych balicku: Samuv les (1. trida)
// a Samovo mestecko a obchod (2. trida); dalsi svety stejnym zpusobem.
registrujSamuvLes();
registrujMestecko();

export * from './typy.ts';
export { Nahoda, type Seed } from './nahoda.ts';
export { doporucenaMise, miseKOpakovani, podporaProMisi } from './vyber.ts';
