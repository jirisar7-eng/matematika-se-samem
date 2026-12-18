import type { Uloha } from '../../mise/typy.ts';
import {
  cislo, skupinyVizual, Z, type Nahoda,
} from './pomocnici.ts';

// Scitani a odcitani: opakovani do 100, prechod desitky, penize
// (CZ koruny / SK centy a eura), pisemne pod sebou, zpameti do
// 1 000, zavorky a poradi, zkouska spravnosti, slovni ulohy.

export function plusDo100(nahoda: Nahoda, miseId: string, dovednostId: string, pribeh = true): Uloha {
  const a = nahoda.cele(23, 89);
  const b = nahoda.cele(12, Math.min(48, 100 - a));
  const vysledek = a + b;
  return cislo(nahoda, Z(miseId, dovednostId,
    pribeh ? 'zadani.sto.plus' : 'zadani.sto.zapisPlus',
    'stoPocet', 'vysvetleni.sto.plus'),
  { a, b, vysledek }, { typ: 'zadny' },
  { operace: 'plus', a, b, vysledek }, 100, [Math.abs(a - b), vysledek + 10, vysledek - 10]);
}

export function minusDo100(nahoda: Nahoda, miseId: string, dovednostId: string, pribeh = true): Uloha {
  const a = nahoda.cele(35, 99);
  const b = nahoda.cele(12, a - 11);
  const vysledek = a - b;
  return cislo(nahoda, Z(miseId, dovednostId,
    pribeh ? 'zadani.sto.minus' : 'zadani.sto.zapisMinus',
    'stoPocet', 'vysvetleni.sto.minus'),
  { a, b, vysledek }, { typ: 'zadny' },
  { operace: 'minus', a, b, vysledek }, 100, [a + b > 100 ? vysledek + 10 : a + b, vysledek + 10]);
}

// Penize: soucet minci (CZ Kc / SK centy podle textu), vraceni,
// chybejici castka a prevod stokorun/eur na koruny/centy.
export function penizeSoucet(nahoda: Nahoda, miseId: string): Uloha {
  const hodnotyMince = [1, 2, 5, 10, 20, 50];
  const pocet = nahoda.cele(3, 5);
  const hodnoty = Array.from({ length: pocet }, () => nahoda.vyber(hodnotyMince))
    .sort((x, y) => y - x);
  const vysledek = hodnoty.reduce((s, h) => s + h, 0);
  return cislo(nahoda, Z(miseId, 'dilna-penize',
    'zadani.penize.soucet', 'penize', 'vysvetleni.penize.soucet'),
  { a: vysledek, vysledek }, { typ: 'mince', hodnoty },
  { operace: 'mince', a: vysledek, b: 0, vysledek }, 250,
  [vysledek + 10, vysledek - hodnoty[hodnoty.length - 1]]);
}

export function penizeVraceni(nahoda: Nahoda, miseId: string): Uloha {
  const platba = nahoda.vyber([50, 100, 100, 200]);
  const cena = nahoda.cele(13, platba - 6);
  const vysledek = platba - cena;
  return cislo(nahoda, Z(miseId, 'dilna-penize',
    'zadani.penize.vraceni', 'penize', 'vysvetleni.penize.vraceni'),
  { a: cena, b: platba, vysledek }, { typ: 'mince', hodnoty: [platba] },
  { operace: 'mince', a: cena, b: platba, vysledek }, 200,
  [cena, vysledek + 10]);
}

export function penizeChybi(nahoda: Nahoda, miseId: string): Uloha {
  const cena = nahoda.cele(45, 240);
  const ma = nahoda.cele(15, cena - 8);
  const vysledek = cena - ma;
  const hodnoty: number[] = [];
  let zbytek = ma;
  for (const mince of [100, 50, 20, 10, 5, 2, 1]) {
    while (zbytek >= mince) { hodnoty.push(mince); zbytek -= mince; }
  }
  return cislo(nahoda, Z(miseId, 'dilna-penize',
    'zadani.penize.chybi', 'penize', 'vysvetleni.penize.chybi'),
  { a: ma, b: cena, n: cena, vysledek }, { typ: 'mince', hodnoty },
  { operace: 'mince', a: ma, b: cena, vysledek }, 250, [ma, vysledek + 10]);
}

