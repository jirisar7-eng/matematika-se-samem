import type { Moznost, Uloha } from '../../mise/typy.ts';
import {
  cislo, krabiceVizual, radyVizual, skupinyVizual, vyber, Z, type Nahoda,
} from './pomocnici.ts';

// Cela mala nasobilka po dvojicich podle Matyskove matematiky
// (2, 3; 0, 1, 10; 4, 5; 6, 7; 8, 9), deleni jako spravedlive
// rozdeleni i obracena uloha k nasobeni, nasobeni a deleni mimo
// nasobilku rozkladem, deleni se zbytkem a cast celku.

export function nasobeni(
  nahoda: Nahoda, miseId: string, dovednostId: string,
  cinitele: number[], zapis: boolean,
): Uloha {
  const b = nahoda.vyber(cinitele);
  const a = b === 0 || b === 1 || b === 10
    ? nahoda.cele(2, 12) : nahoda.cele(2, 10);
  const vysledek = a * b;
  return cislo(nahoda, Z(miseId, dovednostId,
    zapis ? 'zadani.nasobeniDilna.zapis' : 'zadani.nasobeniDilna.rady',
    'nasobeniDilna', 'vysvetleni.nasobeniDilna'),
  { a, b, vysledek },
  zapis || vysledek > 60 ? { typ: 'zadny' } : radyVizual('sroubek', a, b),
  { operace: 'krat', a, b, vysledek }, 120, [a + b, vysledek + b, a]);
}

export function deleni(
  nahoda: Nahoda, miseId: string, dovednostId: string,
  delitele: number[], zapis: boolean,
): Uloha {
  const b = nahoda.vyber(delitele.filter((d) => d !== 0));
  const vysledek = b === 1 || b === 10 ? nahoda.cele(2, 12) : nahoda.cele(2, 10);
  const a = b * vysledek;
  return cislo(nahoda, Z(miseId, dovednostId,
    zapis ? 'zadani.deleniDilna.zapis' : 'zadani.deleniDilna.rozdel',
    'deleniDilna', 'vysvetleni.deleniDilna'),
  { a, b, vysledek },
  zapis || a > 60 ? { typ: 'zadny' } : krabiceVizual('hrebik', b, vysledek),
  { operace: 'deleno', a, b, vysledek }, 120, [b, vysledek + 1]);
}

// Cast celku: nazev casti a pocet dilku jedne casti.
const CASTI_NAZVY = [2, 3, 4, 5, 10];

export function castNazev(nahoda: Nahoda, miseId: string, casti: number[]): Uloha {
  const povolene = casti.filter((c) => CASTI_NAZVY.includes(c));
  const b = nahoda.vyber(povolene.length ? povolene : CASTI_NAZVY);
  const ostatni = nahoda.zamichej(CASTI_NAZVY.filter((c) => c !== b)).slice(0, 3);
  const moznosti: Moznost[] = [b, ...ostatni].map((cast) => ({
    id: `cast-${cast}`, textKlic: `moznost.cast.${cast}`,
  }));
  return vyber(nahoda, Z(miseId, 'dilna-zlomky',
    'zadani.castDilna.nazev', 'castDilna', 'vysvetleni.castDilna.nazev'),
  { a: b, b, vysledek: 1 }, { typ: 'cast', celkem: b, zvyrazneno: 1 },
  { operace: 'cast', a: b, b, vysledek: 1 }, moznosti, `cast-${b}`);
}

export function castPocet(nahoda: Nahoda, miseId: string, casti: number[]): Uloha {
  const b = nahoda.vyber(casti.filter((c) => c > 1));
  const vysledek = nahoda.cele(2, Math.max(3, Math.floor(36 / b)));
  const a = b * vysledek;
  return cislo(nahoda, Z(miseId, 'dilna-zlomky',
    'zadani.castDilna.pocet', 'castDilna', 'vysvetleni.castDilna.pocet'),
  { a, b, vysledek }, { typ: 'cast', celkem: a, zvyrazneno: vysledek },
  { operace: 'cast', a, b, vysledek }, 60, [a - vysledek, b]);
}

