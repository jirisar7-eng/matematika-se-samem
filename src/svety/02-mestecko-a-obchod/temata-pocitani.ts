import { ciselneMoznosti } from '../../mise/distraktory.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type { Moznost, Uloha } from '../../mise/typy.ts';
import {
  cislo, minusPredmety, napovedy, plusPredmety, skupinyVizual, vyber,
  type Zaklad,
} from './pomocnici.ts';

// Sablony pocitani mestecka: opakovani, prechod pres desitku,
// zavorky, cisla do 100, zaokrouhlovani, desitky, pocitani do 100
// bez prechodu a mince. Pouzivaji je hlavni i souhrnne mise.

const Z = (
  id: string, dovednostId: string, zadaniKlic: string,
  napovedaPrefix: string, vysvetleniKlic: string,
): Zaklad => ({
  id, dovednostId, zadaniKlic,
  napovedyKlice: napovedy(napovedaPrefix), vysvetleniKlic,
});

export function opakPlus(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(2, 8);
  const b = nahoda.cele(1, 10 - a);
  return plusPredmety(nahoda, Z('m2-01', 'mestecko-opakovani',
    'zadani.opak.plus', 'opak', 'vysvetleni.opak.plus'), a, b, 'jablko', 10);
}

export function opakMinus(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(4, 10);
  const b = nahoda.cele(1, a - 1);
  return minusPredmety(nahoda, Z('m2-01', 'mestecko-opakovani',
    'zadani.opak.minus', 'opak', 'vysvetleni.opak.minus'), a, b, 'siska', 10);
}

export function opakPorovnani(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(2, 10);
  let b = nahoda.cele(2, 10);
  if (b === a) b = a === 10 ? 9 : a + 1;
  const spravnaId = a > b ? 'vlevo' : 'vpravo';
  return vyber(nahoda, Z('m2-01', 'mestecko-opakovani',
    'zadani.opak.porovnani', 'opak', 'vysvetleni.opak.porovnani'),
  { a, b, vysledek: Math.max(a, b) }, skupinyVizual('zalud', [a, b]),
  { operace: 'porovnani', a, b, vysledek: Math.max(a, b) },
  [
    { id: 'vlevo', textKlic: 'moznost.vlevo' },
    { id: 'vpravo', textKlic: 'moznost.vpravo' },
    { id: 'stejne', textKlic: 'moznost.stejne' },
  ], spravnaId);
}

export function opakRozklad(nahoda: Nahoda): Uloha {
  const n = nahoda.cele(5, 10);
  const a = nahoda.cele(1, n - 1);
  const b = n - a;
  return cislo(nahoda, Z('m2-01', 'mestecko-opakovani',
    'zadani.opak.rozklad', 'opak', 'vysvetleni.opak.rozklad'),
  { n, a, b, vysledek: b }, skupinyVizual('houba', [a, b]),
  { operace: 'rozklad', a, b, vysledek: b }, 10, [n, a]);
}

export function opakDo20(nahoda: Nahoda): Uloha {
  const a = 10 + nahoda.cele(1, 6);
  const b = nahoda.cele(1, 19 - a);
  return plusPredmety(nahoda, Z('m2-01', 'mestecko-opakovani',
    'zadani.opak.do20', 'opak', 'vysvetleni.opak.plus'), a, b, 'list', 20);
}

const KONTEXTY_PLUS = ['rohliky', 'knihy', 'balonky'] as const;
const PREDMET_PLUS = { rohliky: 'rohlik', knihy: 'kniha', balonky: 'balonek' } as const;

export function prechodPlus(nahoda: Nahoda): Uloha {
  // a + b > 10 a zaroven <= 20: skutecny prechod pres desitku.
  const a = nahoda.cele(5, 9);
  const b = nahoda.cele(11 - a, Math.min(9, 20 - a));
  const kontext = nahoda.vyber(KONTEXTY_PLUS);
  const doplnek = 10 - a;
  const zbytek = b - doplnek;
  return cislo(nahoda, Z('m2-02', 'mestecko-prechod-desitky',
    `zadani.prechodPlus.${kontext}`, 'prechodPlus', 'vysvetleni.prechodPlus'),
  { a, b, doplnek, zbytek, vysledek: a + b },
  skupinyVizual(PREDMET_PLUS[kontext], [a, b]),
  { operace: 'plus', a, b, vysledek: a + b }, 20, [10, a, b, a + b - 1]);
}

