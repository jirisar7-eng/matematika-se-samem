import type { Nahoda } from '../../mise/nahoda.ts';
import type {
  KontrolaUlohy, MiseDefinice, Moznost, PredmetDruh, TelesoDruh,
  TvarDruh, Uloha, Vizual,
} from '../../mise/typy.ts';
import { ciselneMoznosti } from '../../mise/distraktory.ts';
import { ciselnaUloha, generujSloty, ukazkaZeSlotu } from './pomocnici.ts';

// Doplneni Samova lesa (1. trida): orientace a poradi, ciselna
// rada a sousede, znamenka a o kolik, chybejici cislo a doplneni
// do 10 vcetne zamennosti a nuly, souhrn do 10, penize do 20,
// den a tyden a cele hodiny, mereni/trideni/piktogram a telesa,
// vzory a moznosti. Skola hrou: pribeh, obrazek presne podle
// zadani, jedna otazka, 3-4 moznosti, napoveda ve 3 krocich.
// Poradi je docasne unikátní v ramci sveta; integraci do indexu
// a pripadne precislovani dela rodic.

type Zaklad = Pick<
  Uloha, 'id' | 'dovednostId' | 'zadaniKlic' | 'napovedyKlice' | 'vysvetleniKlic'
>;

const Z = (
  id: string, dovednostId: string, zadaniKlic: string,
  napovedaPrefix: string, vysvetleniKlic: string,
): Zaklad => ({
  id, dovednostId, zadaniKlic,
  napovedyKlice: [
    `napoveda.${napovedaPrefix}.1`,
    `napoveda.${napovedaPrefix}.2`,
    `napoveda.${napovedaPrefix}.3`,
  ],
  vysvetleniKlic,
});

// Uloha s textovymi / obrazkovymi moznostmi (poradi michane seedem).
function vyber(
  nahoda: Nahoda, zaklad: Zaklad,
  parametry: Record<string, number | string>, vizual: Vizual,
  kontrola: KontrolaUlohy, moznosti: Moznost[], spravnaId: string,
): Uloha {
  return {
    ...zaklad, parametry, vizual, kontrola,
    moznosti: nahoda.zamichej(moznosti), spravnaId,
  };
}

// Uloha s ciselneymi moznostmi (3 odpovedi, distraktory v oboru).
function cislo(
  nahoda: Nahoda, zaklad: Zaklad,
  parametry: Record<string, number | string>, vizual: Vizual,
  kontrola: KontrolaUlohy, maxOboru: number, kandidatiNavic: number[] = [],
): Uloha {
  return ciselnaUloha(
    { ...zaklad, parametry, vizual, kontrola },
    nahoda, 3, maxOboru, kandidatiNavic,
  );
}

function mise(
  id: string, poradi: number, dovednostIds: string[], pocetVariaci: number,
  vytvor: (nahoda: Nahoda, slot: number) => Uloha,
): MiseDefinice {
  return {
    id,
    svetId: 'samuv-les',
    poradi,
    dovednostIds,
    nazevKlic: `mise.${id}.nazev`,
    pribehKlic: `mise.${id}.pribeh`,
    cilKlic: `mise.${id}.cil`,
    pocetKroku: 6,
    odmenaId: `nalepka-${id}`,
    pocetVariaci,
    generuj: (seed) => generujSloty(seed, 6, vytvor),
    generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
  };
}

const PREDMETY: PredmetDruh[] = ['jablko', 'houba', 'kvet', 'zalud', 'siska', 'list'];

function skupiny(predmet: PredmetDruh, pocty: number[]): Vizual {
  return {
    typ: 'skupiny',
    skupiny: pocty.map((pocet, i) => ({
      predmet, pocet, jinaBarva: i % 2 === 1,
    })),
  };
}

// --- 1. Orientace a poradi -------------------------------------------
// Rada ruznych obrazku zleva doprava; dite urcuje pozici, prvniho
// a posledniho, souseda hned za, prostredniho a pocet vlevo/vpravo.

function radaObrazku(nahoda: Nahoda, delka: number): PredmetDruh[] {
  return nahoda.zamichej(PREDMETY).slice(0, delka);
}

function vizualRady(rada: PredmetDruh[]): Vizual {
  return {
    typ: 'skupiny',
    skupiny: rada.map((predmet) => ({ predmet, pocet: 1 })),
  };
}

function predmetMoznosti(
  nahoda: Nahoda, rada: PredmetDruh[], spravny: PredmetDruh,
): Moznost[] {
  const ostatni = nahoda.zamichej(rada.filter((p) => p !== spravny)).slice(0, 2);
  return [spravny, ...ostatni].map((predmet) => ({
    id: `predmet-${predmet}`, textKlic: `moznost.predmet.${predmet}`,
  }));
}

