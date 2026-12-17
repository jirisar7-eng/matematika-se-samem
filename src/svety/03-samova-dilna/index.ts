import {
  registrujDovednost, registrujMisi, type MiseDefinice,
} from '../../mise/typy.ts';
import { DOVEDNOSTI_DILNY } from './dovednosti.ts';
import { miseNavratDoMestecka } from './mise-01-navrat-do-mestecka.ts';
import { misePocitaniDoSta } from './mise-02-pocitani-do-sta.ts';
import { misePenizeVDilne } from './mise-03-penize-v-dilne.ts';
import { misePisemneScitani } from './mise-04-pisemne-scitani.ts';
import { misePisemneOdcitani } from './mise-05-pisemne-odcitani.ts';
import { misePrvniPolice } from './mise-06-prvni-police.ts';
import { miseNasobilkaDvojkyTrojky } from './mise-07-nasobilka-dvojky-trojky.ts';
import { miseNulaJednaDesitka } from './mise-08-nula-jedna-desitka.ts';
import { miseCtyrkyAPetky } from './mise-09-ctyrky-a-petky.ts';
import { miseSestkyASedmicky } from './mise-10-sestky-a-sedmicky.ts';
import { miseOsmickyADevitky } from './mise-11-osmicky-a-devitky.ts';
import { miseCelaNasobilka } from './mise-12-cela-nasobilka.ts';
import { miseZavorkyAPoradi } from './mise-13-zavorky-a-poradi.ts';
import { miseHodinyAKalendar } from './mise-14-hodiny-a-kalendar.ts';
import { miseZkouskaSpravnosti } from './mise-15-zkouska-spravnosti.ts';
import { miseCislaDoTisice } from './mise-16-cisla-do-tisice.ts';
import { misePorovnavaniARady } from './mise-17-porovnavani-a-rady.ts';
import { miseZaokrouhlovaniVDilne } from './mise-18-zaokrouhlovani-v-dilne.ts';
import { misePocitaniDoTisice } from './mise-19-pocitani-do-tisice.ts';
import { misePisemneDoTisice } from './mise-20-pisemne-do-tisice.ts';
import { miseDruhaPolice } from './mise-21-druha-police.ts';
import { miseNasobeniRozkladem } from './mise-22-nasobeni-rozkladem.ts';
import { miseDeleniRozkladem } from './mise-23-deleni-rozkladem.ts';
import { miseDeleniSeZbytkem } from './mise-24-deleni-se-zbytkem.ts';
import { miseJednotkyDelky } from './mise-25-jednotky-delky.ts';
import { miseVazeniAPrelevani } from './mise-26-vazeni-a-prelevani.ts';
import { miseZlomkyVDilne } from './mise-27-zlomky-v-dilne.ts';
import { miseObvodAPlocha } from './mise-28-obvod-a-plocha.ts';
import { miseTelesaASit } from './mise-29-telesa-a-sit.ts';
import { miseVelkaZakazka } from './mise-30-velka-zakazka.ts';

// Svet 3. tridy: 30 misi Samovy dilny. Razeni podle nahradniho zdroje
// Matyskova matematika 7. dil (opakovani do 100 -> penize a pisemne
// operace -> nasobilka po dvojicich 2,3 / 0,1,10 / 4,5 / 6,7 / 8,9 ->
// zavorky -> hodiny a cas -> zkousky spravnosti) a 8. dil (obor do
// 1 000 -> zaokrouhlovani -> nasobeni/deleni mimo nasobilku a 10/100 ->
// deleni se zbytkem -> prevody jednotek -> zlomky); geometrie jako
// samostatna linie (obvod, plocha, telesa, ctvercova sit). Didaktis
// Matematika pro zivot 3 je hlavni inspirace principu, ale razani
// jejich kapitol neni verejne overene (NOT_VERIFIED, kapitola 02).
export const MISE_DILNY: MiseDefinice[] = [
  miseNavratDoMestecka,
  misePocitaniDoSta,
  misePenizeVDilne,
  misePisemneScitani,
  misePisemneOdcitani,
  misePrvniPolice,
  miseNasobilkaDvojkyTrojky,
  miseNulaJednaDesitka,
  miseCtyrkyAPetky,
  miseSestkyASedmicky,
  miseOsmickyADevitky,
  miseCelaNasobilka,
  miseZavorkyAPoradi,
  miseHodinyAKalendar,
  miseZkouskaSpravnosti,
  miseCislaDoTisice,
  misePorovnavaniARady,
  miseZaokrouhlovaniVDilne,
  misePocitaniDoTisice,
  misePisemneDoTisice,
  miseDruhaPolice,
  miseNasobeniRozkladem,
  miseDeleniRozkladem,
  miseDeleniSeZbytkem,
  miseJednotkyDelky,
  miseVazeniAPrelevani,
  miseZlomkyVDilne,
  miseObvodAPlocha,
  miseTelesaASit,
  miseVelkaZakazka,
];

export function registrujDilnu(): void {
  for (const dovednost of DOVEDNOSTI_DILNY) registrujDovednost(dovednost);
  for (const mise of MISE_DILNY) registrujMisi(mise);
}

export { DOVEDNOSTI_DILNY };