export function prechodMinus(nahoda: Nahoda): Uloha {
  // a v 11..18, b tak, ze vysledek < 10: prechod pres desitku zpet.
  const a = nahoda.cele(11, 18);
  const b = nahoda.cele(a - 9, Math.min(9, a - 2));
  const kontext = nahoda.vyber(KONTEXTY_PLUS);
  const doplnek = a - 10;
  const zbytek = b - doplnek;
  return cislo(nahoda, Z('m2-03', 'mestecko-prechod-desitky',
    `zadani.prechodMinus.${kontext}`, 'prechodMinus', 'vysvetleni.prechodMinus'),
  { a, b, doplnek, zbytek, vysledek: a - b },
  {
    typ: 'skupiny',
    skupiny: [{ predmet: PREDMET_PLUS[kontext], pocet: a, preskrtnuto: b }],
  },
  { operace: 'minus', a, b, vysledek: a - b }, 20, [10, a - b + 1, b]);
}

export function zavorky(nahoda: Nahoda, druh: 'plus' | 'minus' | 'pribeh'): Uloha {
  const c = nahoda.cele(2, 9);
  if (druh === 'plus') {
    const a = nahoda.cele(3, 12);
    const b = nahoda.cele(2, Math.min(9, 20 - c - a));
    const mezivysledek = a + b;
    return cislo(nahoda, Z('m2-05', 'mestecko-zavorky',
      'zadani.zavorky.plus', 'zavorky', 'vysvetleni.zavorky.plus'),
    { a, b, c, mezivysledek, vysledek: mezivysledek + c }, { typ: 'zadny' },
    { operace: 'zavorky', a, b, c, vysledek: mezivysledek + c }, 30,
    [mezivysledek, a + c]);
  }
  const a = nahoda.cele(9, 18);
  const b = nahoda.cele(2, Math.min(9, a - 2));
  const mezivysledek = a - b;
  // Kontrola: b se zapisuje se znamenkem, vysledek = a + b + c.
  return cislo(nahoda, Z('m2-05', 'mestecko-zavorky',
    druh === 'pribeh' ? 'zadani.zavorky.pribeh' : 'zadani.zavorky.minus',
    'zavorky', 'vysvetleni.zavorky.minus'),
  { a, b, c, mezivysledek, vysledek: mezivysledek + c },
  druh === 'pribeh' ? { typ: 'skupiny', skupiny: [{ predmet: 'rohlik', pocet: a, preskrtnuto: b }, { predmet: 'rohlik', pocet: c, jinaBarva: true }] } : { typ: 'zadny' },
  { operace: 'zavorky', a, b: -b, c, vysledek: mezivysledek + c }, 30,
  [mezivysledek, a + c, a - c]);
}

export function cisla100DesitkyJednotky(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(2, 9);
  const b = nahoda.cele(1, 9);
  const vysledek = a * 10 + b;
  return cislo(nahoda, Z('m2-08', 'mestecko-cisla-do-100',
    'zadani.sto.desitkyJednotky', 'sto', 'vysvetleni.sto.desitkyJednotky'),
  { a, b, vysledek }, { typ: 'desitky', desitky: a, jednotky: b },
  { operace: 'pocet', a: a * 10, b, vysledek }, 100, [b * 10 + a, a + b]);
}

export function cisla100Soused(nahoda: Nahoda, smer: 'za' | 'pred'): Uloha {
  const a = smer === 'za' ? nahoda.cele(11, 99) : nahoda.cele(12, 100);
  const vysledek = smer === 'za' ? a + 1 : a - 1;
  const min = Math.max(0, Math.floor((a - 1) / 10) * 10);
  return cislo(nahoda, Z('m2-08', 'mestecko-cisla-do-100',
    smer === 'za' ? 'zadani.sto.soused' : 'zadani.sto.pred',
    'sto', smer === 'za' ? 'vysvetleni.sto.soused' : 'vysvetleni.sto.pred'),
  { a, vysledek },
  { typ: 'osa', min, max: min + 10, krok: 2, oznacene: [a] },
  { operace: smer === 'za' ? 'plus' : 'minus', a, b: 1, vysledek },
  100, [smer === 'za' ? a - 1 : a + 1]);
}

export function cisla100Vetsi(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(21, 99);
  let b = nahoda.cele(21, 99);
  if (b === a) b = a === 99 ? 98 : a + 1;
  const vysledek = Math.max(a, b);
  return cislo(nahoda, Z('m2-08', 'mestecko-cisla-do-100',
    'zadani.sto.vetsi', 'sto', 'vysvetleni.sto.vetsi'),
  { a, b, vysledek }, { typ: 'zadny' },
  { operace: 'porovnani', a, b, vysledek }, 100, [Math.min(a, b)]);
}

export function cisla100Pocet(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(3, 9);
  const b = nahoda.cele(0, 9);
  const vysledek = a * 10 + b;
  return cislo(nahoda, Z('m2-08', 'mestecko-cisla-do-100',
    'zadani.sto.pocet', 'sto', 'vysvetleni.sto.pocet'),
  { a, b, vysledek }, { typ: 'desitky', desitky: a, jednotky: b },
  { operace: 'pocet', a: a * 10, b, vysledek }, 100, [a + b, b * 10 + a]);
}