function orientaceUloha(nahoda: Nahoda, slot: number): Uloha {
  const dovednost = 'les-orientace-poradi';
  if (slot === 0) {
    // Na kterem miste zleva je hledany obrazek? (1.-4.)
    const rada = radaObrazku(nahoda, 4);
    const pozice = nahoda.cele(1, 4);
    const hledany = rada[pozice - 1];
    return vyber(nahoda, Z('lesD-orientace', dovednost,
      `zadani.lesD.orientace.pozice.${hledany}`, 'lesD.orientacePozice',
      'vysvetleni.lesD.orientace.pozice'),
    { a: pozice, b: 4, vysledek: pozice, rada: rada.join('-') },
    vizualRady(rada),
    { operace: 'logika', a: pozice, b: 4, vysledek: pozice },
    [1, 2, 3, 4].map((hodnota) => ({ id: `cislo-${hodnota}`, hodnota })),
    `cislo-${pozice}`);
  }
  if (slot === 1) {
    const rada = radaObrazku(nahoda, 4);
    const prvni = nahoda.dalsi() < 0.5;
    const spravny = prvni ? rada[0] : rada[3];
    const pozice = prvni ? 1 : 4;
    return vyber(nahoda, Z('lesD-orientace', dovednost,
      prvni ? 'zadani.lesD.orientace.prvni' : 'zadani.lesD.orientace.posledni',
      'lesD.orientace', 'vysvetleni.lesD.orientace.krajni'),
    { a: pozice, b: 4, vysledek: pozice, rada: rada.join('-') },
    vizualRady(rada),
    { operace: 'logika', a: pozice, b: 4, vysledek: pozice },
    predmetMoznosti(nahoda, rada, spravny), `predmet-${spravny}`);
  }
  if (slot === 2) {
    // Co je hned za hledanym obrazkem?
    const rada = radaObrazku(nahoda, 4);
    const pozice = nahoda.cele(1, 3);
    const hledany = rada[pozice - 1];
    const spravny = rada[pozice];
    return vyber(nahoda, Z('lesD-orientace', dovednost,
      `zadani.lesD.orientace.za.${hledany}`, 'lesD.orientace',
      'vysvetleni.lesD.orientace.za'),
    { a: pozice, b: 4, vysledek: pozice + 1, rada: rada.join('-') },
    vizualRady(rada),
    { operace: 'logika', a: pozice, b: 4, vysledek: pozice + 1 },
    predmetMoznosti(nahoda, rada, spravny), `predmet-${spravny}`);
  }
  if (slot === 3) {
    const rada = radaObrazku(nahoda, 5);
    const spravny = rada[2];
    return vyber(nahoda, Z('lesD-orientace', dovednost,
      'zadani.lesD.orientace.uprostred', 'lesD.orientace',
      'vysvetleni.lesD.orientace.uprostred'),
    { a: 3, b: 5, vysledek: 3, rada: rada.join('-') },
    vizualRady(rada),
    { operace: 'logika', a: 3, b: 5, vysledek: 3 },
    predmetMoznosti(nahoda, rada, spravny), `predmet-${spravny}`);
  }
  if (slot === 4) {
    // Kolik obrazku je vlevo / vpravo od hledaneho?
    const rada = radaObrazku(nahoda, 5);
    const pozice = nahoda.cele(2, 4);
    const hledany = rada[pozice - 1];
    const vlevo = nahoda.dalsi() < 0.5;
    const vysledek = vlevo ? pozice - 1 : 5 - pozice;
    return cislo(nahoda, Z('lesD-orientace', dovednost,
      `zadani.lesD.orientace.${vlevo ? 'kolikVlevo' : 'kolikVpravo'}.${hledany}`,
      'lesD.orientacePozice', 'vysvetleni.lesD.orientace.kolik'),
    { a: pozice, b: 5, vysledek, rada: rada.join('-') },
    vizualRady(rada),
    { operace: 'logika', a: pozice, b: 5, vysledek }, 4);
  }
  // Ktery obrazek je druhy / treti / ctvrty zleva?
  const rada = radaObrazku(nahoda, 5);
  const pozice = nahoda.cele(2, 4);
  const nazvy = ['', '', 'druhy', 'treti', 'ctvrty'];
  const spravny = rada[pozice - 1];
  return vyber(nahoda, Z('lesD-orientace', dovednost,
    `zadani.lesD.orientace.${nazvy[pozice]}`, 'lesD.orientace',
    'vysvetleni.lesD.orientace.nty'),
  { a: pozice, b: 5, vysledek: pozice, rada: rada.join('-') },
  vizualRady(rada),
  { operace: 'logika', a: pozice, b: 5, vysledek: pozice },
  predmetMoznosti(nahoda, rada, spravny), `predmet-${spravny}`);
}

// --- 2. Ciselna rada a sousede ---------------------------------------

function osaDo10(oznacene: number[]): Vizual {
  return { typ: 'osa', min: 0, max: 10, krok: 1, oznacene };
}

function radaUloha(nahoda: Nahoda, slot: number): Uloha {
  const dovednost = 'les-ciselna-rada-sousede';
  if (slot === 0) {
    const a = nahoda.cele(0, 9);
    return cislo(nahoda, Z('lesD-rada', dovednost,
      'zadani.lesD.rada.za', 'lesD.rada', 'vysvetleni.lesD.rada.za'),
    { a, vysledek: a + 1 }, osaDo10([a]),
    { operace: 'plus', a, b: 1, vysledek: a + 1 }, 10, [a - 1]);
  }
  if (slot === 1) {
    const a = nahoda.cele(1, 10);
    return cislo(nahoda, Z('lesD-rada', dovednost,
      'zadani.lesD.rada.pred', 'lesD.rada', 'vysvetleni.lesD.rada.pred'),
    { a, vysledek: a - 1 }, osaDo10([a]),
    { operace: 'minus', a, b: 1, vysledek: a - 1 }, 10, [a + 1]);
  }
  if (slot === 2) {
    // Chybejici cislo uprostred rady a, ?, a+2.
    const a = nahoda.cele(0, 8);
    const c = a + 2;
    return cislo(nahoda, Z('lesD-rada', dovednost,
      'zadani.lesD.rada.chybi', 'lesD.rada', 'vysvetleni.lesD.rada.chybi'),
    { a, c, vysledek: a + 1 }, osaDo10([a, c]),
    { operace: 'plus', a, b: 1, vysledek: a + 1 }, 10, [c]);
  }
  if (slot === 3) {
    // Oba sousede cisla a (dvojice jako moznost).
    const a = nahoda.cele(1, 9);
    const dvojice: Array<[number, number]> = [
      [a - 1, a + 1],
      [a - 1, a],
      [a, a + 1],
    ];
    const moznosti: Moznost[] = dvojice.map(([x, y]) => ({
      id: `dvojice-${x}-${y}`, textKlic: 'moznost.lesD.dvojice',
      parametry: { x, y },
    }));
    return vyber(nahoda, Z('lesD-rada', dovednost,
      'zadani.lesD.rada.sousede', 'lesD.radaSousede',
      'vysvetleni.lesD.rada.sousede'),
    { a, b: a - 1, c: a + 1, vysledek: a }, osaDo10([a]),
    { operace: 'logika', a, b: 1, vysledek: a },
    moznosti, `dvojice-${a - 1}-${a + 1}`);
  }
  if (slot === 4) {
    // Rada pozpatku: a, a-1, ?
    const a = nahoda.cele(3, 10);
    const b = a - 1;
    return cislo(nahoda, Z('lesD-rada', dovednost,
      'zadani.lesD.rada.pozpatku', 'lesD.rada',
      'vysvetleni.lesD.rada.pozpatku'),
    { a, b, vysledek: a - 2 }, osaDo10([a, b]),
    { operace: 'minus', a, b: 2, vysledek: a - 2 }, 10, [b]);
  }
  // Soused v rade do 20 (osa 10-20).
  const za = nahoda.dalsi() < 0.5;
  const a = za ? nahoda.cele(10, 19) : nahoda.cele(11, 20);
  const vysledek = za ? a + 1 : a - 1;
  return cislo(nahoda, Z('lesD-rada', dovednost,
    za ? 'zadani.lesD.rada.za20' : 'zadani.lesD.rada.pred20',
    'lesD.rada', za ? 'vysvetleni.lesD.rada.za' : 'vysvetleni.lesD.rada.pred'),
  { a, vysledek },
  { typ: 'osa', min: 10, max: 20, krok: 1, oznacene: [a] },
  { operace: za ? 'plus' : 'minus', a, b: 1, vysledek }, 20);
}

