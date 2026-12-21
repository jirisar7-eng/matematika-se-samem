import { registrujSamuvLes } from '../svety/01-samuv-les/index.ts';
import { registrujMestecko } from '../svety/02-mestecko-a-obchod/index.ts';
import { registrujDilnu } from '../svety/03-samova-dilna/index.ts';
import { registrujVypravu } from '../svety/04-samova-vyprava/index.ts';
import { registrujKuchyni } from '../svety/05-kuchyne-a-laborator/index.ts';
import { registrujVanoce } from '../svety/vanoce.ts';

// Registrace vsech obsahovych balicku: Samuv les (1. trida),
// Samovo mestecko a obchod (2. trida), Samova dilna (3. trida)
// Samova vyprava (4. trida) a Samova kuchyne a laborator (5. trida).
registrujSamuvLes();
registrujMestecko();
registrujDilnu();
registrujVypravu();
registrujKuchyni();
registrujVanoce();

export * from './typy.ts';
export { Nahoda, type Seed } from './nahoda.ts';
export { doporucenaMise, miseKOpakovani, podporaProMisi } from './vyber.ts';
