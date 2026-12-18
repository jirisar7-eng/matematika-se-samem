import type { Moznost, Uloha } from '../../mise/typy.ts';
import { cislo, vyber, Z, type Nahoda } from './pomocnici.ts';

// Jednotky a prevody, obvod a obsah, uhly propedeuticky,
// rovnobezky a kolmice, osova soumernost ve ctvercove siti
// a trojuhelnikova nerovnost (Didaktis Matematika pro zivot 4:
// trojuhelnikova nerovnost overena z ukazek nakladatele,
// kapitola 02; zbytek podle Matyskove matematiky, RVP a SK
// 2. cyklu: obvod a obsah, konstrukcni ulohy, osova soumernost).

// Prevody jednotek delky, hmotnosti, objemu a casu.
export function jednotkyUloha(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const druhy = [
    { klic: 'kmM', nasobek: 1000 },
    { klic: 'mCm', nasobek: 100 },
    { klic: 'cmMm', nasobek: 10 },
    { klic: 'tKg', nasobek: 1000 },
    { klic: 'kgG', nasobek: 1000 },
    { klic: 'hlL', nasobek: 100 },
    { klic: 'lMl', nasobek: 1000 },
    { klic: 'hodMin', nasobek: 60 },
  ] as const;
  const druh = druhy[varianta % druhy.length];
  if (varianta % 2 === 0) {
    const a = nahoda.cele(2, druh.nasobek === 1000 ? 90 : 400);
    const vysledek = a * druh.nasobek;
    return cislo(nahoda, Z(miseId, 'vyprava-jednotky',
      `zadani.v4.jednotky.${druh.klic}`, 'jednotky', `vysvetleni.v4.jednotky.${druh.klic}`),
    { a, vysledek }, { typ: 'zadny' },
    { operace: 'jednotky', a, b: druh.nasobek, vysledek }, 100000,
    [a * 10, vysledek + druh.nasobek]);
  }
  const vysledek = nahoda.cele(2, druh.nasobek === 1000 ? 90 : 400);
  const a = vysledek * druh.nasobek;
  // Vysvetleni musi mit vlastni Zpet sablonu: dopredna by tvrdila
  // opacny prevod (a je v mensi jednotce, vysledek ve vetsi).
  return cislo(nahoda, Z(miseId, 'vyprava-jednotky',
    `zadani.v4.jednotky.${druh.klic}Zpet`, 'jednotky', `vysvetleni.v4.jednotky.${druh.klic}Zpet`),
  { a, vysledek }, { typ: 'zadny' },
  { operace: 'jednotky', a, b: druh.nasobek, vysledek }, 100000,
  [vysledek * 10, vysledek + 10]);
}

// Obvod obdelniku, ctverce a trojuhelnika (zahrada, stan...).
export function obvodUloha(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  if (varianta % 3 === 2) {
    const a = nahoda.cele(6, 30);
    const b = nahoda.cele(6, 30);
    const c = nahoda.cele(Math.abs(a - b) + 1, a + b - 1);
    const vysledek = a + b + c;
    return cislo(nahoda, Z(miseId, 'vyprava-obvod',
      'zadani.v4.obvod.trojuhelnik', 'obvod', 'vysvetleni.v4.obvod.trojuhelnik'),
    { a, b, c, vysledek },
    { typ: 'trojuhelnikStrany', strany: [a, b, c] },
    { operace: 'obvod', a, b, c, vysledek }, 200,
    [a + b, vysledek + 2]);
  }
  const ctverec = varianta % 3 === 1;
  const a = nahoda.cele(4, 60);
  const b = ctverec ? a : nahoda.cele(3, 50);
  const vysledek = 2 * (a + b);
  return cislo(nahoda, Z(miseId, 'vyprava-obvod',
    ctverec ? 'zadani.v4.obvod.ctverec' : 'zadani.v4.obvod.obdelnik',
    'obvod', ctverec ? 'vysvetleni.v4.obvod.ctverec' : 'vysvetleni.v4.obvod.obdelnik'),
  { a, b, vysledek },
  { typ: 'obvod', sirka: a, vyska: b, jednotka: 'm' },
  { operace: 'obvod', a, b, vysledek }, 300,
  [a * b, a + b, vysledek + 2]);
}