// --- 3. Znamenka <, >, = a o kolik -----------------------------------

const ZNAMENKA = ['mensi', 'vetsi', 'rovna'] as const;

function znamenkoUloha(
  nahoda: Nahoda, a: number, b: number, predmet: PredmetDruh,
): Uloha {
  const spravne = a < b ? 'mensi' : a > b ? 'vetsi' : 'rovna';
  return vyber(nahoda, Z('lesD-znamenka', 'les-znamenka-porovnavani',
    'zadani.lesD.znamenka.vyber', 'lesD.znamenka',
    'vysvetleni.lesD.znamenka.vyber'),
  { a, b, vysledek: Math.max(a, b) }, skupiny(predmet, [a, b]),
  { operace: 'porovnani', a, b, vysledek: Math.max(a, b) },
  ZNAMENKA.map((z) => ({ id: `znamenko-${z}`, textKlic: `moznost.znamenko.${z}` })),
  `znamenko-${spravne}`);
}

function znamenkaUloha(nahoda: Nahoda, slot: number): Uloha {
  const dovednost = 'les-znamenka-porovnavani';
  const predmet = nahoda.vyber(PREDMETY);
  if (slot === 0 || slot === 1) {
    const a = nahoda.cele(0, 10);
    let b = nahoda.cele(0, 10);
    if (slot === 0 && b === a) b = a === 10 ? 9 : a + 1;
    if (slot === 1 && nahoda.dalsi() < 0.5) b = a;
    return znamenkoUloha(nahoda, a, b, predmet);
  }
  if (slot === 2) {
    // O kolik je vetsi hromadka vetsi nez mensi?
    const b = nahoda.cele(1, 8);
    const a = b + nahoda.cele(1, 10 - b);
    return cislo(nahoda, Z('lesD-znamenka', dovednost,
      'zadani.lesD.znamenka.oKolikVic', 'lesD.oKolik',
      'vysvetleni.lesD.znamenka.oKolik'),
    { a, b, vysledek: a - b }, skupiny(predmet, [a, b]),
    { operace: 'minus', a, b, vysledek: a - b }, 10, [a + b]);
  }
  if (slot === 3) {
    // O kolik je mensi cislo mensi nez vetsi?
    const a = nahoda.cele(0, 8);
    const b = a + nahoda.cele(1, 10 - a);
    return cislo(nahoda, Z('lesD-znamenka', dovednost,
      'zadani.lesD.znamenka.oKolikMin', 'lesD.oKolik',
      'vysvetleni.lesD.znamenka.oKolikMin'),
    { a, b, vysledek: b - a }, skupiny(predmet, [a, b]),
    { operace: 'minus', a: b, b: a, vysledek: b - a }, 10, [a + b]);
  }
  if (slot === 4) {
    // Ktery zapis je spravny? (a < b / a > b / b < a)
    const a = nahoda.cele(0, 9);
    const b = a + nahoda.cele(1, 10 - a);
    const zapisy: Array<{ id: string; klic: string; x: number; y: number }> = [
      { id: 'zapis-spravny', klic: 'moznost.lesD.zapisMensi', x: a, y: b },
      { id: 'zapis-znamenko', klic: 'moznost.lesD.zapisVetsi', x: a, y: b },
      { id: 'zapis-prohozeny', klic: 'moznost.lesD.zapisVetsi', x: b, y: a },
    ];
    // Treti zapis b > a je take pravdivy; nahradime ho rovnosti.
    zapisy[2] = { id: 'zapis-rovnost', klic: 'moznost.lesD.zapisRovna', x: a, y: b };
    return vyber(nahoda, Z('lesD-znamenka', dovednost,
      'zadani.lesD.znamenka.zapis', 'lesD.znamenka',
      'vysvetleni.lesD.znamenka.zapis'),
    { a, b, vysledek: b }, skupiny(predmet, [a, b]),
    { operace: 'porovnani', a, b, vysledek: b },
    zapisy.map((z) => ({
      id: z.id, textKlic: z.klic, parametry: { x: z.x, y: z.y },
    })), 'zapis-spravny');
  }
  // O kolik v pribehu: dve hromadky, rozdil.
  const mensi = nahoda.cele(2, 8);
  const vetsi = mensi + nahoda.cele(1, 10 - mensi);
  const vlevoVetsi = nahoda.dalsi() < 0.5;
  const a = vlevoVetsi ? vetsi : mensi;
  const b = vlevoVetsi ? mensi : vetsi;
  return cislo(nahoda, Z('lesD-znamenka', dovednost,
    'zadani.lesD.znamenka.pribeh', 'lesD.oKolik',
    'vysvetleni.lesD.znamenka.pribeh'),
  { a, b, vysledek: vetsi - mensi }, skupiny(predmet, [a, b]),
  { operace: 'minus', a: vetsi, b: mensi, vysledek: vetsi - mensi }, 10);
}

// --- 4. Chybejici cislo, doplneni do 10, zamennost a nula ------------

