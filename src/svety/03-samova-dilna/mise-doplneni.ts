import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type {
  CaraDruh, MiseDefinice, Moznost, Uloha,
} from '../../mise/typy.ts';
import {
  cislo, generujSloty, ukazkaZeSlotu, vyber, Z,
} from './pomocnici.ts';

// Doplneni Samovy dilny (3. trida): tri mise, ktere v puvodnich
// 30 misich chybely - vice cisel do 1 000 vcetne odcitani
// a sdruzovani, pisemne nasobeni jednocifernym cinitelem pod sebou
// (dvoj- i trojciferne cislo, vizual pisemneNasobeni) a geometrie
// dilny (cary, rovnobezky a kolmice, kruh a kruznice, sit krychle).
// Kazda mise ma 6 uloh; duplicity v sade i s ukazkou hlida
// generujSloty. Zapojeni do index.ts sveta je samostatny krok.

type Slot = (nahoda: Nahoda) => Uloha;

function mise(
  id: string, poradi: number, dovednostIds: string[],
  pocetVariaci: number, sloty: Slot[],
): MiseDefinice {
  const vytvor = (nahoda: Nahoda, slot: number): Uloha =>
    sloty[slot % sloty.length](nahoda);
  return {
    id,
    svetId: 'samova-dilna',
    poradi,
    dovednostIds,
    nazevKlic: `mise.${id}.nazev`,
    pribehKlic: `mise.${id}.pribeh`,
    cilKlic: `mise.${id}.cil`,
    pocetKroku: 6,
    odmenaId: `nalepka-${id}`,
    pocetVariaci,
    generuj: (seed, jazyk: Jazyk = 'cs') => generujSloty(
      `${seed}:${jazyk}`, 6, vytvor),
    generujUkazku: (seed, jazyk: Jazyk = 'cs') => ukazkaZeSlotu(
      `${seed}:${jazyk}`, vytvor),
  };
}

// --- Mise 1: vice cisel do 1 000, i odcitani a sdruzovani ---

const D_VICE = 'dilna-vice-cisel-1000';

// a + b + c v pribehu; a a c se sdruzuji na kulatou stovku.
function vicePlus3(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(12, 42) * 10 + nahoda.cele(1, 9);
  const c = (Math.ceil(a / 100) * 100 - a) + nahoda.cele(1, 3) * 100;
  const b = nahoda.cele(90, Math.min(420, 1000 - a - c));
  const mezivysledek = a + c;
  const vysledek = mezivysledek + b;
  return cislo(nahoda, Z('vice-cisel-do-tisice', D_VICE,
    'zadani.doplneni3.vice.plus3', 'doplneni3Vice',
    'vysvetleni.doplneni3.vice.plus3'),
  { a, b, c, mezivysledek, vysledek }, { typ: 'zadny' },
  { operace: 'plus', a: mezivysledek, b, vysledek }, 1000,
  [a + b, vysledek + 10, vysledek - 100]);
}

// a + b - c: nejdriv prikoupi, pak pouzije.
function vicePlusMinus(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(240, 620);
  const b = nahoda.cele(80, Math.min(340, 1000 - a));
  const c = nahoda.cele(60, a + b - 120);
  const mezivysledek = a + b;
  const vysledek = mezivysledek - c;
  return cislo(nahoda, Z('vice-cisel-do-tisice', D_VICE,
    'zadani.doplneni3.vice.plusMinus', 'doplneni3Vice',
    'vysvetleni.doplneni3.vice.plusMinus'),
  { a, b, c, mezivysledek, vysledek }, { typ: 'zadny' },
  { operace: 'minus', a: mezivysledek, b: c, vysledek }, 1000,
  [mezivysledek, vysledek + 10, a - c > 0 ? a - c : vysledek + 100]);
}