export function penizePrevod(nahoda: Nahoda, miseId: string): Uloha {
  const a = nahoda.cele(2, 9);
  const vysledek = a * 100;
  return cislo(nahoda, Z(miseId, 'dilna-penize',
    'zadani.penize.prevod', 'penize', 'vysvetleni.penize.prevod'),
  { a, b: 100, vysledek }, { typ: 'zadny' },
  { operace: 'krat', a, b: 100, vysledek }, 1000, [a * 10, vysledek + 100]);
}

// Pisemne scitani/odcitani pod sebou (2- i 3ciferna cisla).
export function pisemnePlus(nahoda: Nahoda, miseId: string, trojciferne = false): Uloha {
  const a = trojciferne ? nahoda.cele(145, 789) : nahoda.cele(36, 89);
  const b = trojciferne
    ? nahoda.cele(128, Math.min(899, 1000 - a))
    : nahoda.cele(27, Math.min(89, 100 - a) > 27 ? 99 - a : 27);
  const vysledek = a + b;
  return cislo(nahoda, Z(miseId, 'dilna-pisemne',
    'zadani.pisemne.plus', 'pisemne', 'vysvetleni.pisemne.plus'),
  { a, b, vysledek }, { typ: 'pisemne', a, b, operace: 'plus' },
  { operace: 'plus', a, b, vysledek }, 1000,
  [vysledek + 10, vysledek - 10, Math.abs(a - b)]);
}

export function pisemneMinus(nahoda: Nahoda, miseId: string, trojciferne = false): Uloha {
  const a = trojciferne ? nahoda.cele(320, 989) : nahoda.cele(52, 99);
  const b = trojciferne ? nahoda.cele(145, a - 120) : nahoda.cele(18, a - 15);
  const vysledek = a - b;
  return cislo(nahoda, Z(miseId, 'dilna-pisemne',
    'zadani.pisemne.minus', 'pisemne', 'vysvetleni.pisemne.minus'),
  { a, b, vysledek }, { typ: 'pisemne', a, b, operace: 'minus' },
  { operace: 'minus', a, b, vysledek }, 1000,
  [vysledek + 10, vysledek - 10 > 0 ? vysledek - 10 : vysledek + 100]);
}

// Zpameti do 1 000: stovky/desitky/jednotky a prechod stovky.
export function plusDo1000(nahoda: Nahoda, miseId: string, pribeh = true): Uloha {
  const a = nahoda.cele(120, 840);
  const b = nahoda.cele(35, Math.min(360, 1000 - a));
  const vysledek = a + b;
  return cislo(nahoda, Z(miseId, 'dilna-pocitani-1000',
    pribeh ? 'zadani.tisicPocet.plus' : 'zadani.tisicPocet.zapisPlus',
    'tisicPocet', 'vysvetleni.tisicPocet.plus'),
  { a, b, vysledek }, { typ: 'zadny' },
  { operace: 'plus', a, b, vysledek }, 1000, [vysledek + 100, vysledek - 10]);
}

export function minusDo1000(nahoda: Nahoda, miseId: string, pribeh = true): Uloha {
  const a = nahoda.cele(260, 980);
  const b = nahoda.cele(45, a - 110);
  const vysledek = a - b;
  return cislo(nahoda, Z(miseId, 'dilna-pocitani-1000',
    pribeh ? 'zadani.tisicPocet.minus' : 'zadani.tisicPocet.zapisMinus',
    'tisicPocet', 'vysvetleni.tisicPocet.minus'),
  { a, b, vysledek }, { typ: 'zadny' },
  { operace: 'minus', a, b, vysledek }, 1000, [vysledek + 100, vysledek + 10]);
}