function chybejiciUloha(nahoda: Nahoda, slot: number): Uloha {
  const dovednost = 'les-chybejici-cislo';
  const predmet = nahoda.vyber(PREDMETY);
  if (slot === 0) {
    // a + ? = n
    const n = nahoda.cele(4, 10);
    const a = nahoda.cele(1, n - 1);
    const b = n - a;
    return cislo(nahoda, Z('lesD-chybejici', dovednost,
      'zadani.lesD.chybejici.plusKonec', 'lesD.chybejici',
      'vysvetleni.lesD.chybejici.plus'),
    { n, a, b, vysledek: b }, skupiny(predmet, [a, b]),
    { operace: 'rozklad', a, b, vysledek: b }, 10, [n, a]);
  }
  if (slot === 1) {
    // ? + b = n (zamena poradi scitancu)
    const n = nahoda.cele(4, 10);
    const b = nahoda.cele(1, n - 1);
    const a = n - b;
    return cislo(nahoda, Z('lesD-chybejici', dovednost,
      'zadani.lesD.chybejici.plusZacatek', 'lesD.chybejici',
      'vysvetleni.lesD.chybejici.plusZacatek'),
    { n, a, b, vysledek: a }, skupiny(predmet, [a, b]),
    { operace: 'rozklad', a: b, b: a, vysledek: a }, 10, [n, b]);
  }
  if (slot === 2) {
    // Dopln do deseti na ose.
    const a = nahoda.cele(1, 9);
    const b = 10 - a;
    return cislo(nahoda, Z('lesD-chybejici', dovednost,
      'zadani.lesD.chybejici.doDeseti', 'lesD.doDeseti',
      'vysvetleni.lesD.chybejici.doDeseti'),
    { n: 10, a, b, vysledek: b }, osaDo10([a, 10]),
    { operace: 'rozklad', a, b, vysledek: b }, 10, [a]);
  }
  if (slot === 3) {
    // Nula jako scitanec: a + 0 / 0 + a (zamena s nulou).
    const a = nahoda.cele(1, 10);
    const nulaPrvni = nahoda.dalsi() < 0.5;
    return cislo(nahoda, Z('lesD-chybejici', dovednost,
      nulaPrvni ? 'zadani.lesD.chybejici.nulaPrvni' : 'zadani.lesD.chybejici.nulaDruha',
      'lesD.nula', 'vysvetleni.lesD.chybejici.nula'),
    { a, b: 0, vysledek: a },
    skupiny(predmet, nulaPrvni ? [0, a] : [a, 0]),
    { operace: 'plus', a, b: 0, vysledek: a }, 10, [0]);
  }
  if (slot === 4) {
    // n - ? = a
    const n = nahoda.cele(4, 10);
    const a = nahoda.cele(1, n - 1);
    const b = n - a;
    return cislo(nahoda, Z('lesD-chybejici', dovednost,
      'zadani.lesD.chybejici.minus', 'lesD.chybejici',
      'vysvetleni.lesD.chybejici.minus'),
    { n, a, b, vysledek: b },
    { typ: 'skupiny', skupiny: [{ predmet, pocet: n, preskrtnuto: b }] },
    { operace: 'rozklad', a, b, vysledek: b }, 10, [n, a]);
  }
  // Zamennost scitani: a + b = n, kolik je b + a?
  const a = nahoda.cele(2, 8);
  let b = nahoda.cele(1, Math.min(9, 10 - a));
  if (b === a) b = a - 1;
  const n = a + b;
  return cislo(nahoda, Z('lesD-chybejici', dovednost,
    'zadani.lesD.chybejici.zamena', 'lesD.zamena',
    'vysvetleni.lesD.chybejici.zamena'),
  { n, a, b, vysledek: n }, skupiny(predmet, [b, a]),
  { operace: 'plus', a: b, b: a, vysledek: n }, 10, [Math.abs(a - b)]);
}

// --- 5. Souhrn do 10 (existujici dovednosti v novem pribehu) ---------

function souhrnUloha(nahoda: Nahoda, slot: number): Uloha {
  // Druh predmetu musi sedet s textem: plus/minus mluvi o jablkach,
  // rozklad o houbach a obecne "dobroty" jsou jen jablka nebo houby
  // (audit 17. 12. 2026: text jablka, ale kreslily se treba sisky).
  const predmet = nahoda.vyber(['jablko', 'houba'] as const);
  if (slot === 0) {
    const a = nahoda.cele(2, 8);
    const b = nahoda.cele(1, 10 - a);
    return cislo(nahoda, Z('lesD-souhrn', 'les-scitani-do-10',
      'zadani.lesD.souhrn.plus', 'lesD.souhrn', 'vysvetleni.lesD.souhrn.plus'),
    { a, b, vysledek: a + b }, skupiny('jablko', [a, b]),
    { operace: 'plus', a, b, vysledek: a + b }, 10, [Math.abs(a - b)]);
  }
  if (slot === 1) {
    const a = nahoda.cele(4, 10);
    const b = nahoda.cele(1, a - 1);
    return cislo(nahoda, Z('lesD-souhrn', 'les-odcitani-do-10',
      'zadani.lesD.souhrn.minus', 'lesD.souhrn', 'vysvetleni.lesD.souhrn.minus'),
    { a, b, vysledek: a - b },
    { typ: 'skupiny', skupiny: [{ predmet: 'jablko', pocet: a, preskrtnuto: b }] },
    { operace: 'minus', a, b, vysledek: a - b }, 10, [b]);
  }
  if (slot === 2) {
    const a = nahoda.cele(1, 10);
    let b = nahoda.cele(1, 10);
    if (nahoda.dalsi() < 0.34) b = a;
    else if (b === a) b = a === 10 ? 9 : a + 1;
    const spravnaId = a > b ? 'vlevo' : b > a ? 'vpravo' : 'stejne';
    return vyber(nahoda, Z('lesD-souhrn', 'les-porovnavani-do-10',
      'zadani.lesD.souhrn.porovnani', 'lesD.souhrnPorovnani',
      'vysvetleni.lesD.souhrn.porovnani'),
    { a, b, vysledek: Math.max(a, b) }, skupiny(predmet, [a, b]),
    { operace: 'porovnani', a, b, vysledek: Math.max(a, b) },
    [
      { id: 'vlevo', textKlic: 'moznost.vlevo' },
      { id: 'vpravo', textKlic: 'moznost.vpravo' },
      { id: 'stejne', textKlic: 'moznost.stejne' },
    ], spravnaId);
  }
  if (slot === 3) {
    const n = nahoda.cele(5, 10);
    const a = nahoda.cele(1, n - 1);
    const b = n - a;
    return cislo(nahoda, Z('lesD-souhrn', 'les-rozklad-do-10',
      'zadani.lesD.souhrn.rozklad', 'lesD.souhrn',
      'vysvetleni.lesD.souhrn.rozklad'),
    { n, a, b, vysledek: b }, skupiny('houba', [a, b]),
    { operace: 'rozklad', a, b, vysledek: b }, 10, [n, a]);
  }
  if (slot === 4) {
    const a = nahoda.cele(1, 9);
    const b = 10 - a;
    return cislo(nahoda, Z('lesD-souhrn', 'les-chybejici-cislo',
      'zadani.lesD.souhrn.doDeseti', 'lesD.doDeseti',
      'vysvetleni.lesD.souhrn.doDeseti'),
    { n: 10, a, b, vysledek: b }, osaDo10([a, 10]),
    { operace: 'rozklad', a, b, vysledek: b }, 10, [a]);
  }
  const mensi = nahoda.cele(1, 8);
  const vetsi = mensi + nahoda.cele(1, 10 - mensi);
  const a = nahoda.dalsi() < 0.5 ? vetsi : mensi;
  const b = a === vetsi ? mensi : vetsi;
  return cislo(nahoda, Z('lesD-souhrn', 'les-znamenka-porovnavani',
    'zadani.lesD.souhrn.oKolik', 'lesD.oKolik',
    'vysvetleni.lesD.souhrn.oKolik'),
  { a, b, vysledek: vetsi - mensi }, skupiny(predmet, [a, b]),
  { operace: 'minus', a: vetsi, b: mensi, vysledek: vetsi - mensi }, 10);
}

