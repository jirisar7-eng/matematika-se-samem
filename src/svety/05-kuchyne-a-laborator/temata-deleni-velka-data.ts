import type { Moznost, Uloha } from '../../mise/typy.ts';
import {
  cislo, formatVelke, velkeCisloUloha, vyber, Z, type Nahoda,
} from './pomocnici.ts';

// Deleni dvojcifernym delitelem (propedeuticky), velka cisla
// (miliony a miliardy), zaokrouhlovani, tabulky, sloupcovy
// a carovy graf a aritmeticky prumer. Zdroj: RVP a Matyskova
// matematika 5. rocnik (kapitola 02 v Notionu); Didaktis 5
// neexistuje. SK: 2. cyklus, tabulky a grafy.

// Deleni dvojcifernym delitelem: presne, odhad, pribeh, zkouska.
export function deleniDvojciferny(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const dovednost = 'kuchyne-deleni-dvojciferny';
  const b = nahoda.cele(11, 29);
  const podil = nahoda.cele(12, 60);
  const a = b * podil;
  if (varianta % 4 === 1) {
    const odhad = Math.round(podil / 10) * 10;
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.deleni.odhad', 'deleniDvoj', 'vysvetleni.v5.deleni.odhad'),
    { a, b, mezivysledek: podil, vysledek: odhad },
    { typ: 'pisemneDeleni', a, b },
    { operace: 'deleno', a, b, vysledek: odhad }, 200,
    [odhad + 10, odhad - 10]);
  }
  if (varianta % 4 === 3) {
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.deleni.zkouska', 'deleniDvoj', 'vysvetleni.v5.deleni.zkouska'),
    { a: podil, b, vysledek: a },
    { typ: 'pisemneNasobeni', a: podil, b },
    { operace: 'krat', a: podil, b, vysledek: a }, 3000,
    [podil + b, a + b]);
  }
  return cislo(nahoda, Z(miseId, dovednost,
    varianta % 4 === 0 ? 'zadani.v5.deleni.presne' : 'zadani.v5.deleni.pribeh',
    'deleniDvoj', 'vysvetleni.v5.deleni.presne'),
  { a, b, vysledek: podil },
  { typ: 'pisemneDeleni', a, b },
  { operace: 'deleno', a, b, vysledek: podil }, 200, [podil + b]);
}

// Deleni dvojcifernym delitelem se zbytkem a prakticke zaokrouhleni.
export function deleniDvojcifernyZbytek(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const dovednost = 'kuchyne-deleni-dvojciferny';
  const b = nahoda.cele(11, 29);
  const podil = nahoda.cele(11, 55);
  const zbytek = nahoda.cele(1, b - 1);
  const a = b * podil + zbytek;
  if (varianta % 4 === 2) {
    // Kolik krabic je treba celkem: strop podilu, tedy plne
    // krabice (podil) + jedna na zbytek. Kontrola.vysledek musi
    // byt strop, jinak cislo() oznaci za spravny jen pocet
    // plnych krabic (audit 17. 12. 2026: 18 misto 19).
    const vysledek = Math.ceil(a / b);
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.deleni.krabice', 'deleniZbytek', 'vysvetleni.v5.deleni.krabice'),
    { a, b, mezivysledek: podil, zbytek, vysledek },
    { typ: 'pisemneDeleni', a, b },
    { operace: 'zbytek', a, b, c: zbytek, vysledek }, 200,
    [podil, vysledek + 1]);
  }
  if (varianta % 4 === 3) {
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.deleni.zbytekSamotny', 'deleniZbytek',
      'vysvetleni.v5.deleni.zbytekSamotny'),
    { a, b, mezivysledek: podil, vysledek: zbytek },
    { typ: 'pisemneDeleni', a, b },
    { operace: 'zbytek', a, b, c: podil, vysledek: zbytek }, 60,
    [podil]);
  }
  const moznosti: Moznost[] = [
    [podil, zbytek], [podil + 1, zbytek], [podil, zbytek + 1], [podil - 1, zbytek],
  ].filter(([, z]) => z < b).map(([p, z]) => ({
    id: `podil-${p}-zbytek-${z}`, textKlic: 'moznost.v5.zbytek',
    parametry: { podil: p, zbytek: z },
  }));
  return vyber(nahoda, Z(miseId, dovednost,
    varianta % 4 === 0 ? 'zadani.v5.deleni.seZbytkem' : 'zadani.v5.deleni.seZbytkemPribeh',
    'deleniZbytek', 'vysvetleni.v5.deleni.seZbytkem'),
  { a, b, vysledek: podil, zbytek },
  { typ: 'pisemneDeleni', a, b },
  { operace: 'zbytek', a, b, c: zbytek, vysledek: podil },
  moznosti, `podil-${podil}-zbytek-${zbytek}`);
}