export function viceCisel(nahoda: Nahoda, miseId: string, dovednostId: string): Uloha {
  const a = nahoda.cele(24, 68);
  const b = nahoda.cele(15, 57);
  const c = nahoda.cele(12, 44);
  const vysledek = a + b + c;
  return cislo(nahoda, Z(miseId, dovednostId,
    'zadani.viceCisel', 'viceCisel', 'vysvetleni.viceCisel'),
  { a, b, c, mezivysledek: a + b, vysledek },
  { typ: 'zadny' },
  { operace: 'zavorky', a, b, c, vysledek }, 200, [a + b, vysledek + 10]);
}

// Zavorky a poradi: nejdriv zavorka, nasobeni pred scitanim.
export function zavorky(nahoda: Nahoda, miseId: string, druh: 'plus' | 'krat' | 'poradi'): Uloha {
  if (druh === 'poradi') {
    const a = nahoda.cele(12, 48);
    const b = nahoda.cele(2, 9);
    const c = nahoda.cele(2, 9);
    const vysledek = a + b * c;
    return cislo(nahoda, Z(miseId, 'dilna-zavorky',
      'zadani.zavorky.poradi', 'zavorkyDilna', 'vysvetleni.zavorky.poradi'),
    { a, b, c, mezivysledek: b * c, vysledek }, { typ: 'zadny' },
    { operace: 'zavorky', a, b: b * c, c: 0, vysledek }, 200,
    [(a + b) * c, a + b + c]);
  }
  if (druh === 'krat') {
    const a = nahoda.cele(3, 9);
    const b = nahoda.cele(2, 8);
    const c = nahoda.cele(2, 9);
    const vysledek = (a + b) * c;
    return cislo(nahoda, Z(miseId, 'dilna-zavorky',
      'zadani.zavorky.krat', 'zavorkyDilna', 'vysvetleni.zavorky.krat'),
    { a, b, c, mezivysledek: a + b, vysledek }, { typ: 'zadny' },
    { operace: 'krat', a: a + b, b: c, vysledek }, 200,
    [a + b * c, a * c + b]);
  }
  const a = nahoda.cele(25, 79);
  const b = nahoda.cele(12, a - 10);
  const c = nahoda.cele(9, 48);
  const vysledek = a - b + c;
  return cislo(nahoda, Z(miseId, 'dilna-zavorky',
    'zadani.zavorky.minusPlus', 'zavorkyDilna', 'vysvetleni.zavorky.minusPlus'),
  { a, b, c, mezivysledek: a - b, vysledek }, { typ: 'zadny' },
  { operace: 'zavorky', a: a - b, b: c, c: 0, vysledek }, 200,
  [a - (b + c) > 0 ? a - (b + c) : vysledek + 10, a + b + c > 200 ? vysledek + 10 : a + b + c]);
}

// Zkouska spravnosti a chybejici cislo (inverzni operace).
export function chybejiciCislo(nahoda: Nahoda, miseId: string, druh: 'plus' | 'minus' | 'krat'): Uloha {
  if (druh === 'krat') {
    const b = nahoda.cele(3, 9);
    const vysledek = nahoda.cele(3, 9);
    const n = b * vysledek;
    return cislo(nahoda, Z(miseId, 'dilna-zkouska',
      'zadani.zkouska.krat', 'zkouska', 'vysvetleni.zkouska.krat'),
    { a: vysledek, b, n, vysledek }, { typ: 'zadny' },
    { operace: 'deleno', a: n, b, vysledek }, 12, [b, vysledek + 1]);
  }
  if (druh === 'minus') {
    // ? - b = n: chybejici cislo (vysledek) je n + b, ne samotny
    // rozdil n. Audit 17. 12. 2026: u "? - 31 = 50" byla oznacena
    // odpoved 50 a spravnych 81 v moznostech chybelo.
    const n = nahoda.cele(18, 76);
    const b = nahoda.cele(15, 64);
    const vysledek = n + b;
    return cislo(nahoda, Z(miseId, 'dilna-zkouska',
      'zadani.zkouska.minus', 'zkouska', 'vysvetleni.zkouska.minus'),
    { a: vysledek, b, n, vysledek }, { typ: 'zadny' },
    { operace: 'plus', a: n, b, vysledek }, 150, [n, b]);
  }
  const a = nahoda.cele(24, 79);
  const vysledek = nahoda.cele(16, 68);
  const n = a + vysledek;
  return cislo(nahoda, Z(miseId, 'dilna-zkouska',
    'zadani.zkouska.plus', 'zkouska', 'vysvetleni.zkouska.plus'),
  { a, b: vysledek, n, vysledek }, { typ: 'zadny' },
  { operace: 'minus', a: n, b: a, vysledek }, 150, [n, a]);
}