// --- 6. Penize do 20 (CZ koruny / SK centy, stejny vizual minci) -----

function castkaMoznosti(
  nahoda: Nahoda, spravna: number, kandidati: number[] = [],
): Moznost[] {
  const { hodnoty } = ciselneMoznosti(nahoda, spravna, 3, 20, kandidati);
  return hodnoty.map((hodnota) => ({
    id: `castka-${hodnota}`, textKlic: 'moznost.castka',
    parametry: { castka: hodnota },
  }));
}

function rozkladNaMince(castka: number): number[] {
  const mince: number[] = [];
  let zbytek = castka;
  for (const hodnota of [10, 5, 2, 1]) {
    while (zbytek >= hodnota) {
      mince.push(hodnota);
      zbytek -= hodnota;
    }
  }
  return mince;
}

function soucetMinci(nahoda: Nahoda, pocet: number): number[] {
  // Mince 1, 2, 5, 10 (a obcas 20 jen samostatne); soucet do 20.
  let hodnoty = Array.from(
    { length: pocet }, () => nahoda.vyber([1, 2, 5, 10]),
  );
  let soucet = hodnoty.reduce((s, h) => s + h, 0);
  while (soucet > 20 || soucet < 3) {
    hodnoty = Array.from(
      { length: pocet }, () => nahoda.vyber([1, 2, 5, 10]),
    );
    soucet = hodnoty.reduce((s, h) => s + h, 0);
  }
  return hodnoty;
}

function penizeUloha(nahoda: Nahoda, slot: number): Uloha {
  const dovednost = 'les-penize-do-20';
  if (slot === 0 || slot === 5) {
    const hodnoty = soucetMinci(nahoda, slot === 0 ? 3 : nahoda.cele(3, 4));
    const vysledek = hodnoty.reduce((s, h) => s + h, 0);
    return vyber(nahoda, Z('lesD-penize', dovednost,
      slot === 0 ? 'zadani.lesD.penize.soucet' : 'zadani.lesD.penize.soucetVetsi',
      'lesD.penize', 'vysvetleni.lesD.penize.soucet'),
    { a: vysledek, vysledek }, { typ: 'mince', hodnoty },
    { operace: 'mince', a: vysledek, b: 0, vysledek },
    castkaMoznosti(nahoda, vysledek, [hodnoty[0], hodnoty.length]),
    `castka-${vysledek}`);
  }
  if (slot === 1) {
    // Cena a, platba minci b, kolik se vrati.
    const b = nahoda.vyber([5, 10, 20]);
    const a = nahoda.cele(2, b - 1);
    const vysledek = b - a;
    return vyber(nahoda, Z('lesD-penize', dovednost,
      'zadani.lesD.penize.zaplat', 'lesD.penizeRozdil',
      'vysvetleni.lesD.penize.zaplat'),
    { a, b, vysledek }, { typ: 'mince', hodnoty: [b] },
    { operace: 'mince', a, b, vysledek },
    castkaMoznosti(nahoda, vysledek, [a]), `castka-${vysledek}`);
  }
  if (slot === 2) {
    // Kolik chybi do ceny n, kdyz Sam ma a.
    const n = nahoda.cele(8, 20);
    const a = nahoda.cele(2, n - 1);
    const vysledek = n - a;
    return vyber(nahoda, Z('lesD-penize', dovednost,
      'zadani.lesD.penize.chybi', 'lesD.penizeRozdil',
      'vysvetleni.lesD.penize.chybi'),
    { n, a, vysledek }, { typ: 'mince', hodnoty: rozkladNaMince(a) },
    { operace: 'mince', a, b: n, vysledek },
    castkaMoznosti(nahoda, vysledek, [n]), `castka-${vysledek}`);
  }
  if (slot === 3) {
    // Rozmeneni: kolik minci po a je n? (n je skutecna mince)
    const [a, n] = nahoda.vyber([
      [1, 2], [1, 5], [1, 10], [1, 20], [2, 10], [2, 20],
      [5, 10], [5, 20], [10, 20],
    ] as const);
    const vysledek = n / a;
    return cislo(nahoda, Z('lesD-penize', dovednost,
      'zadani.lesD.penize.rozmen', 'lesD.rozmen',
      'vysvetleni.lesD.penize.rozmen'),
    { n, a, vysledek }, { typ: 'mince', hodnoty: [n] },
    { operace: 'deleno', a: n, b: a, vysledek }, 20, [n]);
  }
  // Ma Sam minci vic, min, nebo presne? Moznosti se vylucuji, takze
  // prave jedna sedi i pri presne castce (drive "Staci" i "Je to
  // presne" platily zaroven; audit 17. 12. 2026).
  const hodnoty = soucetMinci(nahoda, 3);
  const a = hodnoty.reduce((s, h) => s + h, 0);
  const druh = nahoda.cele(0, 2);
  const n = druh === 0 ? a : druh === 1
    ? Math.max(2, a - nahoda.cele(1, Math.min(5, a - 1)))
    : Math.min(20, a + nahoda.cele(1, 5));
  const spravnaId = a === n ? 'presne' : a > n ? 'vic' : 'min';
  return vyber(nahoda, Z('lesD-penize', dovednost,
    'zadani.lesD.penize.staci', 'lesD.penizeStaci',
    'vysvetleni.lesD.penize.staci'),
  { n, a, vysledek: a }, { typ: 'mince', hodnoty },
  { operace: 'mince', a, b: n, vysledek: a },
  [
    { id: 'vic', textKlic: 'moznost.lesD.vic' },
    { id: 'min', textKlic: 'moznost.lesD.min' },
    { id: 'presne', textKlic: 'moznost.lesD.presne' },
  ], spravnaId);
}

// --- 7. Den a tyden, casti dne, cele hodiny --------------------------

const DNY = [
  'pondeli', 'utery', 'streda', 'ctvrtek', 'patek', 'sobota', 'nedele',
] as const;
const CASTI_DNE = [
  'rano', 'dopoledne', 'poledne', 'odpoledne', 'vecer', 'noc',
] as const;

