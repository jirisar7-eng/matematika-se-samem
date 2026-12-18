import {
  registrujDovednost, registrujMisi, type MiseDefinice,
} from '../../mise/typy.ts';
import { prirazDovednosti, svetIdProPoradi } from '../svety.ts';
import { DOVEDNOSTI_LESA } from './dovednosti.ts';
import { MISE_LESA_DOPLNENI } from './mise-doplneni.ts';
import { miseJablkaDoPet } from './mise-01-jablka-do-pet.ts';
import { miseKosikDoDeseti } from './mise-02-kosik-do-deseti.ts';
import { miseKteraHromadkaVetsi } from './mise-03-ktera-hromadka-vetsi.ts';
import { miseRozdelimeJablka } from './mise-04-rozdelime-jablka.ts';
import { misePridavameVlese } from './mise-05-pridavame-v-lese.ts';
import { miseUbirameVlese } from './mise-06-ubirame-v-lese.ts';
import { miseCestaKDvaceti } from './mise-07-cesta-k-dvaceti.ts';
import { miseTvaryVlese } from './mise-08-tvary-v-lese.ts';
import { miseSamuvPribeh } from './mise-09-samuv-pribeh.ts';
import { misePlusMinus } from '../../mise/plus-minus.ts';

// Prototyp 1. tridy: 9 misi Samova lesa v poradi uciva
// (do 5 -> do 10 a nula -> porovnavani -> rozklad -> scitani ->
// odcitani -> do 20 bez prechodu -> tvary -> pribehove ulohy).
// Poradi podle uciva celeho skolniho roku (audit pokryti 17. 12. 2026);
// doplnene mise jsou zarazene tematicky, poradi se prepocita zde,
// id a odmeny zustavaji stabilni.
export const MISE_LESA: MiseDefinice[] = [

  miseJablkaDoPet,
  miseKosikDoDeseti,
  MISE_LESA_DOPLNENI[0],
  MISE_LESA_DOPLNENI[1],
  miseKteraHromadkaVetsi,
  MISE_LESA_DOPLNENI[2],
  miseRozdelimeJablka,
  MISE_LESA_DOPLNENI[3],
  misePridavameVlese,
  miseUbirameVlese,
  MISE_LESA_DOPLNENI[4],
  miseCestaKDvaceti,
  MISE_LESA_DOPLNENI[5],
  MISE_LESA_DOPLNENI[6],
  miseTvaryVlese,
  MISE_LESA_DOPLNENI[7],
  MISE_LESA_DOPLNENI[8],
  miseSamuvPribeh,
  misePlusMinus(1, ['les-scitani-do-10', 'les-odcitani-do-10']),
].map((mise, i) => ({ ...mise, poradi: 0 + i + 1, svetId: svetIdProPoradi(1, i + 1) }));

export function registrujSamuvLes(): void {
  for (const dovednost of prirazDovednosti(DOVEDNOSTI_LESA, MISE_LESA)) registrujDovednost(dovednost);
  for (const mise of MISE_LESA) registrujMisi(mise);
}

export { DOVEDNOSTI_LESA };
