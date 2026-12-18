import type { Jazyk } from '../../jadro/typy.ts';
import { VZOROVE_POCASI, type Pocasi } from '../../data/pocasi.ts';
import type { Moznost, Uloha } from '../../mise/typy.ts';
import { cislo, vyber, Z, type Nahoda } from './pomocnici.ts';

// Zlomky (Didaktis Matematika pro zivot 4: zlomky overene
// z ukazek nakladatele, kapitola 02), tabulky a grafy pocasi,
// aritmeticky prumer, rimske cislice, zaporna cisla propedeuticky
// na teplote a penize. Pocasi: data z modulu src/data/pocasi.ts
// (Open-Meteo, Praha, bez polohy ditete); generator misi je
// deterministicky ze seedu, proto pouziva vzorova data modulu
// (offline fallback) a ulohyZPocasi umi stejny tvar z zivych dat.
// SK: eura a centy, citatel/menovatel, 2. cyklus.

// Moznosti zlomku bez duplicit (napr. doplneni poloviny do celku).
function zlomekMoznosti(kandidati: Array<[number, number]>): Moznost[] {
  const videne = new Set<string>();
  const moznosti: Moznost[] = [];
  for (const [a, b] of kandidati) {
    const id = `zlomek-${a}-${b}`;
    if (a >= 1 && b >= 2 && !videne.has(id) && moznosti.length < 4) {
      videne.add(id);
      moznosti.push(zlomekMoznost(a, b));
    }
  }
  return moznosti;
}

function zlomekMoznost(a: number, b: number): Moznost {
  return {
    id: `zlomek-${a}-${b}`, textKlic: 'moznost.v4.zlomek',
    parametry: { a, b },
  };
}

// Zlomek jako cast celku: zapis, cast z mnozstvi, doplneni.
export function zlomekCast(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const jmenovatel = nahoda.vyber([2, 3, 4, 5, 6, 8, 10, 12]);
  const citatel = nahoda.cele(1, jmenovatel - 1);
  if (varianta % 3 === 0) {
    const moznosti = zlomekMoznosti([
      [citatel, jmenovatel],
      [jmenovatel, citatel],
      [citatel, jmenovatel + 1],
      [citatel + 1, jmenovatel],
      [citatel, jmenovatel + 2],
    ]);
    return vyber(nahoda, Z(miseId, 'vyprava-zlomky-cast',
      'zadani.v4.zlomek.zapis', 'zlomek', 'vysvetleni.v4.zlomek.zapis'),
    { a: citatel, b: jmenovatel, vysledek: citatel },
    { typ: 'cast', celkem: jmenovatel, zvyrazneno: citatel },
    { operace: 'zlomek', a: citatel, b: jmenovatel, vysledek: citatel },
    moznosti, `zlomek-${citatel}-${jmenovatel}`);
  }
  if (varianta % 3 === 1) {
    const dil = nahoda.cele(2, 30);
    const a = jmenovatel * dil;
    const vysledek = citatel * dil;
    return cislo(nahoda, Z(miseId, 'vyprava-zlomky-cast',
      'zadani.v4.zlomek.mnozstvi', 'zlomek', 'vysvetleni.v4.zlomek.mnozstvi'),
    { a, b: jmenovatel, c: citatel, mezivysledek: dil, vysledek },
    { typ: 'cast', celkem: jmenovatel, zvyrazneno: citatel },
    { operace: 'zlomek', a, b: jmenovatel, c: citatel, vysledek }, 1000,
    [dil, a - vysledek]);
  }
  const vysledek = jmenovatel - citatel;
  return cislo(nahoda, Z(miseId, 'vyprava-zlomky-cast',
    'zadani.v4.zlomek.doplneni', 'zlomek', 'vysvetleni.v4.zlomek.doplneni'),
  { a: citatel, b: jmenovatel, vysledek },
  { typ: 'cast', celkem: jmenovatel, zvyrazneno: citatel },
  { operace: 'zlomek', a: citatel, b: jmenovatel, vysledek }, 20,
  [citatel, jmenovatel]);
}