function denMoznosti(nahoda: Nahoda, spravnyIndex: number): Moznost[] {
  const ostatni = nahoda.zamichej(
    DNY.map((_, i) => i).filter((i) => i !== spravnyIndex),
  ).slice(0, 2);
  return [spravnyIndex, ...ostatni].map((i) => ({
    id: `den-${DNY[i]}`, textKlic: `moznost.den.${DNY[i]}`,
  }));
}

function castMoznosti(nahoda: Nahoda, spravnyIndex: number): Moznost[] {
  const ostatni = nahoda.zamichej(
    CASTI_DNE.map((_, i) => i).filter((i) => i !== spravnyIndex),
  ).slice(0, 2);
  return [spravnyIndex, ...ostatni].map((i) => ({
    id: `cast-${CASTI_DNE[i]}`, textKlic: `moznost.castDne.${CASTI_DNE[i]}`,
  }));
}

function denUloha(nahoda: Nahoda, slot: number): Uloha {
  const dovednost = 'les-den-tyden-hodiny';
  if (slot === 0) {
    const a = nahoda.cele(0, 6);
    const vysledek = (a + 1) % 7;
    return vyber(nahoda, Z('lesD-den', dovednost,
      `zadani.lesD.den.zitra.${DNY[a]}`, 'lesD.den',
      'vysvetleni.lesD.den.zitra'),
    { a, vysledek }, { typ: 'kalendar', celkem: 7, zvyrazneno: a + 1 },
    { operace: 'cas', a, b: 1, vysledek },
    denMoznosti(nahoda, vysledek), `den-${DNY[vysledek]}`);
  }
  if (slot === 1) {
    const a = nahoda.cele(0, 6);
    const vysledek = (a + 6) % 7;
    return vyber(nahoda, Z('lesD-den', dovednost,
      `zadani.lesD.den.vcera.${DNY[a]}`, 'lesD.den',
      'vysvetleni.lesD.den.vcera'),
    { a, vysledek }, { typ: 'kalendar', celkem: 7, zvyrazneno: a + 1 },
    { operace: 'cas', a, b: 1, vysledek },
    denMoznosti(nahoda, vysledek), `den-${DNY[vysledek]}`);
  }
  if (slot === 2) {
    // Cinnost -> cast dne.
    const cinnosti = [
      { klic: 'snidane', cast: 0 },
      { klic: 'obed', cast: 2 },
      { klic: 'hra', cast: 3 },
      { klic: 'vecere', cast: 4 },
      { klic: 'spani', cast: 5 },
      { klic: 'skola', cast: 1 },
    ] as const;
    const cinnost = nahoda.vyber(cinnosti);
    return vyber(nahoda, Z('lesD-den', dovednost,
      `zadani.lesD.den.cinnost.${cinnost.klic}`, 'lesD.castDne',
      'vysvetleni.lesD.den.cinnost'),
    { a: cinnost.cast, vysledek: cinnost.cast }, { typ: 'zadny' },
    { operace: 'cas', a: cinnost.cast, b: 0, vysledek: cinnost.cast },
    castMoznosti(nahoda, cinnost.cast), `cast-${CASTI_DNE[cinnost.cast]}`);
  }
  if (slot === 3) {
    // Co prijde po teto casti dne?
    const a = nahoda.cele(0, 4);
    const vysledek = a + 1;
    return vyber(nahoda, Z('lesD-den', dovednost,
      `zadani.lesD.den.castPo.${CASTI_DNE[a]}`, 'lesD.castDne',
      'vysvetleni.lesD.den.castPo'),
    { a, vysledek }, { typ: 'zadny' },
    { operace: 'cas', a, b: 1, vysledek },
    castMoznosti(nahoda, vysledek), `cast-${CASTI_DNE[vysledek]}`);
  }
  if (slot === 4) {
    // Kolik dni zbyva do nedele?
    const a = nahoda.cele(0, 5);
    const vysledek = 6 - a;
    return cislo(nahoda, Z('lesD-den', dovednost,
      `zadani.lesD.den.doNedele.${DNY[a]}`, 'lesD.denPocet',
      'vysvetleni.lesD.den.doNedele'),
    { a, vysledek }, { typ: 'kalendar', celkem: 7, zvyrazneno: a + 1 },
    { operace: 'minus', a: 6, b: a, vysledek }, 7, [7]);
  }
  // Cele hodiny na ciferniku / za kolik hodin.
  if (nahoda.dalsi() < 0.5) {
    const hodina = nahoda.cele(1, 12);
    const dalsi = [
      hodina === 12 ? 1 : hodina + 1,
      hodina === 1 ? 12 : hodina - 1,
    ];
    const moznosti: Moznost[] = [hodina, ...dalsi].map((h) => ({
      id: `cas-${h}`, textKlic: 'moznost.hodina', parametry: { hodina: h },
    }));
    return vyber(nahoda, Z('lesD-den', dovednost,
      'zadani.lesD.den.hodiny', 'lesD.hodiny',
      'vysvetleni.lesD.den.hodiny'),
    { hodina, a: hodina, vysledek: hodina },
    { typ: 'hodiny', hodina, minuta: 0 },
    { operace: 'cas', a: hodina, b: 0, vysledek: hodina },
    moznosti, `cas-${hodina}`);
  }
  const a = nahoda.cele(1, 9);
  const b = nahoda.cele(1, Math.min(4, 12 - a));
  return cislo(nahoda, Z('lesD-den', dovednost,
    'zadani.lesD.den.zaHodin', 'lesD.hodiny',
    'vysvetleni.lesD.den.zaHodin'),
  { hodina: a, a, b, vysledek: a + b },
  { typ: 'hodiny', hodina: a, minuta: 0 },
  { operace: 'plus', a, b, vysledek: a + b }, 12, [Math.abs(a - b)]);
}

// --- 8. Mereni, trideni a piktogram (tabulka) ------------------------