// Obsah obdelniku a ctverce: sit i vypocet stran.
export function obsahUloha(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  if (varianta % 3 === 0) {
    const a = nahoda.cele(3, 9);
    const b = nahoda.cele(3, 8);
    const vysledek = a * b;
    return cislo(nahoda, Z(miseId, 'vyprava-obsah',
      'zadani.v4.obsah.sit', 'obsah', 'vysvetleni.v4.obsah.sit'),
    { a, b, vysledek },
    { typ: 'plocha', sirka: a, vyska: b, jednotka: 'm²' },
    { operace: 'plocha', a, b, vysledek }, 200,
    [2 * (a + b), vysledek + a]);
  }
  const ctverec = varianta % 3 === 2;
  const a = nahoda.cele(6, 60);
  const b = ctverec ? a : nahoda.cele(4, 50);
  const vysledek = a * b;
  return cislo(nahoda, Z(miseId, 'vyprava-obsah',
    ctverec ? 'zadani.v4.obsah.ctverec' : 'zadani.v4.obsah.obdelnik',
    'obsah', ctverec ? 'vysvetleni.v4.obsah.ctverec' : 'vysvetleni.v4.obsah.obdelnik'),
  { a, b, vysledek },
  { typ: 'obvod', sirka: a, vyska: b, jednotka: 'm' },
  { operace: 'plocha', a, b, vysledek }, 5000,
  [2 * (a + b), vysledek + a]);
}

// Uhly propedeuticky: ostry/pravy/tupy, porovnani, pravy uhel.
export function uhelUloha(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  if (varianta % 3 === 0) {
    const druh = nahoda.vyber(['ostry', 'pravy', 'tupy'] as const);
    const stupne = druh === 'pravy' ? 90
      : druh === 'ostry' ? nahoda.cele(20, 80)
        : nahoda.cele(100, 160);
    const moznosti: Moznost[] = (['ostry', 'pravy', 'tupy'] as const).map((d) => ({
      id: `uhel-${d}`, textKlic: `moznost.v4.uhel.${d}`,
    }));
    return vyber(nahoda, Z(miseId, 'vyprava-uhly-primky',
      'zadani.v4.uhel.druh', 'uhel', `vysvetleni.v4.uhel.${druh}`),
    { a: stupne, vysledek: stupne },
    { typ: 'uhly', uhly: [stupne] },
    { operace: 'geometrie', a: stupne, b: 0, vysledek: stupne },
    moznosti, `uhel-${druh}`);
  }
  if (varianta % 3 === 1) {
    let a = nahoda.cele(20, 160);
    let b = nahoda.cele(20, 160);
    if (Math.abs(a - b) < 15) b = a + (a < 90 ? 40 : -40);
    const prvniVetsi = a > b;
    const moznosti: Moznost[] = [
      { id: 'uhel-prvni', textKlic: 'moznost.v4.uhel.prvni' },
      { id: 'uhel-druhy', textKlic: 'moznost.v4.uhel.druhy' },
    ];
    return vyber(nahoda, Z(miseId, 'vyprava-uhly-primky',
      'zadani.v4.uhel.vetsi', 'uhel', 'vysvetleni.v4.uhel.vetsi'),
    { a, b, vysledek: Math.max(a, b) },
    { typ: 'uhly', uhly: [a, b] },
    { operace: 'geometrie', a, b, vysledek: Math.max(a, b) },
    moznosti, prvniVetsi ? 'uhel-prvni' : 'uhel-druhy');
  }
  const a = nahoda.cele(2, 8);
  const vysledek = a * 90;
  return cislo(nahoda, Z(miseId, 'vyprava-uhly-primky',
    'zadani.v4.uhel.prave', 'uhel', 'vysvetleni.v4.uhel.prave'),
  { a, vysledek },
  { typ: 'uhly', uhly: [90] },
  { operace: 'geometrie', a, b: 90, vysledek }, 1000,
  [a * 60, vysledek + 90]);
}