// Nasobeni mimo nasobilku rozkladem: 4 * 23 = 4*20 + 4*3,
// nasobeni 10 a 100 a uvod pisemneho nasobeni jednocifernym.
export function nasobeniRozklad(nahoda: Nahoda, miseId: string, druh: number): Uloha {
  if (druh % 3 === 2) {
    const a = nahoda.cele(3, 9);
    const b = nahoda.vyber([10, 100]);
    const vysledek = a * b;
    return cislo(nahoda, Z(miseId, 'dilna-nasobeni-rozklad',
      'zadani.rozklad.krat10', 'rozkladNasobeni', 'vysvetleni.rozklad.krat10'),
    { a, b, vysledek }, { typ: 'zadny' },
    { operace: 'krat', a, b, vysledek }, 1000, [a * 10 === vysledek ? a * 100 : a * 10, vysledek + b]);
  }
  const a = nahoda.cele(3, 9);
  const desitky = nahoda.cele(2, 8) * 10;
  const jednotky = nahoda.cele(2, 9);
  const b = desitky + jednotky;
  const vysledek = a * b;
  return cislo(nahoda, Z(miseId, 'dilna-nasobeni-rozklad',
    druh % 3 === 0 ? 'zadani.rozklad.nasobeni' : 'zadani.rozklad.pisemne',
    'rozkladNasobeni', 'vysvetleni.rozklad.nasobeni'),
  {
    a, b, desitky, jednotky,
    mezivysledek: a * desitky, druhy: a * jednotky, vysledek,
  },
  { typ: 'zadny' },
  { operace: 'krat', a, b, vysledek }, 900,
  [a * desitky + jednotky, vysledek + a, vysledek - a * 10]);
}

// Deleni mimo nasobilku rozkladem: 96 : 3 = 90:3 + 6:3, deleni 10/100.
export function deleniRozklad(nahoda: Nahoda, miseId: string, druh: number): Uloha {
  if (druh % 3 === 2) {
    const vysledek = nahoda.cele(3, 9);
    const b = nahoda.vyber([10, 100]);
    const a = vysledek * b;
    return cislo(nahoda, Z(miseId, 'dilna-deleni-rozklad',
      'zadani.rozklad.deleno10', 'rozkladDeleni', 'vysvetleni.rozklad.deleno10'),
    { a, b, vysledek }, { typ: 'zadny' },
    { operace: 'deleno', a, b, vysledek }, 20, [vysledek * 10, b === 10 ? vysledek + 10 : vysledek]);
  }
  const b = nahoda.cele(3, 9);
  const podilDesitek = nahoda.cele(2, 9);
  const podilJednotek = nahoda.cele(2, 9);
  const vysledek = podilDesitek * 10 + podilJednotek;
  const a = b * vysledek;
  return cislo(nahoda, Z(miseId, 'dilna-deleni-rozklad',
    'zadani.rozklad.deleni', 'rozkladDeleni', 'vysvetleni.rozklad.deleni'),
  {
    a, b, desitky: b * podilDesitek * 10, jednotky: b * podilJednotek,
    mezivysledek: podilDesitek * 10, druhy: podilJednotek, vysledek,
  },
  { typ: 'zadny' },
  { operace: 'deleno', a, b, vysledek }, 120,
  [podilDesitek * 10, vysledek + b]);
}

// Deleni se zbytkem: odpoved jako dvojice podil a zbytek,
// zvlast i samotny zbytek a pribeh s krabicemi.
export function deleniSeZbytkem(nahoda: Nahoda, miseId: string, druh: number): Uloha {
  const b = nahoda.cele(3, 9);
  const podil = nahoda.cele(3, 12);
  const zbytek = nahoda.cele(1, b - 1);
  const a = b * podil + zbytek;
  if (druh % 3 === 1) {
    return cislo(nahoda, Z(miseId, 'dilna-deleni-zbytek',
      'zadani.zbytek.samotny', 'zbytek', 'vysvetleni.zbytek'),
    { a, b, podil, zbytek, vysledek: zbytek },
    skupinyVizual('hrebik', [...Array.from({ length: b }, () => podil), zbytek]),
    { operace: 'zbytek', a, b, c: podil, vysledek: zbytek }, 12,
    [podil, b]);
  }
  const dvojice = (p: number, z: number): Moznost => ({
    id: `zbytek-${p}-${z}`,
    textKlic: 'moznost.zbytek',
    parametry: { podil: p, zbytek: z },
  });
  const kandidati = [
    dvojice(podil, zbytek),
    dvojice(podil + 1, zbytek),
    dvojice(podil, zbytek + 1 <= b - 1 ? zbytek + 1 : zbytek - 1),
    dvojice(podil - 1, zbytek),
  ];
  const unikatni = kandidati.filter(
    (m, i) => kandidati.findIndex((x) => x.id === m.id) === i,
  );
  return vyber(nahoda, Z(miseId, 'dilna-deleni-zbytek',
    druh % 3 === 0 ? 'zadani.zbytek.zapis' : 'zadani.zbytek.pribeh',
    'zbytek', 'vysvetleni.zbytek'),
  { a, b, podil, zbytek, vysledek: podil },
  druh % 3 === 0 ? { typ: 'zadny' } : skupinyVizual('hrebik', [...Array.from({ length: b }, () => podil), zbytek]),
  { operace: 'zbytek', a, b, c: zbytek, vysledek: podil },
  unikatni, `zbytek-${podil}-${zbytek}`);
}