// Porovnavani zlomku: stejny jmenovatel, stejny citatel.
export function zlomekPorovnani(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  let a: number; let b: number; let c: number; let d: number;
  if (varianta % 2 === 0) {
    b = nahoda.vyber([4, 5, 6, 8, 10, 12]);
    d = b;
    a = nahoda.cele(1, b - 1);
    c = nahoda.cele(1, b - 1);
    if (c === a) c = c < b - 1 ? c + 1 : c - 1;
  } else {
    a = nahoda.cele(1, 5);
    c = a;
    b = nahoda.cele(a + 1, 12);
    d = nahoda.cele(a + 1, 12);
    if (d === b) d = d < 12 ? d + 1 : d - 1;
  }
  const prvniVetsi = a * d > c * b;
  const moznosti: Moznost[] = [
    zlomekMoznost(a, b),
    zlomekMoznost(c, d),
  ];
  return vyber(nahoda, Z(miseId, 'vyprava-zlomky-porovnani',
    'zadani.v4.zlomek.porovnani', 'zlomekPorovnani', 'vysvetleni.v4.zlomek.porovnani'),
  {
    a, b, c, d,
    vysledek: prvniVetsi ? a : c,
    mezivysledek: prvniVetsi ? b : d,
  },
  { typ: 'zlomkyDva', a, b, c, d },
  {
    operace: 'zlomek', a, b, c,
    vysledek: prvniVetsi ? 1 : 2,
  },
  moznosti, prvniVetsi ? `zlomek-${a}-${b}` : `zlomek-${c}-${d}`);
}

// Scitani zlomku se stejnym jmenovatelem (propedeuticky)
// a doplneni do celku.
export function zlomekScitani(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const b = nahoda.vyber([4, 5, 6, 8, 10, 12]);
  if (varianta % 3 === 2) {
    const a = nahoda.cele(1, b - 1);
    const vysledek = b - a;
    const moznosti = zlomekMoznosti([
      [vysledek, b],
      [a, b],
      [vysledek, b + 1],
      [vysledek + 1, b],
      [vysledek, b + 2],
    ]);
    return vyber(nahoda, Z(miseId, 'vyprava-zlomky-scitani',
      'zadani.v4.zlomek.doplnCelek', 'zlomekScitani', 'vysvetleni.v4.zlomek.doplnCelek'),
    { a, b, c: vysledek, vysledek },
    { typ: 'cast', celkem: b, zvyrazneno: a },
    { operace: 'zlomek', a, b, vysledek },
    moznosti, `zlomek-${vysledek}-${b}`);
  }
  const a = nahoda.cele(1, b - 2);
  const c = nahoda.cele(1, b - a - 1);
  const soucet = a + c;
  const moznosti = zlomekMoznosti([
    [soucet, b],
    [soucet, b + b],
    [Math.abs(a - c) || 1, b],
    [soucet + 1, b],
    [soucet, b + 1],
  ]);
  return vyber(nahoda, Z(miseId, 'vyprava-zlomky-scitani',
    varianta % 3 === 0 ? 'zadani.v4.zlomek.scitani' : 'zadani.v4.zlomek.scitaniPribeh',
    'zlomekScitani', 'vysvetleni.v4.zlomek.scitani'),
  { a, b, c, vysledek: soucet },
  { typ: 'zlomkyDva', a, b, c, d: b },
  { operace: 'zlomek', a, b, c, vysledek: soucet },
  moznosti, `zlomek-${soucet}-${b}`);
}

function hodnotyDnu(nahoda: Nahoda, max = 30): number[] {
  return [0, 1, 2, 3].map(() => nahoda.cele(2, max));
}

// Tabulka: cteni, nejvetsi hodnota, soucet, rozdil.
export function tabulkaUloha(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const hodnoty = hodnotyDnu(nahoda);
  const [a, b, c, d] = hodnoty;
  const parametry = { a, b, c, d };
  if (varianta % 4 === 0) {
    const den = nahoda.cele(1, 4);
    const vysledek = hodnoty[den - 1];
    return cislo(nahoda, Z(miseId, 'vyprava-tabulky',
      'zadani.v4.tabulka.cteni', 'tabulka', 'vysvetleni.v4.tabulka.cteni'),
    { ...parametry, mezivysledek: den, vysledek },
    { typ: 'tabulka', hodnoty },
    { operace: 'data', a: den, b: 0, vysledek }, 40,
    hodnoty.filter((h) => h !== vysledek));
  }
  if (varianta % 4 === 1) {
    const vysledek = Math.max(...hodnoty);
    return cislo(nahoda, Z(miseId, 'vyprava-tabulky',
      'zadani.v4.tabulka.max', 'tabulka', 'vysvetleni.v4.tabulka.max'),
    { ...parametry, vysledek },
    { typ: 'tabulka', hodnoty },
    { operace: 'data', a: vysledek, b: 1, vysledek }, 40,
    hodnoty.filter((h) => h !== vysledek));
  }
  if (varianta % 4 === 2) {
    const vysledek = a + b + c + d;
    return cislo(nahoda, Z(miseId, 'vyprava-tabulky',
      'zadani.v4.tabulka.soucet', 'tabulka', 'vysvetleni.v4.tabulka.soucet'),
    { ...parametry, vysledek },
    { typ: 'tabulka', hodnoty },
    { operace: 'data', a, b, c, vysledek }, 200,
    [vysledek - d, vysledek + 10]);
  }
  const vysledek = Math.max(...hodnoty) - Math.min(...hodnoty);
  return cislo(nahoda, Z(miseId, 'vyprava-tabulky',
    'zadani.v4.tabulka.rozdil', 'tabulka', 'vysvetleni.v4.tabulka.rozdil'),
  { ...parametry, mezivysledek: Math.max(...hodnoty), vysledek },
  { typ: 'tabulka', hodnoty },
  { operace: 'data', a: Math.max(...hodnoty), b: Math.min(...hodnoty), vysledek }, 40,
  [Math.max(...hodnoty), Math.min(...hodnoty)]);
}