// a - b - c: pouzije nadvakrat.
function viceMinusMinus(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(520, 980);
  const b = nahoda.cele(90, 320);
  const c = nahoda.cele(70, a - b - 90);
  const mezivysledek = a - b;
  const vysledek = mezivysledek - c;
  return cislo(nahoda, Z('vice-cisel-do-tisice', D_VICE,
    'zadani.doplneni3.vice.minusMinus', 'doplneni3Vice',
    'vysvetleni.doplneni3.vice.minusMinus'),
  { a, b, c, mezivysledek, vysledek }, { typ: 'zadny' },
  { operace: 'minus', a, b: b + c, vysledek }, 1000,
  [mezivysledek, vysledek + 10, a - b + c <= 1000 ? a - b + c : vysledek + 100]);
}

// Sdruzovani: (a + b) + (c + d), kazda dvojice da kulatou stovku.
function viceSdruzeni(nahoda: Nahoda): Uloha {
  const soucetPrvni = nahoda.cele(2, 5) * 100;
  const a = nahoda.cele(11, soucetPrvni / 10 - 2) * 10 + nahoda.cele(1, 9);
  const b = soucetPrvni - a;
  const soucetDruhy = nahoda.cele(2, Math.min(5, (1000 - soucetPrvni) / 100)) * 100;
  const c = nahoda.cele(11, soucetDruhy / 10 - 2) * 10 + nahoda.cele(1, 9);
  const d = soucetDruhy - c;
  const vysledek = soucetPrvni + soucetDruhy;
  return cislo(nahoda, Z('vice-cisel-do-tisice', D_VICE,
    'zadani.doplneni3.vice.sdruzeni', 'doplneni3Vice',
    'vysvetleni.doplneni3.vice.sdruzeni'),
  {
    a, b, c, d, mezivysledek: soucetPrvni, soucetDruhy, vysledek,
  }, { typ: 'zadny' },
  { operace: 'plus', a: soucetPrvni, b: soucetDruhy, vysledek }, 1000,
  [soucetPrvni + c, vysledek + 10, vysledek - 10]);
}

// a - b + c: pouzije a zase dokoupi.
function viceMinusPlus(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(380, 860);
  const b = nahoda.cele(90, a - 160);
  const c = nahoda.cele(70, Math.min(380, 1000 - (a - b)));
  const mezivysledek = a - b;
  const vysledek = mezivysledek + c;
  return cislo(nahoda, Z('vice-cisel-do-tisice', D_VICE,
    'zadani.doplneni3.vice.minusPlus', 'doplneni3Vice',
    'vysvetleni.doplneni3.vice.minusPlus'),
  { a, b, c, mezivysledek, vysledek }, { typ: 'zadny' },
  { operace: 'plus', a: mezivysledek, b: c, vysledek }, 1000,
  [mezivysledek, vysledek + 10, a + b + c <= 1000 ? a + b + c : vysledek - 100]);
}

// a + b + c + d: ctyri krabice materialu.
function vicePlus4(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(90, 320);
  const b = nahoda.cele(80, 300);
  const c = nahoda.cele(60, Math.min(280, 920 - a - b));
  const d = nahoda.cele(40, Math.min(320, 1000 - a - b - c));
  const mezivysledek = a + b + c;
  const vysledek = mezivysledek + d;
  return cislo(nahoda, Z('vice-cisel-do-tisice', D_VICE,
    'zadani.doplneni3.vice.plus4', 'doplneni3Vice',
    'vysvetleni.doplneni3.vice.plus4'),
  { a, b, c, d, mezivysledek, vysledek }, { typ: 'zadny' },
  { operace: 'plus', a: mezivysledek, b: d, vysledek }, 1000,
  [mezivysledek, vysledek + 10, vysledek - 10]);
}

// --- Mise 2: pisemne nasobeni pod sebou, jednociferny cinitel ---

const D_PIS_NAS = 'dilna-pisemne-nasobeni';