// Velka cisla: miliony a miliardy po radech, porovnani, soused.
export function velkaCisla(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const dovednost = 'kuchyne-velka-cisla';
  const miliardy = varianta % 2 === 1;
  const n = miliardy
    ? nahoda.cele(1, 9) * 1000000000 + nahoda.cele(0, 999) * 1000000
      + nahoda.cele(0, 999) * 1000 + nahoda.cele(0, 999)
    : nahoda.cele(1, 9) * 1000000 + nahoda.cele(0, 999) * 1000
      + nahoda.cele(0, 999);
  const nText = formatVelke(n);
  if (varianta % 4 === 0 || varianta % 4 === 1) {
    const rad = nahoda.vyber(miliardy
      ? [1000000, 10000000, 100000000, 1000000000]
      : [1000, 10000, 100000, 1000000]);
    const vysledek = Math.floor(n / rad) % 10;
    const klic = rad === 1000 ? 'zadani.v5.velka.radTisice'
      : rad === 10000 ? 'zadani.v5.velka.radDesetitisice'
        : rad === 100000 ? 'zadani.v5.velka.radStatisice'
          : rad === 1000000 ? 'zadani.v5.velka.radMiliony'
            : rad === 10000000 ? 'zadani.v5.velka.radDesetimiliony'
              : rad === 100000000 ? 'zadani.v5.velka.radStamiliony'
                : 'zadani.v5.velka.radMiliardy';
    return cislo(nahoda, Z(miseId, dovednost,
      klic, 'velkaCisla', 'vysvetleni.v5.velka.rad'),
    { n, nText, vysledek },
    { typ: 'velkeCislo', hodnota: n },
    { operace: 'pocet', a: vysledek, b: 0, vysledek }, 20);
  }
  if (varianta % 4 === 2) {
    const b = n + nahoda.vyber([-1, 1]) * nahoda.cele(1000, 900000);
    const vysledek = Math.max(n, b);
    const moznosti: Moznost[] = [n, b].map((hodnota) => ({
      id: `cislo-${hodnota}`, popisek: formatVelke(hodnota),
      parametry: { hodnota },
    }));
    return vyber(nahoda, Z(miseId, dovednost,
      'zadani.v5.velka.porovnani', 'velkaCisla', 'vysvetleni.v5.velka.porovnani'),
    {
      n, nText, a: nText, b: formatVelke(b), bCislo: b, vysledek,
      vysledekText: formatVelke(vysledek),
    },
    { typ: 'velkeCislo', hodnota: n },
    { operace: 'porovnani', a: n, b, vysledek },
    moznosti, `cislo-${vysledek}`);
  }
  const krok = nahoda.vyber([1000, 10000, 100000]);
  const vysledek = n + krok;
  return velkeCisloUloha(nahoda, Z(miseId, dovednost,
    'zadani.v5.velka.rada', 'velkaCisla', 'vysvetleni.v5.velka.rada'),
  {
    n, nText, a: n - krok, aText: formatVelke(n - krok),
    b: nText, krok, vysledek, vysledekText: formatVelke(vysledek),
  },
  { typ: 'velkeCislo', hodnota: n },
  { operace: 'logika', a: n, b: krok, c: n, vysledek },
  vysledek, [n, n + 2 * krok, vysledek + krok]);
}