// Sloupcovy graf: cteni sloupce, porovnani, soucet dvou, rozdil.
export function grafUloha(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const hodnoty = hodnotyDnu(nahoda, 24);
  if (varianta % 4 === 1) {
    // Jednoznacny nejvyssi sloupec pro ulohu na den.
    const maxIndex = hodnoty.indexOf(Math.max(...hodnoty));
    hodnoty[maxIndex] = 24;
    for (let i = 0; i < hodnoty.length; i++) {
      if (i !== maxIndex && hodnoty[i] >= 24) hodnoty[i] = 23;
    }
  }
  const [a, b, c, d] = hodnoty;
  const parametry = { a, b, c, d };
  if (varianta % 4 === 0) {
    const den = nahoda.cele(1, 4);
    const vysledek = hodnoty[den - 1];
    return cislo(nahoda, Z(miseId, 'vyprava-grafy',
      'zadani.v4.graf.cteni', 'graf', 'vysvetleni.v4.graf.cteni'),
    { ...parametry, mezivysledek: den, vysledek },
    { typ: 'graf', hodnoty },
    { operace: 'data', a: den, b: 0, vysledek }, 40,
    hodnoty.filter((h) => h !== vysledek));
  }
  if (varianta % 4 === 1) {
    const vysledek = Math.max(...hodnoty);
    const den = hodnoty.indexOf(vysledek) + 1;
    return cislo(nahoda, Z(miseId, 'vyprava-grafy',
      'zadani.v4.graf.maxDen', 'graf', 'vysvetleni.v4.graf.maxDen'),
    { ...parametry, mezivysledek: vysledek, vysledek: den },
    { typ: 'graf', hodnoty },
    { operace: 'data', a: vysledek, b: 2, vysledek: den }, 10,
    [1, 2, 3, 4].filter((x) => x !== den));
  }
  if (varianta % 4 === 2) {
    const vysledek = a + c;
    return cislo(nahoda, Z(miseId, 'vyprava-grafy',
      'zadani.v4.graf.soucet', 'graf', 'vysvetleni.v4.graf.soucet'),
    { ...parametry, vysledek },
    { typ: 'graf', hodnoty },
    { operace: 'data', a, b: c, vysledek }, 80,
    [b + d, vysledek + 2]);
  }
  const vysledek = Math.abs(b - d);
  return cislo(nahoda, Z(miseId, 'vyprava-grafy',
    'zadani.v4.graf.rozdil', 'graf', 'vysvetleni.v4.graf.rozdil'),
  { ...parametry, vysledek },
  { typ: 'graf', hodnoty },
  { operace: 'data', a: Math.max(b, d), b: Math.min(b, d), vysledek }, 40,
  [b + d, Math.max(b, d)]);
}