function pisNasobeni(nahoda: Nahoda, trojciferne: boolean): Uloha {
  const a = trojciferne ? nahoda.cele(124, 987) : nahoda.cele(24, 98);
  const b = nahoda.cele(2, 9);
  const vysledek = a * b;
  return cislo(nahoda, Z('pisemne-nasobeni-v-dilne', D_PIS_NAS,
    trojciferne
      ? 'zadani.doplneni3.pisNasobeni.troj'
      : 'zadani.doplneni3.pisNasobeni.dvoj',
    'doplneni3PisNasobeni', 'vysvetleni.doplneni3.pisNasobeni'),
  { a, b, vysledek },
  { typ: 'pisemneNasobeni', a, b },
  { operace: 'krat', a, b, vysledek }, 10000,
  // Chyby z pisemneho postupu: zapomenuty prenos, o rad vedle.
  [vysledek + b * 10, vysledek - 10, vysledek + a]);
}

// Pribeh: b krabic po a kusech, porad pisemne pod sebou.
function pisNasobeniPribeh(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(36, 240);
  const b = nahoda.cele(3, 9);
  const vysledek = a * b;
  return cislo(nahoda, Z('pisemne-nasobeni-v-dilne', D_PIS_NAS,
    'zadani.doplneni3.pisNasobeni.pribeh', 'doplneni3PisNasobeni',
    'vysvetleni.doplneni3.pisNasobeni.pribeh'),
  { a, b, vysledek },
  { typ: 'pisemneNasobeni', a, b },
  { operace: 'krat', a, b, vysledek }, 10000,
  [a + b, vysledek + 10, vysledek - a]);
}

// --- Mise 3: geometrie dilny ---

const D_GEO = 'dilna-geometrie-cary';

const CARY: CaraDruh[] = ['prima', 'usecka', 'poloprima', 'krivka', 'lomena'];

// Jak se jmenuje cara na obrazku (prima, usecka, poloprima...).
function caraUloha(nahoda: Nahoda): Uloha {
  const hledana = nahoda.vyber(CARY);
  const ostatni = nahoda.zamichej(CARY.filter((c) => c !== hledana));
  const moznosti: Moznost[] = [hledana, ...ostatni.slice(0, 3)].map((cara) => ({
    id: `cara-${cara}`, textKlic: `moznost.doplneni3.cara.${cara}`,
  }));
  return vyber(nahoda, Z('geometrie-dilny', D_GEO,
    'zadani.doplneni3.geometrie.cara', 'doplneni3GeometrieVyber',
    `vysvetleni.doplneni3.geometrie.cara.${hledana}`),
  { vysledek: CARY.indexOf(hledana) },
  { typ: 'cary', cary: [hledana] },
  {
    operace: 'geometrie', a: CARY.indexOf(hledana), b: 0,
    vysledek: CARY.indexOf(hledana), cara: hledana,
  },
  moznosti, `cara-${hledana}`);
}

// Rovnobezky, kolmice, nebo ruznobezky? Kolmice jsou zaroven
// ruznobezky, proto je moznost 'ruzne' v textech upresnena na
// "ruznobezky, ktere nejsou kolme" a zadani zada nejpresnejsi
// nazev - jinak by u kolmic sedely dve odpovedi (audit 17. 12. 2026).
function primkyUloha(nahoda: Nahoda): Uloha {
  const druh = nahoda.vyber(['rovnobezky', 'kolmice', 'ruzne'] as const);
  const moznosti: Moznost[] = (['rovnobezky', 'kolmice', 'ruzne'] as const)
    .map((d) => ({ id: `primky-${d}`, textKlic: `moznost.doplneni3.primky.${d}` }));
  return vyber(nahoda, Z('geometrie-dilny', D_GEO,
    'zadani.doplneni3.geometrie.primky', 'doplneni3GeometrieVyber',
    `vysvetleni.doplneni3.geometrie.primky.${druh}`),
  { vysledek: druh === 'rovnobezky' ? 0 : 1 },
  { typ: 'primky', druh },
  { operace: 'geometrie', a: 0, b: 0, vysledek: druh === 'rovnobezky' ? 0 : 1 },
  moznosti, `primky-${druh}`);
}

