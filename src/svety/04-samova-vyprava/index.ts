import {
  registrujDovednost, registrujMisi, type MiseDefinice,
} from '../../mise/typy.ts';
import { prirazDovednosti, svetIdProPoradi } from '../svety.ts';
import { DOVEDNOSTI_VYPRAVY } from './dovednosti.ts';
import { MISE_VYPRAVY_DOPLNENI } from './mise-doplneni.ts';
import { miseNavratDoDilny } from './mise-01-navrat-do-dilny.ts';
import { miseCislaDoDesetiTisic } from './mise-02-cisla-do-deseti-tisic.ts';
import { misePocitaniDoDesetiTisic } from './mise-03-pocitani-do-deseti-tisic.ts';
import { miseNasobeniADeleniNulami } from './mise-04-nasobeni-a-deleni-nulami.ts';
import { misePisemneNasobeni } from './mise-05-pisemne-nasobeni.ts';
import { misePrvniTabor } from './mise-06-prvni-tabor.ts';
import { misePisemneNasobeniDvoj } from './mise-07-pisemne-nasobeni-dvojciferne.ts';
import { misePisemneDeleni } from './mise-08-pisemne-deleni.ts';
import { miseDeleniSeZbytkem } from './mise-09-deleni-se-zbytkem-na-vyprave.ts';
import { miseOdhadAZaokrouhlovani } from './mise-10-odhad-a-zaokrouhlovani.ts';
import { miseCislaDoMilionu } from './mise-11-cisla-do-milionu.ts';
import { misePorovnavaniVelkych } from './mise-12-porovnavani-velkych-cisel.ts';
import { misePocitaniDoMilionu } from './mise-13-pocitani-do-milionu.ts';
import { misePenizeNaVyprave } from './mise-14-penize-na-vyprave.ts';
import { miseDruhyTabor } from './mise-15-druhy-tabor.ts';
import { miseZlomkyNaCeste } from './mise-16-zlomky-na-ceste.ts';
import { misePorovnavaniZlomku } from './mise-17-porovnavani-zlomku.ts';
import { miseScitaniZlomku } from './mise-18-scitani-zlomku.ts';
import { miseJednotkyNaVyprave } from './mise-19-jednotky-na-vyprave.ts';
import { miseObvodZahrady } from './mise-20-obvod-zahrady.ts';
import { miseObsahZahonu } from './mise-21-obsah-zahonu.ts';
import { miseTabulkyNaVyprave } from './mise-22-tabulky-na-vyprave.ts';
import { miseGrafyPocasi } from './mise-23-grafy-pocasi.ts';
import { miseRimskeCislice } from './mise-24-rimske-cislice.ts';
import { miseGeometrieCest } from './mise-25-geometrie-cest.ts';
import { miseSoumernostATrojuhelnik } from './mise-26-soumernost-a-trojuhelnik.ts';
import { miseZapornaCisla } from './mise-27-zaporna-cisla-a-teplota.ts';
import { miseRovniceAPrumer } from './mise-28-rovnice-a-prumer.ts';
import { miseSlovniUlohy } from './mise-29-slovni-ulohy-vypravy.ts';
import { miseVelkaVyprava } from './mise-30-velka-vyprava.ts';
import { misePlusMinus } from '../../mise/plus-minus.ts';

// Svet 4. tridy: 30 misi Samovy vypravy. Razeni: velka cisla ve
// dvou krocich (10 000 -> 1 000 000), pisemne nasobeni a deleni
// jednocifernym delitelem, deleni se zbytkem a odhad, zaokrouhlovani,
// penize, zlomky, jednotky, obvod a obsah, tabulky a grafy, rimske
// cislice, geometrie (uhly, rovnobezky/kolmice, osova soumernost),
// zaporna cisla na teplote, rovnice a prumer, slovni ulohy.
// Zdroj: Didaktis Matematika pro zivot 4 castecne overene z ukazek
// nakladatele (zlomky, trojuhelnikova nerovnost), jinak nahradni
// zdroj Matyskova matematika 4. rocnik a RVP ZV (kapitola 02
// v Notionu); SK podle 2. cyklu, eura a centy.
// Poradi podle uciva celeho skolniho roku (audit pokryti 17. 12. 2026);
// doplnene mise jsou zarazene tematicky, poradi se prepocita zde,
// id a odmeny zustavaji stabilni.
export const MISE_VYPRAVY: MiseDefinice[] = [

  miseNavratDoDilny,
  miseCislaDoDesetiTisic,
  misePocitaniDoDesetiTisic,
  miseNasobeniADeleniNulami,
  misePisemneNasobeni,
  misePrvniTabor,
  misePisemneNasobeniDvoj,
  misePisemneDeleni,
  miseDeleniSeZbytkem,
  miseOdhadAZaokrouhlovani,
  miseCislaDoMilionu,
  misePorovnavaniVelkych,
  misePocitaniDoMilionu,
  misePenizeNaVyprave,
  miseDruhyTabor,
  miseZlomkyNaCeste,
  misePorovnavaniZlomku,
  miseScitaniZlomku,
  MISE_VYPRAVY_DOPLNENI[0],
  miseJednotkyNaVyprave,
  miseObvodZahrady,
  miseObsahZahonu,
  miseTabulkyNaVyprave,
  miseGrafyPocasi,
  MISE_VYPRAVY_DOPLNENI[3],
  miseRimskeCislice,
  MISE_VYPRAVY_DOPLNENI[4],
  miseGeometrieCest,
  miseSoumernostATrojuhelnik,
  MISE_VYPRAVY_DOPLNENI[2],
  miseZapornaCisla,
  MISE_VYPRAVY_DOPLNENI[5],
  miseRovniceAPrumer,
  MISE_VYPRAVY_DOPLNENI[1],
  miseSlovniUlohy,
  miseVelkaVyprava,
  misePlusMinus(4, ['vyprava-pocitani-10000', 'vyprava-pocitani-milion']),
].map((mise, i) => ({ ...mise, poradi: 300 + i + 1, svetId: svetIdProPoradi(4, i + 1) }));

export function registrujVypravu(): void {
  for (const dovednost of prirazDovednosti(DOVEDNOSTI_VYPRAVY, MISE_VYPRAVY)) registrujDovednost(dovednost);
  for (const mise of MISE_VYPRAVY) registrujMisi(mise);
}

export { DOVEDNOSTI_VYPRAVY };
