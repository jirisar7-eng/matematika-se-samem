import type { Jazyk } from '../jadro/typy.ts';
import { t, tSParametry } from '../lokalizace/index.ts';
import type { MiseDefinice, Moznost, Uloha, Vizual } from '../mise/typy.ts';
import { textMise } from '../svety/texty.ts';

// Pracovni list k tisku pro rodice: ulohy z overenych sablon mise
// (deterministicky seed), bez jmena a jakychkoli dat ditete.
// Odpovedi jsou zvlast jako klic jen pro rodice za PINem.
// Blok 2 (audit): vetsina uloh stoji na obrazku (pocitani predmetu,
// tvary, mince, hodiny...), samotne zadani na papire neslo vyresit.
// Kazda polozka proto nese i textovy popis obrazku s presnym poctem.
export interface PolozkaListu {
  zadani: string;
  odpoved: string;
}

export interface PracovniList {
  miseNazev: string;
  polozky: PolozkaListu[];
}

function textMoznosti(jazyk: Jazyk, moznost: Moznost): string {
  if (moznost.popisek !== undefined) return moznost.popisek;
  if (moznost.hodnota !== undefined) return String(moznost.hodnota);
  if (moznost.textKlic) return textMise(jazyk, moznost.textKlic, moznost.parametry);
  if (moznost.cara) return textMise(jazyk, `cara.${moznost.cara}`);
  if (moznost.teleso) return textMise(jazyk, `teleso.${moznost.teleso}`);
  return textMise(jazyk, `tvar.${moznost.tvar}`);
}