// Kruh a kruznice: z polomeru prumer.
function kruhUloha(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(2, 9);
  const druh = nahoda.vyber(['kruh', 'kruznice'] as const);
  const vysledek = 2 * a;
  return cislo(nahoda, Z('geometrie-dilny', D_GEO,
    'zadani.doplneni3.geometrie.kruh', 'doplneni3Geometrie',
    'vysvetleni.doplneni3.geometrie.kruh'),
  { a, b: 2, vysledek },
  { typ: 'kruh', polomer: a, druh },
  { operace: 'krat', a, b: 2, vysledek }, 30,
  [a, vysledek + 2]);
}

// Kolik pruseciku maji dve primky na obrazku?
function prusecikyUloha(nahoda: Nahoda): Uloha {
  const druh = nahoda.vyber(['rovnobezky', 'kolmice', 'ruzne'] as const);
  const vysledek = druh === 'rovnobezky' ? 0 : 1;
  return cislo(nahoda, Z('geometrie-dilny', D_GEO,
    'zadani.doplneni3.geometrie.pruseciky', 'doplneni3Geometrie',
    `vysvetleni.doplneni3.geometrie.pruseciky.${druh}`),
  { vysledek },
  { typ: 'primky', druh },
  { operace: 'geometrie', a: vysledek, b: 0, vysledek }, 6,
  [2, 3, vysledek === 0 ? 1 : 0]);
}

// Sit krychle: plocha jedne ctvercove steny.
function sitKrychleUloha(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(2, 9);
  const vysledek = a * a;
  return cislo(nahoda, Z('geometrie-dilny', 'dilna-telesa-sit',
    'zadani.doplneni3.geometrie.sitStena', 'doplneni3Geometrie',
    'vysvetleni.doplneni3.geometrie.sitStena'),
  { a, b: a, vysledek },
  { typ: 'kvadrSit', a, b: a, c: a },
  { operace: 'plocha', a, b: a, vysledek }, 120,
  [4 * a, 6 * a, vysledek + a]);
}

// Krychle: kolik ma sten, hran, nebo vrcholu?
function krychleUloha(nahoda: Nahoda): Uloha {
  const druh = nahoda.vyber(['steny', 'hrany', 'vrcholy'] as const);
  const vysledek = druh === 'steny' ? 6 : druh === 'hrany' ? 12 : 8;
  const a = nahoda.cele(2, 6);
  return cislo(nahoda, Z('geometrie-dilny', 'dilna-telesa-sit',
    `zadani.doplneni3.geometrie.krychle.${druh}`, 'doplneni3Geometrie',
    `vysvetleni.doplneni3.geometrie.krychle.${druh}`),
  { a, vysledek },
  { typ: 'kvadrSit', a, b: a, c: a },
  { operace: 'geometrie', a, b: 0, vysledek }, 20,
  [6, 8, 12].filter((x) => x !== vysledek));
}

export const MISE_DILNY_DOPLNENI: MiseDefinice[] = [
  mise('vice-cisel-do-tisice', 231, [D_VICE], 90, [
    vicePlus3, vicePlusMinus, viceMinusMinus,
    viceSdruzeni, viceMinusPlus, vicePlus4,
  ]),
  mise('pisemne-nasobeni-v-dilne', 232, [D_PIS_NAS], 90, [
    (n) => pisNasobeni(n, false),
    (n) => pisNasobeni(n, true),
    (n) => pisNasobeni(n, false),
    (n) => pisNasobeni(n, true),
    pisNasobeniPribeh,
    (n) => pisNasobeni(n, true),
  ]),
  mise('geometrie-dilny', 233, [D_GEO, 'dilna-telesa-sit'], 50, [
    caraUloha, primkyUloha, kruhUloha,
    prusecikyUloha, sitKrychleUloha, krychleUloha,
  ]),
];
