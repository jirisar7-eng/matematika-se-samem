import type { Jazyk } from '../../jadro/typy.ts';
import type { Moznost, Uloha, Vizual } from '../../mise/typy.ts';
import { cislo, vyber, Z, type Nahoda } from './pomocnici.ts';

// Cisla do 1 000 (CZ) a slovenske rozsireni do 10 000 (SK 1. cyklus,
// kapitola 02 v Notionu): radova hodnota, porovnavani, sousedi,
// zaokrouhlovani, suda/licha a rady. SK varianty jsou oznacene
// v dokumentaci sveta; cesky obor zustava do 1 000.

function stovkyVizual(n: number): Vizual {
  return {
    typ: 'stovky',
    tisice: Math.floor(n / 1000),
    stovky: Math.floor((n % 1000) / 100),
    desitky: Math.floor((n % 100) / 10),
    jednotky: n % 10,
  };
}

// Kolik stovek/desitek/jednotek (SK i tisicu) cislo ma; vizual
// stovkovych desek a svazku presne podle cisla.
export function radovaHodnota(
  nahoda: Nahoda, miseId: string, jazyk: Jazyk,
): Uloha {
  const sk = jazyk === 'sk';
  const n = sk && nahoda.dalsi() < 0.5
    ? nahoda.cele(1, 9) * 1000 + nahoda.cele(0, 9) * 100
      + nahoda.cele(0, 9) * 10 + nahoda.cele(0, 9)
    : nahoda.cele(1, 9) * 100 + nahoda.cele(0, 9) * 10 + nahoda.cele(0, 9);
  const tisice = Math.floor(n / 1000);
  const stovky = Math.floor((n % 1000) / 100);
  const desitky = Math.floor((n % 100) / 10);
  const jednotky = n % 10;
  const ktery = nahoda.vyber(
    tisice > 0 ? ['tisice', 'stovky', 'desitky', 'jednotky']
      : ['stovky', 'desitky', 'jednotky'],
  );
  const hodnoty: Record<string, number> = { tisice, stovky, desitky, jednotky };
  const vysledek = hodnoty[ktery];
  return cislo(nahoda, Z(miseId, 'dilna-cisla-1000',
    `zadani.tisic.${ktery}`, 'tisic', 'vysvetleni.tisic.rad'),
  { a: n, n, tisice, stovky, desitky, jednotky, vysledek },
  stovkyVizual(n),
  { operace: 'pocet', a: vysledek, b: 0, vysledek }, 12,
  [stovky, desitky, jednotky].filter((x) => x !== vysledek));
}

// Ktere cislo je to na obrazku (desky a svazky).
export function cisloZObrazku(
  nahoda: Nahoda, miseId: string, jazyk: Jazyk,
): Uloha {
  const sk = jazyk === 'sk';
  const tisice = sk && nahoda.dalsi() < 0.4 ? nahoda.cele(1, 9) : 0;
  const stovky = nahoda.cele(1, 9);
  const desitky = nahoda.cele(0, 9);
  const jednotky = nahoda.cele(0, 9);
  const n = tisice * 1000 + stovky * 100 + desitky * 10 + jednotky;
  return cislo(nahoda, Z(miseId, 'dilna-cisla-1000',
    'zadani.tisic.obrazek', 'tisic', 'vysvetleni.tisic.rad'),
  { a: n, n, tisice, stovky, desitky, jednotky, vysledek: n },
  stovkyVizual(n),
  { operace: 'pocet', a: n, b: 0, vysledek: n }, sk ? 10000 : 1000,
  [n + 10, n - 10, n + 100, n - 100, jednotky * 100 + desitky * 10 + stovky]);
}

// Rozklad cisla na stovky, desitky a jednotky (chybici cast).
export function rozkladTisice(
  nahoda: Nahoda, miseId: string, jazyk: Jazyk,
): Uloha {
  const sk = jazyk === 'sk';
  const tisice = sk && nahoda.dalsi() < 0.4 ? nahoda.cele(1, 9) : 0;
  const stovky = nahoda.cele(1, 9);
  const desitky = nahoda.cele(1, 9);
  const jednotky = nahoda.cele(1, 9);
  const n = tisice * 1000 + stovky * 100 + desitky * 10 + jednotky;
  const chybi = nahoda.vyber(['stovky', 'desitky', 'jednotky'] as const);
  const vysledek = { stovky: stovky * 100, desitky: desitky * 10, jednotky }[chybi];
  return cislo(nahoda, Z(miseId, 'dilna-cisla-1000',
    `zadani.tisic.rozklad.${chybi}`, 'tisic', 'vysvetleni.tisic.rozklad'),
  {
    a: n, n, tisice: tisice * 1000, stovky: stovky * 100,
    desitky: desitky * 10, jednotky, vysledek,
  },
  { typ: 'zadny' },
  { operace: 'rozklad', a: n - vysledek, b: vysledek, vysledek }, sk ? 10000 : 1000,
  [stovky, desitky, jednotky, vysledek * 10]);
}

