import {
  registrujDovednost, registrujMisi, type MiseDefinice,
} from '../../mise/typy.ts';
import { DOVEDNOSTI_LESA } from './dovednosti.ts';
import { miseJablkaDoPet } from './mise-01-jablka-do-pet.ts';
import { miseKosikDoDeseti } from './mise-02-kosik-do-deseti.ts';
import { miseKteraHromadkaVetsi } from './mise-03-ktera-hromadka-vetsi.ts';
import { miseRozdelimeJablka } from './mise-04-rozdelime-jablka.ts';
import { misePridavameVlese } from './mise-05-pridavame-v-lese.ts';
import { miseUbirameVlese } from './mise-06-ubirame-v-lese.ts';
import { miseCestaKDvaceti } from './mise-07-cesta-k-dvaceti.ts';
import { miseTvaryVlese } from './mise-08-tvary-v-lese.ts';
import { miseSamuvPribeh } from './mise-09-samuv-pribeh.ts';

// Prototyp 1. tridy: 9 misi Samova lesa v poradi uciva
// (do 5 -> do 10 a nula -> porovnavani -> rozklad -> scitani ->
// odcitani -> do 20 bez prechodu -> tvary -> pribehove ulohy).
export const MISE_LESA: MiseDefinice[] = [
  miseJablkaDoPet,
  miseKosikDoDeseti,
  miseKteraHromadkaVetsi,
  miseRozdelimeJablka,
  misePridavameVlese,
  miseUbirameVlese,
  miseCestaKDvaceti,
  miseTvaryVlese,
  miseSamuvPribeh,
];

export function registrujSamuvLes(): void {
  for (const dovednost of DOVEDNOSTI_LESA) registrujDovednost(dovednost);
  for (const mise of MISE_LESA) registrujMisi(mise);
}

export { DOVEDNOSTI_LESA };