// Zlomky jako cast celku: zapis, cast z mnozstvi, porovnani
// stejneho citatele a doplneni do celku.
export function zlomekZapis(nahoda: Nahoda, miseId: string): Uloha {
  const b = nahoda.vyber([2, 3, 4, 5, 6, 8, 10]);
  const a = nahoda.cele(1, b - 1);
  const moznosti: Moznost[] = [
    { id: `zlomek-${a}-${b}`, textKlic: 'moznost.zlomek', parametry: { a, b } },
    { id: `zlomek-${b}-${a}`, textKlic: 'moznost.zlomek', parametry: { a: b, b: a } },
    { id: `zlomek-${a}-${b + 1}`, textKlic: 'moznost.zlomek', parametry: { a, b: b + 1 } },
    { id: `zlomek-${a + 1}-${b}`, textKlic: 'moznost.zlomek', parametry: { a: a + 1, b } },
  ];
  const uloha = vyber(nahoda, Z(miseId, 'dilna-zlomky',
    'zadani.zlomek.zapis', 'zlomek', 'vysvetleni.zlomek.zapis'),
  { a, b, vysledek: a }, { typ: 'cast', celkem: b, zvyrazneno: a },
  { operace: 'cast', a, b, vysledek: a }, moznosti, `zlomek-${a}-${b}`);
  // Napoveda 3 nesmi rict jen citatele ("odpoved je 2" u 2/5,
  // audit 17. 12. 2026): sdilena napoveda.zlomek.3 patri
  // ciselnym uloham, zapis ma vlastni s celym zlomkem.
  return {
    ...uloha,
    napovedyKlice: [
      uloha.napovedyKlice[0], uloha.napovedyKlice[1],
      'napoveda.zlomek.zapis3',
    ],
  };
}

export function zlomekZMnozstvi(nahoda: Nahoda, miseId: string): Uloha {
  const b = nahoda.vyber([2, 3, 4, 5, 6, 10]);
  const jednaCast = nahoda.cele(2, 9);
  const a = b * jednaCast;
  const citatel = nahoda.cele(1, b - 1);
  const vysledek = citatel * jednaCast;
  return cislo(nahoda, Z(miseId, 'dilna-zlomky',
    'zadani.zlomek.mnozstvi', 'zlomek', 'vysvetleni.zlomek.mnozstvi'),
  { a, b, citatel, jednaCast, vysledek },
  { typ: 'cast', celkem: a, zvyrazneno: vysledek },
  { operace: 'krat', a: citatel, b: jednaCast, vysledek }, 100,
  [jednaCast, a - vysledek]);
}

export function zlomekDoplneni(nahoda: Nahoda, miseId: string): Uloha {
  const b = nahoda.vyber([3, 4, 5, 6, 8, 10]);
  const a = nahoda.cele(1, b - 1);
  const vysledek = b - a;
  return cislo(nahoda, Z(miseId, 'dilna-zlomky',
    'zadani.zlomek.doplneni', 'zlomek', 'vysvetleni.zlomek.doplneni'),
  { a, b, vysledek }, { typ: 'cast', celkem: b, zvyrazneno: a },
  { operace: 'minus', a: b, b: a, vysledek }, 12, [a, b]);
}