// Soused cisla (hned pred / hned za), SK i pres tisic.
export function sousedTisice(
  nahoda: Nahoda, miseId: string, jazyk: Jazyk, smer: 'pred' | 'za',
): Uloha {
  const sk = jazyk === 'sk';
  const max = sk ? 9999 : 999;
  const a = nahoda.cele(101, max - 1);
  const vysledek = smer === 'za' ? a + 1 : a - 1;
  return cislo(nahoda, Z(miseId, 'dilna-cisla-1000',
    `zadani.tisic.${smer}`, 'tisic', `vysvetleni.tisic.${smer}`),
  { a, vysledek },
  { typ: 'osa', min: a - 2, max: a + 2, krok: 1, oznacene: [a] },
  { operace: 'pocet', a, b: smer === 'za' ? 1 : -1, vysledek },
  sk ? 10000 : 1000, [a, a + 10, a - 10]);
}

// Porovnani dvou cisel do 1 000 (SK do 10 000).
export function porovnaniTisice(
  nahoda: Nahoda, miseId: string, jazyk: Jazyk,
): Uloha {
  const sk = jazyk === 'sk';
  const max = sk ? 9999 : 999;
  let a = nahoda.cele(100, max);
  let b = nahoda.cele(100, max);
  if (a === b) b = b < max ? b + 7 : b - 7;
  if (nahoda.dalsi() < 0.5) [a, b] = [b, a];
  const vysledek = Math.max(a, b);
  // Moznosti jsou jen obe porovnavana cisla: cislo() by doplnilo
  // distraktory vysledek+1/-1 a max+1 je doslovne vetsi nez obe
  // cisla ze zadani, tedy druha spravna odpoved (audit 17. 12. 2026).
  const moznosti: Moznost[] = [a, b].map((hodnota) => ({
    id: `cislo-${hodnota}`, hodnota,
  }));
  return vyber(nahoda, Z(miseId, 'dilna-porovnavani',
    'zadani.tisic.vetsi', 'porovnaniTisic', 'vysvetleni.tisic.vetsi'),
  { a, b, vysledek }, { typ: 'zadny' },
  { operace: 'porovnani', a, b, vysledek }, moznosti, `cislo-${vysledek}`);
}

// Suda / licha cisla.
export function sudaLicha(
  nahoda: Nahoda, miseId: string, dovednostId: string, max = 1000,
): Uloha {
  const a = nahoda.cele(11, max);
  const sude = a % 2 === 0;
  const moznosti: Moznost[] = [
    { id: 'sude', textKlic: 'moznost.sude' },
    { id: 'liche', textKlic: 'moznost.liche' },
  ];
  return vyber(nahoda, Z(miseId, dovednostId,
    'zadani.tisic.sudaLicha', 'sudaLicha', 'vysvetleni.tisic.sudaLicha'),
  { a, vysledek: sude ? 0 : 1 }, { typ: 'zadny' },
  { operace: 'logika', a, b: 2, vysledek: a % 2 },
  moznosti, sude ? 'sude' : 'liche');
}

// Ciselna rada s krokem (po desitkach/stovkach i jinym krokem).
export function radaCisel(
  nahoda: Nahoda, miseId: string, jazyk: Jazyk,
): Uloha {
  const sk = jazyk === 'sk';
  const krok = nahoda.vyber([2, 5, 10, 20, 25, 50, 100]);
  const startMax = (sk ? 9000 : 900) - krok * 4;
  const a = Math.max(krok, Math.floor(nahoda.cele(1, Math.max(2, startMax)) / krok) * krok);
  const b = a + krok;
  const c = a + 2 * krok;
  const vysledek = a + 3 * krok;
  return cislo(nahoda, Z(miseId, 'dilna-porovnavani',
    'zadani.tisic.rada', 'rada', 'vysvetleni.tisic.rada'),
  { a, b, c, krok, vysledek }, { typ: 'zadny' },
  { operace: 'logika', a, b: krok, c, vysledek }, sk ? 10000 : 1000,
  [vysledek + 1, vysledek + krok, c]);
}

// Zaokrouhleni na desitky / stovky.
export function zaokrouhleni(
  nahoda: Nahoda, miseId: string, jazyk: Jazyk, na: 10 | 100,
): Uloha {
  const sk = jazyk === 'sk';
  const max = sk ? 9900 : 990;
  let a = nahoda.cele(na === 10 ? 11 : 110, max);
  if (a % na === 0) a += na === 10 ? 3 : 30;
  const vysledek = Math.round(a / na) * na;
  const dolu = Math.floor(a / na) * na;
  const nahoru = dolu + na;
  return cislo(nahoda, Z(miseId, 'dilna-zaokrouhlovani',
    na === 10 ? 'zadani.zaokr.desitky' : 'zadani.zaokr.stovky',
    'zaokrDilna', na === 10 ? 'vysvetleni.zaokr.desitky' : 'vysvetleni.zaokr.stovky'),
  { a, vysledek },
  { typ: 'osa', min: dolu, max: nahoru, krok: na / 2, oznacene: [a] },
  { operace: 'zaokrouhleni', a, b: na, vysledek }, sk ? 10000 : 1000,
  [dolu, nahoru]);
}

// Odhad: asi kolik (zaokrouhleni v pribehu dilny).
export function odhad(nahoda: Nahoda, miseId: string, jazyk: Jazyk): Uloha {
  const u = zaokrouhleni(nahoda, miseId, jazyk, 100);
  return {
    ...u,
    zadaniKlic: 'zadani.zaokr.odhad',
    vysvetleniKlic: 'vysvetleni.zaokr.stovky',
  };
}
