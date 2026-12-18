import {
  registrujDovednost, registrujMisi, type MiseDefinice,
} from '../../mise/typy.ts';
import { prirazDovednosti, svetIdProPoradi } from '../svety.ts';
import { DOVEDNOSTI_MESTECKA } from './dovednosti.ts';
import { MISE_MESTECKA_DOPLNENI } from './mise-doplneni.ts';
import { miseNavratDoLesa } from './mise-01-navrat-do-lesa.ts';
import { misePresDesitkuTam } from './mise-02-pres-desitku-tam.ts';
import { misePresDesitkuZpet } from './mise-03-pres-desitku-zpet.ts';
import { miseStavbyZKrychli } from './mise-04-stavby-z-krychli.ts';
import { miseZavorkyVObchode } from './mise-05-zavorky-v-obchode.ts';
import { miseSamuvDenVMestecku } from './mise-06-samuv-den-v-mestecku.ts';
import { miseCaryPrimkaABod } from './mise-07-cary-primka-a-bod.ts';
import { miseUliceStaCisel } from './mise-08-ulice-sta-cisel.ts';
import { miseZaokrouhlovani } from './mise-09-zaokrouhlovani.ts';
import { miseDesitkyVObchode } from './mise-10-desitky-v-obchode.ts';
import { miseTrhVMestecku } from './mise-11-trh-v-mestecku.ts';
import { miseHodinyNaVezi } from './mise-12-hodiny-na-vezi.ts';
import { miseUseckyAMereni } from './mise-13-usecky-a-mereni.ts';
import { miseCestaCtvercovouSiti } from './mise-14-cesta-ctvercovou-siti.ts';
import { miseDenVMestecku } from './mise-15-den-v-mestecku.ts';
import { miseDoStaBezPrechodu } from './mise-16-do-sta-bez-prechodu.ts';
import { miseDvojcifernaCisla } from './mise-17-dvojciferna-cisla.ts';
import { miseMinceVObchode } from './mise-18-mince-v-obchode.ts';
import { miseNakupniDen } from './mise-19-nakupni-den.ts';
import { miseJehlanAKuzel } from './mise-20-jehlan-a-kuzel.ts';
import { miseMatematickeZebry } from './mise-21-matematicke-zebry.ts';
import { miseOslavaMestecka } from './mise-22-oslava-mestecka.ts';
import { miseRadyDvojkyATrojky } from './mise-23-rady-dvojky-a-trojky.ts';
import { miseJednaANula } from './mise-24-jedna-a-nula.ts';
import { miseCtyrkyPetkyDesitky } from './mise-25-ctyrky-petky-desitky.ts';
import { miseVelkeRady } from './mise-26-velke-rady.ts';
import { miseSamuvObchod } from './mise-27-samuv-obchod.ts';
import { misePlusMinus } from '../../mise/plus-minus.ts';

// Svet 2. tridy: 27 misi Samova mestecka a obchodu v poradi uciva
// Didaktis Matematika pro zivot 2, 1. dil (opakovani -> prechod pres
// desitku -> stavby -> zavorky -> souhrn -> cary -> cisla do 100 ->
// zaokrouhlovani -> desitky -> souhrn -> cas -> usecky -> sit ->
// souhrn -> do 100 bez prechodu -> dvojciferna -> mince -> souhrn ->
// jehlan a kuzel -> zebry -> souhrn) a na zaver nasobeni a deleni
// podle Matyskove matematiky (2, 3, 1, 0, 4, 5, 10, 6-9).
// Poradi podle uciva celeho skolniho roku (audit pokryti 17. 12. 2026);
// doplnene mise jsou zarazene tematicky, poradi se prepocita zde,
// id a odmeny zustavaji stabilni.
export const MISE_MESTECKA: MiseDefinice[] = [

  miseNavratDoLesa,
  misePresDesitkuTam,
  misePresDesitkuZpet,
  miseStavbyZKrychli,
  miseZavorkyVObchode,
  miseSamuvDenVMestecku,
  miseCaryPrimkaABod,
  miseUliceStaCisel,
  miseZaokrouhlovani,
  miseDesitkyVObchode,
  miseTrhVMestecku,
  miseHodinyNaVezi,
  miseUseckyAMereni,
  miseCestaCtvercovouSiti,
  miseDenVMestecku,
  miseDoStaBezPrechodu,
  miseDvojcifernaCisla,
  MISE_MESTECKA_DOPLNENI[0],
  MISE_MESTECKA_DOPLNENI[1],
  MISE_MESTECKA_DOPLNENI[2],
  miseMinceVObchode,
  miseNakupniDen,
  miseJehlanAKuzel,
  miseMatematickeZebry,
  miseOslavaMestecka,
  miseRadyDvojkyATrojky,
  miseJednaANula,
  miseCtyrkyPetkyDesitky,
  miseVelkeRady,
  miseSamuvObchod,
  misePlusMinus(2, ['mestecko-zavorky', 'mestecko-do-100-bez-prechodu', 'mestecko-prechod-do-sta']),
].map((mise, i) => ({ ...mise, poradi: 100 + i + 1, svetId: svetIdProPoradi(2, i + 1) }));

export function registrujMestecko(): void {
  for (const dovednost of prirazDovednosti(DOVEDNOSTI_MESTECKA, MISE_MESTECKA)) registrujDovednost(dovednost);
  for (const mise of MISE_MESTECKA) registrujMisi(mise);
}

export { DOVEDNOSTI_MESTECKA };
