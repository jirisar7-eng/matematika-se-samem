import type { Nahoda } from '../../mise/nahoda.ts';
import type { Moznost, Uloha } from '../../mise/typy.ts';
import { cislo, napovedy, skupinyVizual, vyber, type Zaklad } from './pomocnici.ts';

// Vyvozeni nasobeni a deleni podle nahradniho zdroje Matyskova
// matematika: postupne 2, 3, 1, 0, 4, 5, 10, 6-9, vzdy i jako
// cast celku (polovina, tretina, ctvrtina...). Nasobeni jako
// rady v obchode, deleni jako spravedlive rozdeleni.

const Z = (
  id: string, dovednostId: string, zadaniKlic: string,
  napovedaPrefix: string, vysvetleniKlic: string,
): Zaklad => ({
  id, dovednostId, zadaniKlic,
  napovedyKlice: napovedy(napovedaPrefix), vysvetleniKlic,
});

export function nasobeni(
  nahoda: Nahoda, miseId: string, dovednostId: string,
  cinitele: number[], zapis: boolean,
): Uloha {
  const b = nahoda.vyber(cinitele);
  // Pocet rad: u nuly/jednicky vetsi rozsah, u velkych cinitelu mensi.
  const a = b === 0 || b === 1
    ? nahoda.cele(2, 9)
    : b >= 6 ? nahoda.cele(2, 6) : nahoda.cele(2, 9);
  const vysledek = a * b;
  return cislo(nahoda, Z(miseId, dovednostId,
    zapis ? 'zadani.nasobeni.zapis' : 'zadani.nasobeni.rady',
    'nasobeni', 'vysvetleni.nasobeni'),
  { a, b, vysledek },
  zapis ? { typ: 'zadny' } : skupinyVizual('rohlik', Array.from({ length: a }, () => b)),
  { operace: 'krat', a, b, vysledek }, 100, [a + b, vysledek + b, a]);
}

export function deleni(
  nahoda: Nahoda, miseId: string, dovednostId: string,
  delitele: number[], zapis: boolean,
): Uloha {
  const b = nahoda.vyber(delitele.filter((d) => d !== 0));
  const vysledek = b === 1 ? nahoda.cele(2, 12) : nahoda.cele(2, 9);
  const a = b * vysledek;
  return cislo(nahoda, Z(miseId, dovednostId,
    zapis ? 'zadani.deleni.zapis' : 'zadani.deleni.rozdel',
    'deleni', 'vysvetleni.deleni'),
  { a, b, vysledek },
  zapis ? { typ: 'zadny' } : skupinyVizual('jablko', Array.from({ length: b }, () => vysledek)),
  { operace: 'deleno', a, b, vysledek }, 100, [b, a - b]);
}

// Deleni nuly: 0 : b = 0 (jen v misi jedna a nula).
export function deleniNuly(nahoda: Nahoda, miseId: string, dovednostId: string): Uloha {
  const b = nahoda.cele(2, 9);
  return cislo(nahoda, Z(miseId, dovednostId,
    'zadani.deleni.zapis', 'deleni', 'vysvetleni.deleni'),
  { a: 0, b, vysledek: 0 },
  { typ: 'skupiny', skupiny: [{ predmet: 'jablko', pocet: 0 }] },
  { operace: 'deleno', a: 0, b, vysledek: 0 }, 20, [b, 1]);
}

const CASTI_NAZVY = [2, 3, 4, 5, 10];

export function castNazev(
  nahoda: Nahoda, miseId: string, casti: number[],
): Uloha {
  const b = nahoda.vyber(casti.filter((c) => CASTI_NAZVY.includes(c)));
  const ostatni = nahoda.zamichej(CASTI_NAZVY.filter((c) => c !== b)).slice(0, 3);
  const moznosti: Moznost[] = [b, ...ostatni].map((cast) => ({
    id: `cast-${cast}`, textKlic: `moznost.cast.${cast}`,
  }));
  return vyber(nahoda, Z(miseId, 'mestecko-cast-celku',
    'zadani.cast.nazev', 'cast', 'vysvetleni.cast.nazev'),
  { a: b, b, vysledek: 1 }, { typ: 'cast', celkem: b, zvyrazneno: 1 },
  { operace: 'cast', a: b, b, vysledek: 1 },
  moznosti, `cast-${b}`);
}

export function castPocet(
  nahoda: Nahoda, miseId: string, casti: number[],
): Uloha {
  const b = nahoda.vyber(casti);
  const vysledek = b === 1 ? nahoda.cele(2, 10) : nahoda.cele(1, Math.max(2, Math.floor(24 / b)));
  const a = b * vysledek;
  return cislo(nahoda, Z(miseId, 'mestecko-cast-celku',
    'zadani.cast.pocet', 'cast', 'vysvetleni.cast'),
  { a, b, vysledek }, { typ: 'cast', celkem: a, zvyrazneno: vysledek },
  { operace: 'cast', a, b, vysledek }, 60, [a - vysledek, b]);
}