// Aritmeticky prumer (az ke konci rocniku podle zdroje).
export function prumerUloha(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const pocet = varianta % 2 === 0 ? 3 : 4;
  const prumer = nahoda.cele(4, 30);
  const odchylky = pocet === 3
    ? [nahoda.cele(-3, 3), nahoda.cele(-3, 3)]
    : [nahoda.cele(-4, 4), nahoda.cele(-4, 4), nahoda.cele(-4, 4)];
  const hodnoty = odchylky.map((o) => prumer + o);
  hodnoty.push(prumer * pocet - hodnoty.reduce((s, x) => s + x, 0));
  if (hodnoty.some((h) => h < 0 || h > 60)) {
    return prumerUloha(nahoda, miseId, varianta + 1);
  }
  const [a, b, c, d] = [...hodnoty, 0];
  return cislo(nahoda, Z(miseId, 'vyprava-rovnice-prumer',
    pocet === 3 ? 'zadani.v4.prumer.tri' : 'zadani.v4.prumer.ctyri',
    'prumer', 'vysvetleni.v4.prumer'),
  { a, b, c, d, mezivysledek: prumer * pocet, vysledek: prumer },
  { typ: 'graf', hodnoty },
  { operace: 'prumer', a: prumer * pocet, b: pocet, vysledek: prumer }, 60,
  [Math.max(...hodnoty), Math.min(...hodnoty)]);
}

// Rimske cislice I, V, X, L, C, D, M.
export function naRimske(n: number): string {
  const tabulka: Array<[number, string]> = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let zbytek = n;
  let vysledek = '';
  for (const [hodnota, znak] of tabulka) {
    while (zbytek >= hodnota) {
      vysledek += znak;
      zbytek -= hodnota;
    }
  }
  return vysledek;
}

export function rimskeUloha(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const n = nahoda.cele(2, 1999);
  if (varianta % 2 === 0) {
    // Rimske -> cislo: zapis nese vizual, moznosti jsou cisla.
    const kandidati = [n, n + 10, n - 1, n + 100]
      .filter((x, i, arr) => x > 0 && arr.indexOf(x) === i);
    const moznosti: Moznost[] = kandidati
      .map((x) => ({ id: `cislo-${x}`, hodnota: x }));
    return vyber(nahoda, Z(miseId, 'vyprava-rimske',
      'zadani.v4.rimske.cteni', 'rimske', 'vysvetleni.v4.rimske.cteni'),
    { a: n, vysledek: n },
    { typ: 'rimske', zapis: naRimske(n) },
    { operace: 'rimske', a: n, b: 0, vysledek: n },
    moznosti, `cislo-${n}`);
  }
  const kandidati = [n, n + 1, n + 10, n - 10].filter((x) => x > 0);
  const moznosti: Moznost[] = [...new Set(kandidati)].map((x) => ({
    id: `rimske-${x}`, popisek: naRimske(x),
  }));
  return vyber(nahoda, Z(miseId, 'vyprava-rimske',
    'zadani.v4.rimske.zapis', 'rimske', 'vysvetleni.v4.rimske.zapis'),
  { a: n, vysledek: n },
  { typ: 'velkeCislo', hodnota: n },
  { operace: 'rimske', a: n, b: 1, vysledek: n },
  moznosti, `rimske-${n}`);
}

// Zaporna cisla propedeuticky: teplota, porovnani, rozdil pres nulu.
function cislaMoznosti(
  nahoda: Nahoda, spravna: number, kandidati: number[],
): Moznost[] {
  const hodnoty = [spravna];
  for (const k of kandidati) {
    if (hodnoty.length >= 4) break;
    if (!hodnoty.includes(k)) hodnoty.push(k);
  }
  for (let k = spravna + 1; hodnoty.length < 4; k++) {
    if (!hodnoty.includes(k)) hodnoty.push(k);
  }
  return nahoda.zamichej(hodnoty.map((h) => ({ id: `cislo-${h}`, hodnota: h })));
}

