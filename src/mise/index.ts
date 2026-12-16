import { registrujSamuvLes } from '../svety/01-samuv-les/index.ts';

// Registrace vsech obsahovych balicku. Zatim prototyp 1. tridy
// (Samuv les); dalsi svety se pridaji stejnym zpusobem.
registrujSamuvLes();

export * from './typy.ts';
export { Nahoda, type Seed } from './nahoda.ts';
export { doporucenaMise, podporaProMisi } from './vyber.ts';