// Slovni ulohy o vice krocich (puvodni pribehy z dilny).
export function slovniUloha(nahoda: Nahoda, miseId: string, druh: number): Uloha {
  const ZAKLAD = (klic: string, vysv: string) => Z(
    miseId, 'dilna-slovni', klic, 'slovni', vysv,
  );
  if (druh % 4 === 0) {
    // Koupil a prken, b pouzil na lavicku, pak koupil c dalsich.
    const a = nahoda.cele(24, 68);
    const b = nahoda.cele(9, a - 8);
    const c = nahoda.cele(11, 39);
    const vysledek = a - b + c;
    return cislo(nahoda, ZAKLAD('zadani.slovni.prkna', 'vysvetleni.slovni.prkna'),
      { a, b, c, mezivysledek: a - b, vysledek }, { typ: 'zadny' },
      { operace: 'zavorky', a: a - b, b: c, c: 0, vysledek }, 150,
      [a - b, a + b + c > 150 ? vysledek + 10 : a + b + c]);
  }
  if (druh % 4 === 1) {
    // a krabic po b sroubcich, c sroubku jeste volnych.
    const a = nahoda.cele(3, 9);
    const b = nahoda.cele(4, 9);
    const c = nahoda.cele(5, 28);
    const vysledek = a * b + c;
    return cislo(nahoda, ZAKLAD('zadani.slovni.krabice', 'vysvetleni.slovni.krabice'),
      { a, b, c, mezivysledek: a * b, vysledek },
      skupinyVizual('sroubek', [...Array.from({ length: a }, () => b), c]),
      { operace: 'zavorky', a: a * b, b: c, c: 0, vysledek }, 150,
      [a * b, (a + c) * b > 150 ? vysledek + 10 : (a + c) * b]);
  }
  if (druh % 4 === 2) {
    // Rozdeli a hrebiku do b krabic, v kazde stejne, c krabic navic?
    const b = nahoda.cele(3, 9);
    const vKazde = nahoda.cele(4, 9);
    const a = b * vKazde;
    const c = nahoda.cele(2, 6);
    const vysledek = vKazde * c;
    return cislo(nahoda, ZAKLAD('zadani.slovni.rozdel', 'vysvetleni.slovni.rozdel'),
      { a, b, c, mezivysledek: vKazde, vysledek },
      skupinyVizual('hrebik', Array.from({ length: b }, () => vKazde)),
      { operace: 'krat', a: vKazde, b: c, vysledek }, 100,
      [vKazde, a]);
  }
  // Cena: a kusy po b korunach/centech, plati c, kolik vrati.
  const a = nahoda.cele(2, 6);
  const b = nahoda.cele(12, 38);
  const cena = a * b;
  const c = cena + nahoda.cele(9, 60);
  const vysledek = c - cena;
  return cislo(nahoda, ZAKLAD('zadani.slovni.nakup', 'vysvetleni.slovni.nakup'),
    { a, b, c, mezivysledek: cena, vysledek }, { typ: 'zadny' },
    { operace: 'minus', a: c, b: cena, vysledek }, 300,
    [cena, vysledek + 10]);
}