function mereniUloha(nahoda: Nahoda, slot: number): Uloha {
  const dovednost = 'les-mereni-trideni-data';
  if (slot === 0) {
    const a = nahoda.cele(3, 12);
    let b = nahoda.cele(3, 12);
    if (nahoda.dalsi() < 0.25) b = a;
    else if (b === a) b = a === 12 ? 11 : a + 1;
    const spravnaId = a > b ? 'nahore' : b > a ? 'dole' : 'stejne';
    return vyber(nahoda, Z('lesD-mereni', dovednost,
      'zadani.lesD.mereni.delsi', 'lesD.mereni',
      'vysvetleni.lesD.mereni.delsi'),
    { a, b, vysledek: Math.max(a, b) },
    // Popisky zapnute: komponenta kresli cisla dilku 1..delka, jinak
    // text a napoveda mluvi o dilcich, ktere nejsou videt (audit
    // 17. 12. 2026).
    { typ: 'usecky', delky: [a, b], popisky: true },
    { operace: 'delka', a, b, vysledek: Math.max(a, b) },
    [
      { id: 'nahore', textKlic: 'moznost.nahore' },
      { id: 'dole', textKlic: 'moznost.dole' },
      { id: 'stejne', textKlic: 'moznost.stejne' },
    ], spravnaId);
  }
  if (slot === 1) {
    const b = nahoda.cele(3, 9);
    const a = b + nahoda.cele(1, 6);
    return cislo(nahoda, Z('lesD-mereni', dovednost,
      'zadani.lesD.mereni.oKolik', 'lesD.mereniPocet',
      'vysvetleni.lesD.mereni.oKolik'),
    { a, b, vysledek: a - b },
    { typ: 'usecky', delky: [a, b], popisky: true },
    { operace: 'delka', a, b, vysledek: a - b }, 15, [a + b > 15 ? b : a + b]);
  }
  if (slot === 2) {
    // Mereni kroky: dva useky cesty dohromady.
    const a = nahoda.cele(3, 10);
    const b = nahoda.cele(2, Math.min(10, 20 - a));
    return cislo(nahoda, Z('lesD-mereni', dovednost,
      'zadani.lesD.mereni.kroky', 'lesD.mereniPocet',
      'vysvetleni.lesD.mereni.kroky'),
    { a, b, vysledek: a + b }, { typ: 'usecky', delky: [a, b] },
    { operace: 'plus', a, b, vysledek: a + b }, 20, [Math.abs(a - b)]);
  }
  if (slot === 3) {
    // Trideni do dvou skupin: kde je vic?
    const [prvni, druhy] = nahoda.zamichej(PREDMETY).slice(0, 2);
    const a = nahoda.cele(1, 9);
    let b = nahoda.cele(1, 9);
    if (nahoda.dalsi() < 0.25) b = a;
    else if (b === a) b = a === 9 ? 8 : a + 1;
    const spravnaId = a > b ? 'vlevo' : b > a ? 'vpravo' : 'stejne';
    return vyber(nahoda, Z('lesD-mereni', dovednost,
      'zadani.lesD.mereni.trideni', 'lesD.trideni',
      'vysvetleni.lesD.mereni.trideni'),
    { a, b, vysledek: Math.max(a, b), rada: `${prvni}-${druhy}` },
    {
      typ: 'skupiny',
      skupiny: [
        { predmet: prvni, pocet: a },
        { predmet: druhy, pocet: b, jinaBarva: true },
      ],
    },
    { operace: 'porovnani', a, b, vysledek: Math.max(a, b) },
    [
      { id: 'vlevo', textKlic: 'moznost.vlevo' },
      { id: 'vpravo', textKlic: 'moznost.vpravo' },
      { id: 'stejne', textKlic: 'moznost.stejne' },
    ], spravnaId);
  }
  // Piktogram jako tabulka: 1. jablka, 2. houby, 3. zaludy.
  // Hodnoty 1-6: soucet vsech tri zustava v oboru 1. tridy do 20
  // (audit 18. 12. 2026: drive 1-9 davalo soucet az 27).
  const hodnoty = [
    nahoda.cele(1, 6), nahoda.cele(1, 6), nahoda.cele(1, 6),
  ];
  const [a, b, c] = hodnoty;
  if (slot === 4) {
    const sloupec = nahoda.cele(0, 2);
    const nazvy = ['jablka', 'houby', 'zaludy'];
    const vysledek = hodnoty[sloupec];
    return cislo(nahoda, Z('lesD-mereni', dovednost,
      `zadani.lesD.mereni.tabulka.${nazvy[sloupec]}`, 'lesD.tabulka',
      'vysvetleni.lesD.mereni.tabulka'),
    { a, b, c, vysledek }, { typ: 'tabulka', hodnoty },
    { operace: 'data', a, b, c, vysledek }, 12,
    hodnoty.filter((h) => h !== vysledek));
  }
  if (nahoda.dalsi() < 0.5) {
    // Kterych je podle tabulky nejvic? (jedinecne maximum)
    const max = Math.max(...hodnoty);
    const sloupec = hodnoty.indexOf(max);
    const nazvy = ['jablka', 'houby', 'zaludy'] as const;
    const predmety: PredmetDruh[] = ['jablko', 'houba', 'zalud'];
    if (hodnoty.filter((h) => h === max).length > 1) {
      // Pri shode maxima se ptame na soucet, at je odpoved jednoznacna.
      const vysledek = a + b + c;
      return cislo(nahoda, Z('lesD-mereni', dovednost,
        'zadani.lesD.mereni.tabulkaDohromady', 'lesD.tabulka',
        'vysvetleni.lesD.mereni.tabulkaDohromady'),
      { a, b, c, vysledek }, { typ: 'tabulka', hodnoty },
      { operace: 'data', a, b, c, vysledek }, 20, [max]);
    }
    return vyber(nahoda, Z('lesD-mereni', dovednost,
      'zadani.lesD.mereni.tabulkaNejvic', 'lesD.tabulkaNejvic',
      'vysvetleni.lesD.mereni.tabulkaNejvic'),
    { a, b, c, vysledek: max }, { typ: 'tabulka', hodnoty },
    { operace: 'data', a, b, c, vysledek: max },
    predmety.map((predmet, i) => ({
      id: `predmet-${predmet}`, textKlic: `moznost.lesD.zasoba.${nazvy[i]}`,
    })), `predmet-${predmety[sloupec]}`);
  }
  const vysledek = a + b + c;
  return cislo(nahoda, Z('lesD-mereni', dovednost,
    'zadani.lesD.mereni.tabulkaDohromady', 'lesD.tabulka',
    'vysvetleni.lesD.mereni.tabulkaDohromady'),
  { a, b, c, vysledek }, { typ: 'tabulka', hodnoty },
  { operace: 'data', a, b, c, vysledek }, 20, [Math.max(...hodnoty)]);
}

// --- 9. Telesa, vzory a moznosti -------------------------------------

const TELESA: TelesoDruh[] = ['krychle', 'koule', 'valec', 'jehlan', 'kuzel'];
const TVARY: TvarDruh[] = ['kruh', 'ctverec', 'trojuhelnik', 'obdelnik'];

