import type { Uloha } from '../../mise/typy.ts';
import { cislo, Z, type Nahoda } from './pomocnici.ts';

// Velka cisla ve dvou krocich podle nahradniho zdroje (Matyskova
// matematika 4. rocnik: 1. dil obor 0-10 000, 2. dil obor
// 0-1 000 000) a RVP: radova hodnota, rozklad, sousedi,
// porovnavani, rady, pametne i pisemne pocitani, zaokrouhlovani
// a odhady. SK: 2. cyklus, prirodzena cisla, rovnaky obor.

const RADY = [
  'jednotky', 'desitky', 'stovky', 'tisice',
  'desetitisice', 'stotisice',
] as const;

function cisloSRady(nahoda: Nahoda, max: number): number {
  const min = max >= 1000000 ? 10000 : 1000;
  return nahoda.cele(min, max - 1);
}

// Kolik jednotek/desitek/stovek/tisicu... cislo ma (radova hodnota).
export function radovaHodnotaVelka(
  nahoda: Nahoda, miseId: string, max: number,
): Uloha {
  const n = cisloSRady(nahoda, max);
  const pocetRadu = String(n).length;
  const radIndex = nahoda.cele(0, pocetRadu - 1);
  const rad = RADY[radIndex];
  const vysledek = Math.floor(n / 10 ** radIndex) % 10;
  const ostatni = RADY.slice(0, pocetRadu)
    .map((_, i) => Math.floor(n / 10 ** i) % 10)
    .filter((x) => x !== vysledek);
  return cislo(nahoda, Z(miseId, max > 10000 ? 'vyprava-cisla-milion' : 'vyprava-cisla-10000',
    `zadani.v4.rad.${rad}`, 'velka', 'vysvetleni.v4.rad'),
  { a: n, n, vysledek },
  { typ: 'velkeCislo', hodnota: n },
  { operace: 'pocet', a: vysledek, b: 0, vysledek }, 12, ostatni);
}

// Rozklad velkeho cisla: chybejici cast podle radu.
export function rozkladVelkeho(
  nahoda: Nahoda, miseId: string, max: number,
): Uloha {
  const n = cisloSRady(nahoda, max);
  const pocetRadu = String(n).length;
  let radIndex = nahoda.cele(1, pocetRadu - 1);
  if (Math.floor(n / 10 ** radIndex) % 10 === 0) radIndex = pocetRadu - 1;
  const rad = RADY[radIndex];
  const cislice = Math.floor(n / 10 ** radIndex) % 10;
  const vysledek = cislice * 10 ** radIndex;
  return cislo(nahoda, Z(miseId, max > 10000 ? 'vyprava-cisla-milion' : 'vyprava-cisla-10000',
    `zadani.v4.rozklad.${rad}`, 'velka', 'vysvetleni.v4.rozklad'),
  { a: n, n, vysledek },
  { typ: 'velkeCislo', hodnota: n },
  { operace: 'rozklad', a: n - vysledek, b: vysledek, vysledek }, max,
  [cislice, vysledek * 10, vysledek / 10]);
}

// Soused velkeho cisla (hned pred / hned za), i pres rad.
export function sousedVelkeho(
  nahoda: Nahoda, miseId: string, max: number, smer: 'pred' | 'za',
): Uloha {
  const zaklad = nahoda.vyber([1000, 10000, 100000].filter((x) => x < max));
  const a = nahoda.dalsi() < 0.5
    ? zaklad + nahoda.cele(-2, 2)
    : cisloSRady(nahoda, max);
  const vysledek = smer === 'za' ? a + 1 : a - 1;
  return cislo(nahoda, Z(miseId, max > 10000 ? 'vyprava-cisla-milion' : 'vyprava-cisla-10000',
    `zadani.v4.soused.${smer}`, 'velka', `vysvetleni.v4.soused.${smer}`),
  { a, vysledek },
  { typ: 'osa', min: a - 2, max: a + 2, krok: 1, oznacene: [a] },
  { operace: 'pocet', a, b: smer === 'za' ? 1 : -1, vysledek }, max,
  [a, a + 10, a - 10, a + 100]);
}