// Textovy popis vizualu pro papir: pocty a hodnoty presne podle
// obrazku v aplikaci, zadna odpoved navic (dite pocita tecky/mince).
export function popisVizualu(jazyk: Jazyk, vizual: Vizual): string | null {
  switch (vizual.typ) {
    case 'zadny':
      return null;
    case 'skupiny':
      return vizual.skupiny.map((skupina) => {
        const preskrtnuto = skupina.preskrtnuto ?? 0;
        const tecky = '●'.repeat(Math.max(0, skupina.pocet - preskrtnuto))
          + '✕'.repeat(preskrtnuto);
        return tecky || '—';
      }).join(' | ');
    case 'tvary':
      return vizual.tvary.map((tvar) => textMise(jazyk, `tvar.${tvar}`)).join(', ');
    case 'cary': {
      const cary = vizual.cary.map((cara) => textMise(jazyk, `cara.${cara}`)).join(', ');
      return vizual.body
        ? `${cary}; ${tSParametry(jazyk, 'listBody', { pocet: vizual.body })}`
        : cary;
    }
    case 'telesa':
      return vizual.telesa.map((teleso) => textMise(jazyk, `teleso.${teleso}`)).join(', ');
    case 'desitky':
      return tSParametry(jazyk, 'listDesitky', {
        desitky: vizual.desitky, jednotky: vizual.jednotky,
      });
    case 'osa':
      return tSParametry(jazyk, 'listOsa', {
        min: vizual.min, max: vizual.max, oznacene: vizual.oznacene.join(', '),
      });
    case 'stavba':
      return tSParametry(jazyk, 'listStavba', { sloupce: vizual.sloupce.join(', ') });
    case 'hodiny':
      return tSParametry(jazyk, 'listHodiny', {
        velka: vizual.minuta === 0 ? 12 : vizual.minuta / 5,
        mala: vizual.hodina,
      });
    case 'usecky':
      return tSParametry(jazyk, 'listUsecky', { delky: vizual.delky.join(', ') });
    case 'sit':
      return tSParametry(jazyk, 'listSit', { kroky: vizual.kroky });
    case 'mince':
      return tSParametry(jazyk, 'listMince', { hodnoty: vizual.hodnoty.join(', ') });
    case 'cast':
      return tSParametry(jazyk, 'listCast', {
        celkem: vizual.celkem, zvyrazneno: vizual.zvyrazneno,
      });
    case 'stovky':
      return tSParametry(jazyk, 'listStovky', {
        tisice: vizual.tisice ?? 0, stovky: vizual.stovky,
        desitky: vizual.desitky, jednotky: vizual.jednotky,
      });
    case 'pisemne':
      return tSParametry(jazyk, 'listPisemne', {
        a: vizual.a, b: vizual.b,
        znamenko: vizual.operace === 'plus' ? '+' : '−',
      });
    case 'obvod':
      return tSParametry(jazyk, 'listObvod', {
        sirka: vizual.sirka, vyska: vizual.vyska,
        jednotka: vizual.jednotka ?? 'cm',
      });
    case 'plocha':
      return tSParametry(jazyk, 'listPlocha', {
        sirka: vizual.sirka, vyska: vizual.vyska,
      });
    case 'kalendar':
      return tSParametry(jazyk, 'listKalendar', {
        celkem: vizual.celkem, zvyrazneno: vizual.zvyrazneno,
      });
    case 'velkeCislo':
      return tSParametry(jazyk, 'listVelkeCislo', { hodnota: vizual.hodnota });
    case 'pisemneNasobeni':
      return tSParametry(jazyk, 'listPisemne', {
        a: vizual.a, b: vizual.b, znamenko: '·',
      });
    case 'pisemneDeleni':
      return tSParametry(jazyk, 'listPisemne', {
        a: vizual.a, b: vizual.b, znamenko: ':',
      });
    case 'zlomkyDva':
      return tSParametry(jazyk, 'listZlomkyDva', {
        a: vizual.a, b: vizual.b, c: vizual.c, d: vizual.d,
      });
    case 'tabulka':
      return tSParametry(jazyk, 'listTabulka', { hodnoty: vizual.hodnoty.join(', ') });
    case 'graf':
      return tSParametry(jazyk, 'listGraf', { hodnoty: vizual.hodnoty.join(', ') });
    case 'teplomer':
      return tSParametry(jazyk, 'listTeplomer', { teplota: vizual.teplota });
    case 'uhly':
      return tSParametry(jazyk, 'listUhly', { uhly: vizual.uhly.join(', ') });
    case 'primky':
      return textMise(jazyk, `moznost.v4.primky.${vizual.druh}`);
    case 'soumernost':
      return tSParametry(jazyk, 'listSoumernost', {
        sirka: vizual.sirka, vyska: vizual.vyska, pocet: vizual.bunky.length,
      });
    case 'trojuhelnikStrany':
      return tSParametry(jazyk, 'listTrojuhelnik', { strany: vizual.strany.join(', ') });
    case 'rimske':
      return vizual.zapis;
    case 'desetinne':
      return tSParametry(jazyk, 'listDesetinne', {
        hodnota: (vizual.setiny / 100).toFixed(vizual.mista).replace('.', ','),
      });
    case 'desetinneDva':
      return tSParametry(jazyk, 'listDesetinneDva', {
        a: (vizual.aSetiny / 100).toFixed(vizual.mista).replace('.', ','),
        b: (vizual.bSetiny / 100).toFixed(vizual.mista).replace('.', ','),
      });
    case 'desetinneOsa':
      return tSParametry(jazyk, 'listDesetinneOsa', {
        hodnota: (vizual.hodnotaSetiny / 100).toFixed(1).replace('.', ','),
      });
    case 'carovyGraf':
      return tSParametry(jazyk, 'listCarovyGraf', { hodnoty: vizual.hodnoty.join(', ') });
    case 'souradnice':
      return tSParametry(jazyk, 'listSouradnice', { x: vizual.x, y: vizual.y });
    case 'kruh':
      return tSParametry(jazyk, 'listKruh', { polomer: vizual.polomer });
    case 'kvadrSit':
      return tSParametry(jazyk, 'listKvadrSit', {
        a: vizual.a, b: vizual.b, c: vizual.c,
      });
    case 'trojuhelnikUhly':
      return tSParametry(jazyk, 'listTrojuhelnikUhly', {
        uhly: vizual.uhly.map((u) => (u === 0 ? '?' : u)).join(', '),
      });
    default:
      return null;
  }
}

function polozka(jazyk: Jazyk, uloha: Uloha): PolozkaListu {
  const spravna = uloha.moznosti.find((m) => m.id === uloha.spravnaId);
  const popis = popisVizualu(jazyk, uloha.vizual);
  const zadani = textMise(jazyk, uloha.zadaniKlic, uloha.parametry);
  return {
    zadani: popis ? `${zadani} [${t(jazyk, 'listObrazek')}: ${popis}]` : zadani,
    odpoved: spravna ? textMoznosti(jazyk, spravna) : '',
  };
}

// List z ukazky a uloh mise; opakovane generovani s jinym seedem
// da jine cisla ze stejne overene sablony.
export function sestavPracovniList(
  mise: MiseDefinice, jazyk: Jazyk, seed: string,
): PracovniList {
  const ulohy = [mise.generujUkazku(`${seed}-ukazka`, jazyk), ...mise.generuj(seed, jazyk)];
  return {
    miseNazev: textMise(jazyk, mise.nazevKlic),
    polozky: ulohy.map((u) => polozka(jazyk, u)),
  };
}