export function zaokrouhleni(nahoda: Nahoda): Uloha {
  const desitky = nahoda.cele(1, 9);
  const jednotky = nahoda.vyber([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const a = desitky * 10 + jednotky;
  const vysledek = Math.round(a / 10) * 10;
  const min = Math.max(0, desitky * 10 - 10);
  return cislo(nahoda, Z('m2-09', 'mestecko-zaokrouhlovani',
    nahoda.dalsi() < 0.5 ? 'zadani.zaokr' : 'zadani.zaokr.pribeh',
    'zaokr', 'vysvetleni.zaokr'),
  { a, vysledek },
  { typ: 'osa', min, max: min + 20, krok: 10, oznacene: [a] },
  { operace: 'zaokrouhleni', a, b: 10, vysledek }, 100,
  [desitky * 10, (desitky + 1) * 10, a]);
}

export function desitkyPocet(nahoda: Nahoda, druh: 'plus' | 'minus'): Uloha {
  const zapis = nahoda.dalsi() < 0.4;
  if (druh === 'plus') {
    const a = nahoda.cele(2, 7) * 10;
    const b = nahoda.cele(1, (100 - a) / 10) * 10;
    return cislo(nahoda, Z('m2-10', 'mestecko-desitky-do-100',
      zapis ? 'zadani.desitky.zapisPlus' : 'zadani.desitky.plus',
      'desitky', 'vysvetleni.desitky.plus'),
    { a, b, vysledek: a + b },
    { typ: 'desitky', desitky: a / 10, jednotky: 0, druhe: { desitky: b / 10, jednotky: 0 }, operace: 'plus' },
    { operace: 'plus', a, b, vysledek: a + b }, 100, [Math.abs(a - b)]);
  }
  const a = nahoda.cele(4, 10) * 10;
  const b = nahoda.cele(1, a / 10 - 1) * 10;
  return cislo(nahoda, Z('m2-10', 'mestecko-desitky-do-100',
    zapis ? 'zadani.desitky.zapisMinus' : 'zadani.desitky.minus',
    'desitky', 'vysvetleni.desitky.minus'),
  { a, b, vysledek: a - b },
  { typ: 'desitky', desitky: a / 10, jednotky: 0, druhe: { desitky: b / 10, jednotky: 0 }, operace: 'minus' },
  { operace: 'minus', a, b, vysledek: a - b }, 100, [a + b > 100 ? b : a + b]);
}

export function stoBezPrechodu(nahoda: Nahoda, druh: 'plus' | 'minus'): Uloha {
  const zapis = nahoda.dalsi() < 0.4;
  if (druh === 'plus') {
    const desitky = nahoda.cele(2, 8);
    const jednotky = nahoda.cele(1, 7);
    const a = desitky * 10 + jednotky;
    const b = nahoda.cele(1, 9 - jednotky);
    return cislo(nahoda, Z('m2-15', 'mestecko-do-100-bez-prechodu',
      zapis ? 'zadani.stoPocet.zapisPlus' : 'zadani.stoPocet.plus',
      'stoPocet', 'vysvetleni.stoPocet.plus'),
    { a, b, vysledek: a + b },
    { typ: 'desitky', desitky, jednotky, druhe: { desitky: 0, jednotky: b }, operace: 'plus' },
    { operace: 'plus', a, b, vysledek: a + b }, 100, [a - b, a + 10]);
  }
  const desitky = nahoda.cele(2, 9);
  const jednotky = nahoda.cele(2, 9);
  const a = desitky * 10 + jednotky;
  const b = nahoda.cele(1, jednotky);
  return cislo(nahoda, Z('m2-15', 'mestecko-do-100-bez-prechodu',
    zapis ? 'zadani.stoPocet.zapisMinus' : 'zadani.stoPocet.minus',
    'stoPocet', 'vysvetleni.stoPocet.minus'),
  { a, b, vysledek: a - b },
  { typ: 'desitky', desitky, jednotky, druhe: { desitky: 0, jednotky: b }, operace: 'minus' },
  { operace: 'minus', a, b, vysledek: a - b }, 100, [a + b > 100 ? a - 10 : a + b]);
}

export function dvojciferna(nahoda: Nahoda, druh: 'plus' | 'minus'): Uloha {
  const zapis = nahoda.dalsi() < 0.4;
  if (druh === 'plus') {
    const d1 = nahoda.cele(2, 6);
    const d2 = nahoda.cele(1, 9 - d1);
    const j1 = nahoda.cele(1, 7);
    const j2 = nahoda.cele(1, 9 - j1);
    const a = d1 * 10 + j1;
    const b = d2 * 10 + j2;
    return cislo(nahoda, Z('m2-16', 'mestecko-dvojciferna-bez-prechodu',
      zapis ? 'zadani.dvoj.zapisPlus' : 'zadani.dvoj.plus',
      'dvoj', 'vysvetleni.dvoj.plus'),
    { a, b, vysledek: a + b },
    { typ: 'desitky', desitky: d1, jednotky: j1, druhe: { desitky: d2, jednotky: j2 }, operace: 'plus' },
    { operace: 'plus', a, b, vysledek: a + b }, 100, [Math.abs(a - b)]);
  }
  const d1 = nahoda.cele(4, 9);
  const d2 = nahoda.cele(1, d1 - 1);
  const j1 = nahoda.cele(2, 9);
  const j2 = nahoda.cele(1, j1);
  const a = d1 * 10 + j1;
  const b = d2 * 10 + j2;
  return cislo(nahoda, Z('m2-16', 'mestecko-dvojciferna-bez-prechodu',
    zapis ? 'zadani.dvoj.zapisMinus' : 'zadani.dvoj.minus',
    'dvoj', 'vysvetleni.dvoj.minus'),
  { a, b, vysledek: a - b },
  { typ: 'desitky', desitky: d1, jednotky: j1, druhe: { desitky: d2, jednotky: j2 }, operace: 'minus' },
  { operace: 'minus', a, b, vysledek: a - b }, 100, [b]);
}

const MINCE_HODNOTY = [1, 2, 5, 10, 20, 50];

function castkaMoznosti(
  nahoda: Nahoda, spravna: number, kandidati: number[] = [],
): Moznost[] {
  const { hodnoty } = ciselneMoznosti(nahoda, spravna, 4, 100, kandidati);
  return hodnoty.map((hodnota) => ({
    id: `castka-${hodnota}`, textKlic: 'moznost.castka',
    parametry: { castka: hodnota },
  }));
}

export function minceSoucet(nahoda: Nahoda): Uloha {
  const pocet = nahoda.cele(3, 5);
  let hodnoty = Array.from({ length: pocet }, () => nahoda.vyber(MINCE_HODNOTY));
  let vysledek = hodnoty.reduce((s, h) => s + h, 0);
  // Pojistka oboru: soucet minci nesmi presahnout 100 (deterministicky
  // se losuje dal ze stejneho proudu seedu).
  while (vysledek > 100) {
    hodnoty = Array.from({ length: pocet }, () => nahoda.vyber(MINCE_HODNOTY));
    vysledek = hodnoty.reduce((s, h) => s + h, 0);
  }
  return vyber(nahoda, Z('m2-17', 'mestecko-mince',
    'zadani.mince.soucet', 'mince', 'vysvetleni.mince.soucet'),
  { a: vysledek, vysledek }, { typ: 'mince', hodnoty },
  { operace: 'mince', a: vysledek, b: 0, vysledek },
  castkaMoznosti(nahoda, vysledek, [hodnoty[0]]), `castka-${vysledek}`);
}

export function minceZaplat(nahoda: Nahoda): Uloha {
  // Jen skutecne mince: 100 Kc ani 100 centu mince neni,
  // text rika 'plati minci' (CZ) / 'plati mincou' (SK).
  const b = nahoda.vyber([20, 50]);
  const a = nahoda.cele(3, b - 2);
  const vysledek = b - a;
  return vyber(nahoda, Z('m2-17', 'mestecko-mince',
    'zadani.mince.zaplat', 'mince', 'vysvetleni.mince.zaplat'),
  { a, b, vysledek }, { typ: 'mince', hodnoty: [b] },
  { operace: 'mince', a, b, vysledek },
  castkaMoznosti(nahoda, vysledek, [a]), `castka-${vysledek}`);
}

// Rozklad castky na skutecne mince (50, 20, 10, 5, 2, 1).
function rozkladNaMince(castka: number): number[] {
  const mince: number[] = [];
  let zbytek = castka;
  for (const hodnota of [50, 20, 10, 5, 2, 1]) {
    while (zbytek >= hodnota) {
      mince.push(hodnota);
      zbytek -= hodnota;
    }
  }
  return mince;
}

export function minceChybi(nahoda: Nahoda): Uloha {
  const n = nahoda.vyber([30, 40, 50, 60, 80, 100]);
  const a = nahoda.cele(5, n - 3);
  const vysledek = n - a;
  return vyber(nahoda, Z('m2-17', 'mestecko-mince',
    'zadani.mince.chybi', 'mince', 'vysvetleni.mince.chybi'),
  { n, a, vysledek }, { typ: 'mince', hodnoty: rozkladNaMince(a) },
  { operace: 'mince', a, b: n, vysledek },
  castkaMoznosti(nahoda, vysledek, [n]), `castka-${vysledek}`);
}