// Porovnani dvou velkych cisel (ktere je vetsi / mensi).
export function porovnaniVelkych(
  nahoda: Nahoda, miseId: string, max: number, hleda: 'vetsi' | 'mensi',
): Uloha {
  let a = cisloSRady(nahoda, max);
  let b = cisloSRady(nahoda, max);
  if (nahoda.dalsi() < 0.5) {
    // Blizka cisla: lisi se jen v nizsim radu.
    b = a + nahoda.vyber([-1000, -100, -10, 10, 100, 1000]);
    if (b < 100 || b >= max) b = a + 100;
  }
  if (a === b) b += 7;
  if (nahoda.dalsi() < 0.5) [a, b] = [b, a];
  const vysledek = hleda === 'vetsi' ? Math.max(a, b) : Math.min(a, b);
  return cislo(nahoda, Z(miseId, 'vyprava-porovnavani-velkych',
    `zadani.v4.porovnani.${hleda}`, 'porovnani', `vysvetleni.v4.porovnani.${hleda}`),
  { a, b, vysledek }, { typ: 'zadny' },
  { operace: 'porovnani', a, b, vysledek }, max,
  [hleda === 'vetsi' ? Math.min(a, b) : Math.max(a, b)]);
}

// Ciselna rada s velkym krokem (po stovkach/tisicich...).
export function radaVelkych(
  nahoda: Nahoda, miseId: string, max: number,
): Uloha {
  const krok = nahoda.vyber(max > 10000
    ? [100, 250, 500, 1000, 5000, 10000, 25000, 100000]
    : [10, 20, 25, 50, 100, 250, 500, 1000]);
  const startMax = max - krok * 4;
  const a = Math.max(krok,
    Math.floor(nahoda.cele(krok, Math.max(krok + 1, startMax)) / krok) * krok);
  const b = a + krok;
  const c = a + 2 * krok;
  const vysledek = a + 3 * krok;
  return cislo(nahoda, Z(miseId, 'vyprava-porovnavani-velkych',
    'zadani.v4.rada', 'rada', 'vysvetleni.v4.rada'),
  { a, b, c, krok, vysledek }, { typ: 'zadny' },
  { operace: 'logika', a, b: krok, c, vysledek }, max,
  [vysledek + krok, vysledek - krok, c, vysledek + 1]);
}

// Pametne scitani a odcitani velkych cisel (po tisicich/stovkach).
export function pocitaniVelke(
  nahoda: Nahoda, miseId: string, max: number, operace: 'plus' | 'minus',
): Uloha {
  const jednotka = nahoda.vyber(max > 10000 ? [100, 1000, 10000] : [10, 100, 1000]);
  const strop = Math.floor((max - jednotka) / jednotka);
  let a = nahoda.cele(2, strop) * jednotka;
  let b = nahoda.cele(1, Math.max(2, Math.floor(strop / 2))) * jednotka;
  if (operace === 'plus' && a + b >= max) b = Math.max(jednotka, max - a - jednotka);
  if (operace === 'minus' && b >= a) [a, b] = [b + jednotka, a];
  const vysledek = operace === 'plus' ? a + b : a - b;
  return cislo(nahoda, Z(miseId, max > 10000 ? 'vyprava-pocitani-milion' : 'vyprava-pocitani-10000',
    `zadani.v4.pocitani.${operace}`, 'pocitani', `vysvetleni.v4.pocitani.${operace}`),
  { a, b, vysledek }, { typ: 'zadny' },
  { operace, a, b, vysledek }, max,
  [operace === 'plus' ? Math.abs(a - b) : a + b, vysledek + jednotka, vysledek - jednotka]);
}