export function teplotaUloha(
  nahoda: Nahoda, miseId: string, varianta: number,
  pocasi: Pocasi = VZOROVE_POCASI,
): Uloha {
  if (varianta % 4 === 0) {
    const teplota = nahoda.cele(-12, 14);
    return vyber(nahoda, Z(miseId, 'vyprava-zaporna',
      'zadani.v4.teplota.cteni', 'teplota', 'vysvetleni.v4.teplota.cteni'),
    { a: teplota, vysledek: teplota },
    // Cteni teplomeru: cislo u teplomeru by prozradilo odpoved.
    { typ: 'teplomer', teplota, min: -14, max: 16, skrytPopisek: true },
    { operace: 'zaporne', a: teplota, b: 0, vysledek: teplota },
    cislaMoznosti(nahoda, teplota, [-teplota, teplota + 2, teplota - 2]),
    `cislo-${teplota}`);
  }
  if (varianta % 4 === 1) {
    let a = nahoda.cele(-15, 10);
    let b = nahoda.cele(-15, 10);
    if (a === b) b += 3;
    const vysledek = Math.min(a, b);
    // Rozsah osy musi pokryt obe oznacene hodnoty (b muze byt
    // po dorovnani a === b az 13, pevne max 12 nestacilo).
    const osaMin = Math.min(-16, Math.floor(Math.min(a, b) / 2) * 2);
    const osaMax = Math.max(12, Math.ceil(Math.max(a, b) / 2) * 2);
    return vyber(nahoda, Z(miseId, 'vyprava-zaporna',
      'zadani.v4.teplota.nizsi', 'teplota', 'vysvetleni.v4.teplota.nizsi'),
    { a, b, vysledek },
    { typ: 'osa', min: osaMin, max: osaMax, krok: 2, oznacene: [a, b] },
    { operace: 'zaporne', a, b, vysledek },
    cislaMoznosti(nahoda, vysledek, [Math.max(a, b), vysledek - 2, vysledek + 2]),
    `cislo-${vysledek}`);
  }
  if (varianta % 4 === 2) {
    const rano = nahoda.cele(-12, -1);
    const poledne = nahoda.cele(1, 14);
    const vysledek = poledne - rano;
    return cislo(nahoda, Z(miseId, 'vyprava-zaporna',
      'zadani.v4.teplota.otepleni', 'teplota', 'vysvetleni.v4.teplota.otepleni'),
    { a: rano, b: poledne, vysledek },
    { typ: 'teplomer', teplota: poledne, min: -14, max: 16 },
    { operace: 'zaporne', a: poledne, b: rano, vysledek }, 40,
    [poledne + rano, Math.abs(rano)]);
  }
  // Den z pocasi modulu: rozdil mezi nejvyssi a nejnizsi teplotou.
  const den = pocasi.dny[nahoda.cele(0, pocasi.dny.length - 1)];
  const vysledek = den.max - den.min;
  return cislo(nahoda, Z(miseId, 'vyprava-zaporna',
    'zadani.v4.teplota.pocasi', 'teplota', 'vysvetleni.v4.teplota.pocasi'),
  { a: den.min, b: den.max, vysledek },
  { typ: 'teplomer', teplota: den.max, min: -14, max: 16 },
  { operace: 'zaporne', a: den.max, b: den.min, vysledek }, 40,
  [den.max + den.min, Math.abs(den.min)]);
}

// Stejny tvar ulohy z zivych dat Open-Meteo (modul pocasi.ts);
// mise pouzivaji vzorova data, protoze generator je deterministicky.
export function ulohyZPocasi(pocasi: Pocasi): Array<{ min: number; max: number; rozdil: number }> {
  return pocasi.dny.map((den) => ({
    min: den.min, max: den.max, rozdil: den.max - den.min,
  }));
}

// Penize: CZ koruny, SK eura a centy (samostatna lokalizace).
export function penizeUloha(
  nahoda: Nahoda, miseId: string, jazyk: Jazyk, varianta: number,
): Uloha {
  // Jazyk meni jen texty (CZ koruny / SK centy), ne cisla.
  void jazyk;
  if (varianta % 4 === 0) {
    // Prevod: CZ stokoruny -> koruny, SK eura -> centy.
    const a = nahoda.cele(2, 90);
    const vysledek = a * 100;
    return cislo(nahoda, Z(miseId, 'vyprava-penize',
      'zadani.v4.penize.prevod', 'penize', 'vysvetleni.v4.penize.prevod'),
    { a, vysledek }, { typ: 'zadny' },
    { operace: 'jednotky', a, b: 100, vysledek }, 10000,
    [a * 10, vysledek + 100]);
  }
  if (varianta % 4 === 1) {
    // Soucet minci: jen skutecne mince (CZ 1-50 Kc, SK 1-50
    // centu); 100/200 Kc ani 100/200 centu mince nejsou.
    const hodnoty = [1, 2, 5, 10, 20, 50];
    const mince = [0, 1, 2, 3].map(() => nahoda.vyber(hodnoty));
    const vysledek = mince.reduce((s, x) => s + x, 0);
    return cislo(nahoda, Z(miseId, 'vyprava-penize',
      'zadani.v4.penize.soucet', 'penize', 'vysvetleni.v4.penize.soucet'),
    { a: vysledek, vysledek },
    { typ: 'mince', hodnoty: mince },
    { operace: 'mince', a: vysledek, b: 0, vysledek }, 1000,
    [vysledek + 10, vysledek - 10]);
  }
  if (varianta % 4 === 2) {
    // Nakup vice kusu a vraceni (CZ Kc / SK centy).
    const pocet = nahoda.cele(2, 9);
    const cena = nahoda.cele(12, 90);
    const celkem = pocet * cena;
    const platba = Math.ceil((celkem + 1) / 100) * 100;
    const vysledek = platba - celkem;
    return cislo(nahoda, Z(miseId, 'vyprava-penize',
      'zadani.v4.penize.nakup', 'penize', 'vysvetleni.v4.penize.nakup'),
    { a: pocet, b: cena, c: platba, mezivysledek: celkem, vysledek },
    { typ: 'zadny' },
    { operace: 'mince', a: celkem, b: platba, vysledek }, 1000,
    [celkem, vysledek + 10]);
  }
  // Kolik chybi do cele castky (CZ do stokoruny nasobku, SK do eura nasobku).
  const cil = nahoda.cele(2, 20) * 100;
  const ma = nahoda.cele(30, cil - 10);
  const vysledek = cil - ma;
  return cislo(nahoda, Z(miseId, 'vyprava-penize',
    'zadani.v4.penize.chybi', 'penize', 'vysvetleni.v4.penize.chybi'),
  { a: ma, b: cil, vysledek }, { typ: 'zadny' },
  { operace: 'mince', a: ma, b: cil, vysledek }, 3000,
  [ma, vysledek + 100]);
}