// Pocitani s velkymi cisly a zaokrouhlovani.
export function velkaPocitaniZaokr(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const dovednost = 'kuchyne-velka-pocitani';
  if (varianta % 4 === 2 || varianta % 4 === 3) {
    const rad = varianta % 4 === 2 ? 100000 : 1000000;
    const n = nahoda.cele(11, 89) * 100000 + nahoda.cele(0, 99999);
    const vysledek = Math.round(n / rad) * rad;
    return velkeCisloUloha(nahoda, Z(miseId, dovednost,
      rad === 100000 ? 'zadani.v5.velka.zaokrStatisice' : 'zadani.v5.velka.zaokrMiliony',
      'zaokrouhlovani', 'vysvetleni.v5.velka.zaokr'),
    { n, nText: formatVelke(n), vysledek, vysledekText: formatVelke(vysledek) },
    { typ: 'velkeCislo', hodnota: n },
    { operace: 'zaokrouhleni', a: n, b: rad, vysledek }, vysledek,
    [vysledek + rad, vysledek - rad, vysledek + 1]);
  }
  const a = nahoda.cele(12, 89) * 100000 + nahoda.cele(0, 9999);
  const b = nahoda.cele(11, 79) * 100000 + nahoda.cele(0, 9999);
  if (varianta % 4 === 0) {
    return velkeCisloUloha(nahoda, Z(miseId, dovednost,
      'zadani.v5.velka.plus', 'velkePocitani', 'vysvetleni.v5.velka.plus'),
    {
      a, b, aText: formatVelke(a), bText: formatVelke(b),
      vysledek: a + b, vysledekText: formatVelke(a + b),
    },
    { typ: 'pisemne', a, b, operace: 'plus' },
    { operace: 'plus', a, b, vysledek: a + b }, a + b,
    [a + b + 1, a + b - 1, Math.abs(a - b)]);
  }
  const [vetsi, mensi] = a >= b ? [a, b] : [b, a];
  return velkeCisloUloha(nahoda, Z(miseId, dovednost,
    'zadani.v5.velka.minus', 'velkePocitani', 'vysvetleni.v5.velka.minus'),
  {
    a: vetsi, b: mensi, aText: formatVelke(vetsi), bText: formatVelke(mensi),
    vysledek: vetsi - mensi, vysledekText: formatVelke(vetsi - mensi),
  },
  { typ: 'pisemne', a: vetsi, b: mensi, operace: 'minus' },
  { operace: 'minus', a: vetsi, b: mensi, vysledek: vetsi - mensi },
  vetsi - mensi, [vetsi - mensi + 1, vetsi - mensi - 1, vetsi + mensi]);
}

function hodnotyMereni(nahoda: Nahoda, pocet = 4, max = 40): number[] {
  return Array.from({ length: pocet }, () => nahoda.cele(3, max));
}

// Tabulky: cteni, soucet, rozdil, chybejici hodnota ze souctu.
export function tabulky5(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const dovednost = 'kuchyne-data-tabulky';
  const hodnoty = hodnotyMereni(nahoda);
  const [a, b, c, d] = hodnoty;
  const parametry = { a, b, c, d };
  if (varianta % 4 === 0) {
    const den = nahoda.cele(1, 4);
    const vysledek = hodnoty[den - 1];
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.tabulka.cteni', 'tabulka', 'vysvetleni.v5.tabulka.cteni'),
    { ...parametry, mezivysledek: den, vysledek },
    { typ: 'tabulka', hodnoty },
    { operace: 'data', a: den, b: 0, vysledek }, 60,
    hodnoty.filter((h) => h !== vysledek));
  }
  if (varianta % 4 === 1) {
    const vysledek = a + b + c + d;
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.tabulka.soucet', 'tabulka', 'vysvetleni.v5.tabulka.soucet'),
    { ...parametry, vysledek },
    { typ: 'tabulka', hodnoty },
    { operace: 'data', a, b, c, vysledek }, 300, [vysledek - d]);
  }
  if (varianta % 4 === 2) {
    const vysledek = Math.max(...hodnoty) - Math.min(...hodnoty);
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.tabulka.rozdil', 'tabulka', 'vysvetleni.v5.tabulka.rozdil'),
    { ...parametry, mezivysledek: Math.max(...hodnoty), vysledek },
    { typ: 'tabulka', hodnoty },
    {
      operace: 'data', a: Math.max(...hodnoty), b: Math.min(...hodnoty),
      vysledek,
    }, 60, [Math.max(...hodnoty)]);
  }
  const soucet = a + b + c + d;
  // Chybejici hodnota se nesmi prozradit: parametry bez d a vizual
  // ma na jejim miste 0, kterou Tabulka vykresli jako otaznik
  // (hodnoty mereni jsou vzdy >= 3, 0 tedy neni skutecna hodnota).
  return cislo(nahoda, Z(miseId, dovednost,
    'zadani.v5.tabulka.chybejici', 'tabulka', 'vysvetleni.v5.tabulka.chybejici'),
  { a, b, c, mezivysledek: soucet, vysledek: d },
  { typ: 'tabulka', hodnoty: [a, b, c, 0] },
  { operace: 'data', a: soucet, b: a + b + c, vysledek: d }, 60,
  [a, b, c].filter((h) => h !== d));
}