// Rovnobezky a kolmice: poznani dvojice primek.
export function primkyUloha(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const druh = (['rovnobezky', 'kolmice', 'ruzne'] as const)[varianta % 3];
  const moznosti: Moznost[] = (['rovnobezky', 'kolmice', 'ruzne'] as const).map((d) => ({
    id: `primky-${d}`, textKlic: `moznost.v4.primky.${d}`,
  }));
  return vyber(nahoda, Z(miseId, 'vyprava-uhly-primky',
    'zadani.v4.primky.druh', 'primky', `vysvetleni.v4.primky.${druh}`),
  { vysledek: 0 },
  { typ: 'primky', druh },
  { operace: 'geometrie', a: 0, b: 0, vysledek: 0 },
  moznosti, `primky-${druh}`);
}

// Osova soumernost ve ctvercove siti: kolik bunek doplnit.
export function soumernostUloha(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const sirka = 8;
  const vyska = nahoda.cele(4, 6);
  const pocet = nahoda.cele(3, 8);
  const bunky: Array<[number, number]> = [];
  const pouzite = new Set<string>();
  while (bunky.length < pocet) {
    const x = nahoda.cele(0, sirka / 2 - 1);
    const y = nahoda.cele(0, vyska - 1);
    const klic = `${x},${y}`;
    if (!pouzite.has(klic)) {
      pouzite.add(klic);
      bunky.push([x, y]);
    }
  }
  if (varianta % 2 === 0) {
    return cislo(nahoda, Z(miseId, 'vyprava-soumernost-trojuhelnik',
      'zadani.v4.soumernost.doplnit', 'soumernost', 'vysvetleni.v4.soumernost'),
    { a: pocet, vysledek: pocet },
    { typ: 'soumernost', sirka, vyska, bunky },
    { operace: 'geometrie', a: pocet, b: 0, vysledek: pocet }, 30,
    [pocet * 2, pocet + 1]);
  }
  const vysledek = pocet * 2;
  return cislo(nahoda, Z(miseId, 'vyprava-soumernost-trojuhelnik',
    'zadani.v4.soumernost.celkem', 'soumernost', 'vysvetleni.v4.soumernost'),
  { a: pocet, vysledek },
  { typ: 'soumernost', sirka, vyska, bunky },
  { operace: 'geometrie', a: pocet, b: 2, vysledek }, 40,
  [pocet, vysledek + 2]);
}

// Trojuhelnikova nerovnost: pujde trojuhelnik sestrojit?
export function trojuhelnikUloha(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  if (varianta % 3 === 2) {
    // Nejdelsi cela strana pri danych dvou stranach.
    const a = nahoda.cele(4, 20);
    const b = nahoda.cele(4, 20);
    const vysledek = a + b - 1;
    return cislo(nahoda, Z(miseId, 'vyprava-soumernost-trojuhelnik',
      'zadani.v4.trojuhelnik.nejdelsi', 'trojuhelnik', 'vysvetleni.v4.trojuhelnik.nejdelsi'),
    { a, b, vysledek },
    // Treti strana je hledana: jeji popisek se nekresli.
    { typ: 'trojuhelnikStrany', strany: [a, b, vysledek], skrytaStrana: 2 },
    { operace: 'geometrie', a, b, vysledek }, 60,
    [a + b, Math.abs(a - b) + 1]);
  }
  const a = nahoda.cele(4, 18);
  const b = nahoda.cele(4, 18);
  const pujde = varianta % 3 === 0;
  const c = pujde
    ? nahoda.cele(Math.abs(a - b) + 1, a + b - 1)
    : a + b + nahoda.cele(0, 8);
  const moznosti: Moznost[] = [
    { id: 'trojuhelnik-ano', textKlic: 'moznost.v4.ano' },
    { id: 'trojuhelnik-ne', textKlic: 'moznost.v4.ne' },
  ];
  return vyber(nahoda, Z(miseId, 'vyprava-soumernost-trojuhelnik',
    'zadani.v4.trojuhelnik.pujde', 'trojuhelnik',
    pujde ? 'vysvetleni.v4.trojuhelnik.ano' : 'vysvetleni.v4.trojuhelnik.ne'),
  { a, b, c, mezivysledek: a + b, vysledek: pujde ? 1 : 0 },
  { typ: 'trojuhelnikStrany', strany: [a, b, c] },
  { operace: 'geometrie', a, b, c, vysledek: pujde ? 1 : 0 },
  moznosti, pujde ? 'trojuhelnik-ano' : 'trojuhelnik-ne');
}