// Pisemne scitani a odcitani velkych cisel pod sebou.
export function pisemneVelke(
  nahoda: Nahoda, miseId: string, max: number, operace: 'plus' | 'minus',
): Uloha {
  const min = max >= 1000000 ? 10000 : 1000;
  let a = nahoda.cele(min, max - 1000);
  let b = nahoda.cele(Math.floor(min / 2), max - 1000);
  if (operace === 'plus' && a + b >= max) b = Math.max(100, max - a - nahoda.cele(1, 999));
  if (operace === 'minus' && b >= a) [a, b] = [b, a - 1];
  const vysledek = operace === 'plus' ? a + b : a - b;
  return cislo(nahoda, Z(miseId, max > 10000 ? 'vyprava-pocitani-milion' : 'vyprava-pocitani-10000',
    `zadani.v4.pisemne.${operace}`, 'pisemne', `vysvetleni.v4.pisemne.${operace}`),
  { a, b, vysledek },
  { typ: 'pisemne', a, b, operace },
  { operace, a, b, vysledek }, max,
  [vysledek + 100, vysledek - 100, vysledek + 10, vysledek - 10]);
}

// Zaokrouhleni na stovky/tisice/desetitisice.
export function zaokrouhleniVelke(
  nahoda: Nahoda, miseId: string, na: number,
): Uloha {
  const max = na >= 10000 ? 999999 : na >= 1000 ? 99999 : 9999;
  let a = nahoda.cele(na * 2, max);
  if (a % na === 0) a += Math.floor(na / 3);
  const vysledek = Math.round(a / na) * na;
  const dolu = Math.floor(a / na) * na;
  const nahoru = dolu + na;
  const klic = na === 100 ? 'stovky' : na === 1000 ? 'tisice' : 'desetitisice';
  return cislo(nahoda, Z(miseId, 'vyprava-zaokrouhlovani-odhad',
    `zadani.v4.zaokr.${klic}`, 'zaokr', `vysvetleni.v4.zaokr.${klic}`),
  { a, vysledek },
  { typ: 'osa', min: dolu, max: nahoru, krok: na / 2, oznacene: [a] },
  { operace: 'zaokrouhleni', a, b: na, vysledek }, 1000000,
  [dolu, nahoru]);
}

// Odhad souctu: zaokrouhli scitance a secti (asi kolik).
export function odhadSouctu(nahoda: Nahoda, miseId: string): Uloha {
  const a = nahoda.cele(1200, 48000);
  const b = nahoda.cele(1100, 39000);
  const za = Math.round(a / 1000) * 1000;
  const zb = Math.round(b / 1000) * 1000;
  const vysledek = za + zb;
  return cislo(nahoda, Z(miseId, 'vyprava-zaokrouhlovani-odhad',
    'zadani.v4.odhad.soucet', 'odhad', 'vysvetleni.v4.odhad.soucet'),
  { a, b, mezivysledek: za, c: zb, vysledek }, { typ: 'zadny' },
  { operace: 'zaokrouhleni', a: za, b: zb, c: 1000, vysledek }, 100000,
  [a + b, vysledek + 1000, vysledek - 1000]);
}

// Odhad soucinu: zaokrouhli cinitele (asi kolik).
export function odhadSoucinu(nahoda: Nahoda, miseId: string): Uloha {
  const a = nahoda.cele(180, 880);
  const b = nahoda.cele(3, 9);
  const za = Math.round(a / 100) * 100;
  const vysledek = za * b;
  return cislo(nahoda, Z(miseId, 'vyprava-zaokrouhlovani-odhad',
    'zadani.v4.odhad.soucin', 'odhad', 'vysvetleni.v4.odhad.soucin'),
  { a, b, mezivysledek: za, vysledek }, { typ: 'zadny' },
  { operace: 'zaokrouhleni', a: za, b, c: 100, vysledek }, 10000,
  [a * b, vysledek + 100, vysledek - 100]);
}