// Sloupcovy a carovy graf: cteni, nejvyssi, zmena mezi dny, soucet.
export function grafy5(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const dovednost = 'kuchyne-data-grafy';
  const hodnoty = hodnotyMereni(nahoda, 4, 30);
  const [a, b, c, d] = hodnoty;
  const parametry = { a, b, c, d };
  if (varianta % 4 === 0) {
    const den = nahoda.cele(1, 4);
    const vysledek = hodnoty[den - 1];
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.graf.sloupcovyCteni', 'graf', 'vysvetleni.v5.graf.cteni'),
    { ...parametry, mezivysledek: den, vysledek },
    { typ: 'graf', hodnoty },
    { operace: 'data', a: den, b: 0, vysledek }, 50,
    hodnoty.filter((h) => h !== vysledek));
  }
  if (varianta % 4 === 1) {
    const maxIndex = hodnoty.indexOf(Math.max(...hodnoty));
    hodnoty[maxIndex] = 30;
    for (let i = 0; i < hodnoty.length; i++) {
      if (i !== maxIndex && hodnoty[i] >= 30) hodnoty[i] = 29;
    }
    const den = maxIndex + 1;
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.graf.carovyMaxDen', 'graf', 'vysvetleni.v5.graf.maxDen'),
    {
      a: hodnoty[0], b: hodnoty[1], c: hodnoty[2], d: hodnoty[3],
      mezivysledek: 30, vysledek: den,
    },
    { typ: 'carovyGraf', hodnoty },
    { operace: 'data', a: 30, b: 2, vysledek: den }, 10,
    [1, 2, 3, 4].filter((x) => x !== den));
  }
  if (varianta % 4 === 2) {
    const vysledek = Math.abs(d - a);
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.graf.carovyZmena', 'graf', 'vysvetleni.v5.graf.zmena'),
    { ...parametry, vysledek },
    { typ: 'carovyGraf', hodnoty },
    { operace: 'data', a: Math.max(a, d), b: Math.min(a, d), vysledek },
    50, [a + d, Math.max(a, d)]);
  }
  const vysledek = b + d;
  return cislo(nahoda, Z(miseId, dovednost,
    'zadani.v5.graf.sloupcovySoucet', 'graf', 'vysvetleni.v5.graf.soucet'),
  { ...parametry, vysledek },
  { typ: 'graf', hodnoty },
  { operace: 'data', a: b, b: d, vysledek }, 100, [a + c]);
}

// Aritmeticky prumer: z hodnot, chybejici hodnota, pribeh.
export function prumer5(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const dovednost = 'kuchyne-prumer';
  const pocet = varianta % 2 === 0 ? 4 : 3;
  const prumer = nahoda.cele(6, 30);
  const hodnoty: number[] = [];
  let zbytek = prumer * pocet;
  for (let i = 0; i < pocet - 1; i++) {
    const h = nahoda.cele(3, Math.min(45, zbytek - 3 * (pocet - i - 1)));
    hodnoty.push(h);
    zbytek -= h;
  }
  hodnoty.push(zbytek);
  const soucet = prumer * pocet;
  const parametry = {
    a: hodnoty[0], b: hodnoty[1], c: hodnoty[2],
    d: hodnoty[3] ?? 0, mezivysledek: soucet,
  };
  if (varianta % 4 === 3) {
    const chybejici = hodnoty[pocet - 1];
    const znamySoucet = soucet - chybejici;
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.prumer.chybejici', 'prumer', 'vysvetleni.v5.prumer.chybejici'),
    { ...parametry, vysledek: chybejici },
    { typ: 'graf', hodnoty: hodnoty.slice(0, pocet - 1) },
    { operace: 'prumer', a: soucet, b: pocet, c: znamySoucet, vysledek: chybejici },
    80, [prumer]);
  }
  return cislo(nahoda, Z(miseId, dovednost,
    varianta % 4 === 1 ? 'zadani.v5.prumer.pribeh' : 'zadani.v5.prumer.hodnoty',
    'prumer', 'vysvetleni.v5.prumer.hodnoty'),
  { ...parametry, vysledek: prumer },
  { typ: 'graf', hodnoty },
  { operace: 'prumer', a: soucet, b: pocet, vysledek: prumer }, 80,
  [soucet]);
}