function telesaUloha(nahoda: Nahoda, slot: number): Uloha {
  const dovednost = 'les-telesa-vzory';
  if (slot === 0) {
    const hledane = nahoda.vyber(TELESA);
    const ostatni = nahoda.zamichej(
      TELESA.filter((t) => t !== hledane),
    ).slice(0, 2);
    return vyber(nahoda, Z('lesD-telesa', dovednost,
      `zadani.lesD.telesa.najdi.${hledane}`, 'lesD.telesa',
      `vysvetleni.lesD.telesa.${hledane}`),
    { a: 1, vysledek: 1 }, { typ: 'zadny' },
    { operace: 'geometrie', a: 1, b: 0, vysledek: 1, teleso: hledane },
    [hledane, ...ostatni].map((teleso) => ({ id: `teleso-${teleso}`, teleso })),
    `teleso-${hledane}`);
  }
  if (slot === 1) {
    const hledane = nahoda.vyber(TELESA);
    const pocet = nahoda.cele(1, 5);
    const ostatni = nahoda.cele(2, 4);
    const telesa = nahoda.zamichej([
      ...Array.from({ length: pocet }, () => hledane),
      ...Array.from({ length: ostatni }, () => nahoda.vyber(
        TELESA.filter((t) => t !== hledane),
      )),
    ]);
    return cislo(nahoda, Z('lesD-telesa', dovednost,
      `zadani.lesD.telesa.pocitej.${hledane}`, 'lesD.telesaPocet',
      'vysvetleni.lesD.telesa.pocitej'),
    { a: pocet, vysledek: pocet }, { typ: 'telesa', telesa },
    {
      operace: 'geometrie', a: pocet, b: ostatni, vysledek: pocet,
      teleso: hledane,
    }, 9, [telesa.length]);
  }
  if (slot === 2) {
    // Vzor teles ABABA -> dalsi je B.
    const [prvni, druhe] = nahoda.zamichej(TELESA).slice(0, 2);
    const rada: TelesoDruh[] = [prvni, druhe, prvni, druhe, prvni];
    const ostatni = nahoda.zamichej(
      TELESA.filter((t) => t !== druhe),
    ).slice(0, 2);
    return vyber(nahoda, Z('lesD-telesa', dovednost,
      'zadani.lesD.telesa.vzor', 'lesD.vzor',
      'vysvetleni.lesD.telesa.vzor'),
    { a: 5, b: 2, vysledek: 1 }, { typ: 'telesa', telesa: rada },
    { operace: 'logika', a: 5, b: 2, vysledek: 1, teleso: druhe },
    [druhe, ...ostatni].map((teleso) => ({ id: `teleso-${teleso}`, teleso })),
    `teleso-${druhe}`);
  }
  if (slot === 3) {
    // Vzor tvaru: dve cele periody ABCABC / AABAAB, dal zacina
    // opakovani znovu (x). Kratsi AABAA slo cist i jako periodu 4
    // s jinym pokracovanim v moznostech (audit 17. 12. 2026); dve
    // cele periody jinou periodu kratsi nez rada nepripousteji.
    const zamichane = nahoda.zamichej(TVARY);
    const [x, y, z] = zamichane;
    const trojice = nahoda.dalsi() < 0.5;
    const rada: TvarDruh[] = trojice
      ? [x, y, z, x, y, z]
      : [x, x, y, x, x, y];
    const spravny = x;
    const ostatni = nahoda.zamichej(
      TVARY.filter((t) => t !== spravny),
    ).slice(0, 2);
    return vyber(nahoda, Z('lesD-telesa', dovednost,
      'zadani.lesD.telesa.vzorTvaru', 'lesD.vzor',
      'vysvetleni.lesD.telesa.vzorTvaru'),
    { a: 6, b: 3, vysledek: 1 },
    { typ: 'tvary', tvary: rada },
    { operace: 'logika', a: 6, b: 3, vysledek: 1, tvar: spravny },
    [spravny, ...ostatni].map((tvar) => ({ id: `tvar-${tvar}`, tvar })),
    `tvar-${spravny}`);
  }
  if (slot === 4) {
    // Moznosti: a druhu ovoce a b druhu napoje -> a*b dvojic.
    const a = nahoda.cele(2, 3);
    const b = nahoda.cele(2, 3);
    return cislo(nahoda, Z('lesD-telesa', dovednost,
      'zadani.lesD.telesa.moznosti', 'lesD.moznosti',
      'vysvetleni.lesD.telesa.moznosti'),
    { a, b, vysledek: a * b }, skupiny('jablko', [a, b]),
    { operace: 'krat', a, b, vysledek: a * b }, 12, [a + b]);
  }
  // Poznej teleso podle popisu.
  const hledane = nahoda.vyber(TELESA);
  const ostatni = nahoda.zamichej(
    TELESA.filter((t) => t !== hledane),
  ).slice(0, 2);
  return vyber(nahoda, Z('lesD-telesa', dovednost,
    `zadani.lesD.telesa.popis.${hledane}`, 'lesD.telesa',
    `vysvetleni.lesD.telesa.${hledane}`),
  { a: 1, vysledek: 1 }, { typ: 'zadny' },
  { operace: 'geometrie', a: 1, b: 0, vysledek: 1, teleso: hledane },
  [hledane, ...ostatni].map((teleso) => ({ id: `teleso-${teleso}`, teleso })),
  `teleso-${hledane}`);
}

export const MISE_LESA_DOPLNENI: MiseDefinice[] = [
  mise('kudy-lesem', 10, ['les-orientace-poradi'], 400, orientaceUloha),
  mise('kaminky-na-ceste', 11, ['les-ciselna-rada-sousede'], 80, radaUloha),
  mise('znamenka-na-mytine', 12, ['les-znamenka-porovnavani'], 300, znamenkaUloha),
  mise('chybejici-kaminek', 13, ['les-chybejici-cislo'], 200, chybejiciUloha),
  mise('lesni-oslava-do-deseti', 14, [
    'les-scitani-do-10', 'les-odcitani-do-10', 'les-porovnavani-do-10',
    'les-rozklad-do-10', 'les-chybejici-cislo', 'les-znamenka-porovnavani',
  ], 400, souhrnUloha),
  mise('samova-pokladnicka', 15, ['les-penize-do-20'], 300, penizeUloha),
  mise('samuv-den-v-lese', 16, ['les-den-tyden-hodiny'], 60, denUloha),
  mise('merime-a-tridime', 17, ['les-mereni-trideni-data'], 400, mereniUloha),
  mise('telesa-a-vzory-v-lese', 18, ['les-telesa-vzory'], 300, telesaUloha),
];
