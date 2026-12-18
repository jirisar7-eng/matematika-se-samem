import {
  registrujDovednost, registrujMisi, type MiseDefinice,
} from '../../mise/typy.ts';
import { prirazDovednosti, svetIdProPoradi } from '../svety.ts';
import { DOVEDNOSTI_KUCHYNE } from './dovednosti.ts';
import { MISE_KUCHYNE_DOPLNENI } from './mise-doplneni.ts';
import { miseNavratZVypravy } from './mise-01-navrat-z-vypravy.ts';
import { miseVahaVKuchyni } from './mise-02-vaha-v-kuchyni.ts';
import { miseSetinyNaOdmerce } from './mise-03-setiny-na-odmerce.ts';
import { miseKteraMisa } from './mise-04-ktera-misa-je-plnejsi.ts';
import { misePridavameSuroviny } from './mise-05-pridavame-suroviny.ts';
import { miseUbirameZMisy } from './mise-06-ubirame-z-misy.ts';
import { miseDesetkratVic } from './mise-07-desetkrat-vic.ts';
import { misePrvniHostina } from './mise-08-prvni-hostina.ts';
import { miseKolacNaDilky } from './mise-09-kolac-na-dilky.ts';
import { miseKolikKolaceZbylo } from './mise-10-kolik-kolace-zbylo.ts';
import { miseCastZKosiku } from './mise-11-cast-z-kosiku.ts';
import { miseZlomkyADesetinne } from './mise-12-zlomky-a-desetinne.ts';
import { miseBalicky } from './mise-13-balicky-po-dvanacti.ts';
import { miseZbytekVKrabici } from './mise-14-zbytek-v-krabici.ts';
import { miseMilionyAMiliardy } from './mise-15-miliony-a-miliardy.ts';
import { miseZaokrouhlujemeNakup } from './mise-16-zaokrouhlujeme-nakup.ts';
import { miseTabulkaReceptu } from './mise-17-tabulka-receptu.ts';
import { miseGrafy } from './mise-18-grafy-z-mericiho-koutu.ts';
import { misePrumernaPorce } from './mise-19-prumerna-porce.ts';
import { miseTrojuhelnikoveUbrousky } from './mise-20-trojuhelnikove-ubrousky.ts';
import { miseKruhAKruznice } from './mise-21-kruh-a-kruznice.ts';
import { miseSouradnice } from './mise-22-souradnice-na-police.ts';
import { miseKrabiceNaKolace } from './mise-23-krabice-na-kolace.ts';
import { miseJednotkyVReceptu } from './mise-24-jednotky-v-receptu.ts';
import { miseRozpocet } from './mise-25-rozpocet-na-hostinu.ts';
import { miseCenyASlevy } from './mise-26-ceny-a-slevy.ts';
import { miseKurzEura } from './mise-27-kurz-eura.ts';
import { miseSlovniReceptu } from './mise-28-slovni-ulohy-receptu.ts';
import { miseDruhaHostina } from './mise-29-druha-hostina.ts';
import { miseVelkaHostina } from './mise-30-velka-hostina.ts';
import { misePlusMinus } from '../../mise/plus-minus.ts';

// Svet 5. tridy: 30 misi Samovy kuchyne a laboratore. Razeni:
// opakovani, desetinna cisla (cteni, porovnani, scitani a odcitani,
// nasobeni a deleni 10 a 100 propedeuticky), zlomky se stejnym
// jmenovatelem a prevod na desetinna, deleni dvojcifernym delitelem
// propedeuticky, velka cisla a zaokrouhlovani, tabulky, sloupcovy
// a carovy graf, prumer, geometrie (trojuhelnik a uhly, kruh
// a kruznice, souradnicova sit, povrch kvadru propedeuticky),
// jednotky, financni gramotnost (rozpocet, ceny a sleva, kurz eura)
// a slovni ulohy o vice krocich. Zdroj: Didaktis Matematika pro
// zivot 5 neexistuje (kapitola 02 v Notionu), proto RVP ZV uzlovy
// bod konce 5. rocniku a nahradni zdroj Matyskova matematika
// 5. rocnik; SK podle 2. cyklu, eura a centy.
// Poradi podle uciva celeho skolniho roku (audit pokryti 17. 12. 2026);
// doplnene mise jsou zarazene tematicky, poradi se prepocita zde,
// id a odmeny zustavaji stabilni.
export const MISE_KUCHYNE: MiseDefinice[] = [

  miseNavratZVypravy,
  miseVahaVKuchyni,
  miseSetinyNaOdmerce,
  miseKteraMisa,
  misePridavameSuroviny,
  miseUbirameZMisy,
  miseDesetkratVic,
  MISE_KUCHYNE_DOPLNENI[4],
  misePrvniHostina,
  miseKolacNaDilky,
  miseKolikKolaceZbylo,
  miseCastZKosiku,
  MISE_KUCHYNE_DOPLNENI[1],
  miseZlomkyADesetinne,
  miseBalicky,
  miseZbytekVKrabici,
  miseMilionyAMiliardy,
  miseZaokrouhlujemeNakup,
  miseTabulkaReceptu,
  miseGrafy,
  misePrumernaPorce,
  MISE_KUCHYNE_DOPLNENI[0],
  miseTrojuhelnikoveUbrousky,
  miseKruhAKruznice,
  miseSouradnice,
  MISE_KUCHYNE_DOPLNENI[5],
  miseKrabiceNaKolace,
  miseJednotkyVReceptu,
  miseRozpocet,
  MISE_KUCHYNE_DOPLNENI[3],
  miseCenyASlevy,
  miseKurzEura,
  MISE_KUCHYNE_DOPLNENI[2],
  miseSlovniReceptu,
  miseDruhaHostina,
  miseVelkaHostina,
  misePlusMinus(5, ['kuchyne-velka-pocitani', 'kuchyne-finance-rozpocet']),
].map((mise, i) => ({ ...mise, poradi: 400 + i + 1, svetId: svetIdProPoradi(5, i + 1) }));

export function registrujKuchyni(): void {
  for (const dovednost of prirazDovednosti(DOVEDNOSTI_KUCHYNE, MISE_KUCHYNE)) registrujDovednost(dovednost);
  for (const mise of MISE_KUCHYNE) registrujMisi(mise);
}

export { DOVEDNOSTI_KUCHYNE };
