import type { Jazyk } from '../jadro/typy.ts';
import { t, tSParametry } from '../lokalizace/index.ts';
import { dovednostPodleId, type MiseDefinice, type Moznost, type Uloha, type Vizual } from '../mise/typy.ts';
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

export interface ObsahListu {
  cil: string;
  temata: string[];
  typyPrikladu: string[];
  rozsah: string;
  pocetUloh: number;
  pocetVariaci: number;
}

export interface PracovniList {
  miseNazev: string;
  obsah: ObsahListu;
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
      return tSParametry(jazyk, 'listTabulka', { hodnoty: vizual.hodnoty.map((h) => (h === 0 ? '?' : h)).join(', ') });
    case 'graf':
      return tSParametry(jazyk, 'listGraf', { hodnoty: vizual.hodnoty.join(', ') });
    case 'teplomer':
      // Skryty popisek (cteni teploty) nesmi prozradit ani list.
      return tSParametry(jazyk, 'listTeplomer', {
        teplota: vizual.skrytPopisek ? '?' : vizual.teplota,
      });
    case 'uhly':
      return tSParametry(jazyk, 'listUhly', { uhly: vizual.uhly.join(', ') });
    case 'primky':
      return textMise(jazyk, `moznost.v4.primky.${vizual.druh}`);
    case 'soumernost':
      return tSParametry(jazyk, 'listSoumernost', {
        sirka: vizual.sirka, vyska: vizual.vyska, pocet: vizual.bunky.length,
      });
    case 'trojuhelnikStrany':
      return tSParametry(jazyk, 'listTrojuhelnik', {
        strany: vizual.strany
          .map((s, i) => (i === vizual.skrytaStrana ? '?' : s)).join(', '),
      });
    case 'rimske':
      return vizual.zapis;
    case 'desetinne':
      return t(jazyk, 'listDesetinneBezHodnoty');
    case 'desetinneDva':
      return tSParametry(jazyk, 'listDesetinneDva', {
        a: (vizual.aSetiny / 100).toFixed(vizual.mista).replace('.', ','),
        b: (vizual.bSetiny / 100).toFixed(vizual.mista).replace('.', ','),
      });
    case 'desetinneOsa':
      return t(jazyk, 'listDesetinneOsaBezHodnoty');
    case 'carovyGraf':
      return tSParametry(jazyk, 'listCarovyGraf', { hodnoty: vizual.hodnoty.join(', ') });
    case 'souradnice':
      return t(jazyk, 'listSouradniceBezHodnoty');
    case 'kruh':
      return tSParametry(jazyk, vizual.druh === 'kruh' ? 'listKruhVyplneny' : 'listKruznice', {
        polomer: vizual.skrytPopisek ? '?' : vizual.polomer,
      });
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

const TYPY_OPERACI: Record<Uloha['kontrola']['operace'], string> = {
  pocet: 'listTypPocet', plus: 'listTypPlus', minus: 'listTypMinus',
  porovnani: 'listTypPorovnani', rozklad: 'listTypRozklad', tvar: 'listTypTvar',
  krat: 'listTypKrat', deleno: 'listTypDeleno', cast: 'listTypCast',
  zaokrouhleni: 'listTypZaokrouhleni', zavorky: 'listTypZavorky',
  geometrie: 'listTypGeometrie', cas: 'listTypCas', delka: 'listTypDelka',
  sit: 'listTypSit', mince: 'listTypMince', logika: 'listTypLogika',
  zbytek: 'listTypZbytek', jednotky: 'listTypJednotky', obvod: 'listTypObvod',
  plocha: 'listTypPlocha', zlomek: 'listTypZlomek', data: 'listTypData',
  rimske: 'listTypRimske', zaporne: 'listTypZaporne', prumer: 'listTypPrumer',
  desetinne: 'listTypDesetinne', finance: 'listTypFinance', plusMinus: 'listTypPlusMinus',
};

// Priblizny obsah listu pro rodice, odvozeny z cilu mise, dovednosti
// a skutecnych uloh tohoto listu (typy a ciselny rozsah), ne z odhadu.
function obsahListu(mise: MiseDefinice, jazyk: Jazyk, ulohy: Uloha[]): ObsahListu {
  const temata = mise.dovednostIds
    .map((id) => dovednostPodleId(id)?.nazevKlic)
    .filter((klic): klic is string => Boolean(klic))
    .map((klic) => t(jazyk, klic as never));
  const pocty = new Map<string, number>();
  for (const uloha of ulohy) {
    const typ = t(jazyk, TYPY_OPERACI[uloha.kontrola.operace] as never);
    pocty.set(typ, (pocty.get(typ) ?? 0) + 1);
  }
  const desetinne = ulohy.some((u) => u.kontrola.operace === 'desetinne'
    || u.kontrola.operace === 'finance');
  const hodnoty = ulohy.flatMap((u) => [u.kontrola.a, u.kontrola.b, u.kontrola.c, u.kontrola.vysledek])
    .filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
    .map((v) => (desetinne && Math.abs(v) >= 100 ? v / 100 : v));
  const min = Math.min(...hodnoty);
  const max = Math.max(...hodnoty);
  const format = (v: number) => (Number.isInteger(v)
    ? String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
    : v.toFixed(2).replace('.', ','));
  return {
    cil: textMise(jazyk, mise.cilKlic),
    temata,
    typyPrikladu: [...pocty.entries()].map(([typ, pocet]) =>
      tSParametry(jazyk, 'listTypSPoctem', { typ, pocet })),
    rozsah: min === max
      ? tSParametry(jazyk, 'listRozsahJedna', { hodnota: format(min) })
      : tSParametry(jazyk, 'listRozsah', { min: format(min), max: format(max) }),
    pocetUloh: ulohy.length,
    pocetVariaci: mise.pocetVariaci,
  };
}

// List z ukazky a uloh mise; opakovane generovani s jinym seedem
// da jine cisla ze stejne overene sablony.
export function sestavPracovniList(
  mise: MiseDefinice, jazyk: Jazyk, seed: string,
): PracovniList {
  // Stejny seed jako v misi: generujSloty podpis ukazky rezervuje,
  // takze se ukazka s zadnym ukolem listu neshoduje.
  const ulohy = [mise.generujUkazku(seed, jazyk), ...mise.generuj(seed, jazyk)];
  return {
    miseNazev: textMise(jazyk, mise.nazevKlic),
    obsah: obsahListu(mise, jazyk, ulohy),
    polozky: ulohy.map((u) => polozka(jazyk, u)),
  };
}