// Slovni ulohy vypravy o vice krocich.
export function slovniUloha(
  nahoda: Nahoda, miseId: string, jazyk: Jazyk, varianta: number,
): Uloha {
  if (varianta % 4 === 0) {
    // Cesta: celkem km, usel cast, zbývá.
    const celkem = nahoda.cele(120, 900);
    const usel = nahoda.cele(40, celkem - 20);
    const vysledek = celkem - usel;
    return cislo(nahoda, Z(miseId, 'vyprava-slovni',
      'zadani.v4.slovni.cesta', 'slovni', 'vysvetleni.v4.slovni.cesta'),
    { a: celkem, b: usel, vysledek }, { typ: 'zadny' },
    { operace: 'minus', a: celkem, b: usel, vysledek }, 1000,
    [celkem + usel, usel]);
  }
  if (varianta % 4 === 1) {
    // Batohy: krabice po kusech a volne kusy.
    const krabice = nahoda.cele(6, 40);
    const vKrabici = nahoda.cele(6, 30);
    const volne = nahoda.cele(5, 90);
    const mezivysledek = krabice * vKrabici;
    const vysledek = mezivysledek + volne;
    return cislo(nahoda, Z(miseId, 'vyprava-slovni',
      'zadani.v4.slovni.krabice', 'slovni', 'vysvetleni.v4.slovni.krabice'),
    { a: krabice, b: vKrabici, c: volne, mezivysledek, vysledek },
    { typ: 'zadny' },
    { operace: 'zavorky', a: mezivysledek, b: volne, c: 0, vysledek }, 2000,
    [mezivysledek, vysledek + 10]);
  }
  if (varianta % 4 === 2) {
    // Rozdeleni zasoby mezi tabory.
    const tabory = nahoda.cele(3, 9);
    const vKazdem = nahoda.cele(40, 400);
    const celkem = tabory * vKazdem;
    const vysledek = vKazdem;
    return cislo(nahoda, Z(miseId, 'vyprava-slovni',
      'zadani.v4.slovni.rozdeleni', 'slovni', 'vysvetleni.v4.slovni.rozdeleni'),
    { a: celkem, b: tabory, vysledek },
    { typ: 'pisemneDeleni', a: celkem, b: tabory },
    { operace: 'deleno', a: celkem, b: tabory, vysledek }, 5000,
    [vysledek + 10, celkem - tabory]);
  }
  // Nakup vybaveni s vracenim (mena podle jazyka v textech).
  void jazyk;
  const pocet = nahoda.cele(3, 12);
  const cena = nahoda.cele(25, 180);
  const celkem = pocet * cena;
  const platba = Math.ceil((celkem + 1) / 500) * 500;
  const vysledek = platba - celkem;
  return cislo(nahoda, Z(miseId, 'vyprava-slovni',
    'zadani.v4.slovni.nakup', 'slovni', 'vysvetleni.v4.slovni.nakup'),
  { a: pocet, b: cena, c: platba, mezivysledek: celkem, vysledek },
  { typ: 'zadny' },
  { operace: 'mince', a: celkem, b: platba, vysledek }, 5000,
  [celkem, vysledek + 100]);
}
