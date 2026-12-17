import type { Jazyk } from '../../jadro/typy.ts';
import { VZOROVY_KURZ_CZK_ZA_EUR } from '../../data/kurz.ts';
import type { Uloha } from '../../mise/typy.ts';
import {
  cislo, desetinneUloha, formatAuto, formatDesetinne, Z, type Nahoda,
} from './pomocnici.ts';

// Financni gramotnost a slovni ulohy Samovy kuchyne (5. trida):
// rozpocet, ceny a sleva propedeuticky (polovina, desetina ceny),
// kurz eura z modulu src/data/kurz.ts (deterministicke mise pouzivaji
// oznaceny vzorovy kurz, ulohyZKurzu umi zivy kurz z nactiKurz).
// CZ: koruny a desetinne ceny v Kc; SK: eura a centy, desatinne
// ceny, terminologie 2. cyklu. Texty menu jsou v lokalizaci zadani.

// Rozpocet: kolik zbyde, kolik chybi, uspora, rozdeleni rozpoctu.
export function rozpocet5(
  nahoda: Nahoda, miseId: string, varianta: number, jazyk: Jazyk,
): Uloha {
  const dovednost = 'kuchyne-finance-rozpocet';
  if (varianta % 4 === 2) {
    const tyden = nahoda.cele(20, 90);
    const tydny = nahoda.cele(3, 12);
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.rozpocet.uspora', 'rozpocet', 'vysvetleni.v5.rozpocet.uspora'),
    { a: tyden, b: tydny, vysledek: tyden * tydny },
    { typ: 'zadny' },
    { operace: 'finance', a: tyden, b: tydny, vysledek: tyden * tydny },
    2000, [tyden + tydny]);
  }
  if (varianta % 4 === 3) {
    const dil = nahoda.cele(30, 120);
    const casti = nahoda.vyber([2, 3, 4, 5]);
    const rozpocet = dil * casti;
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.rozpocet.rozdeleni', 'rozpocet', 'vysvetleni.v5.rozpocet.rozdeleni'),
    { a: rozpocet, b: casti, vysledek: dil },
    { typ: 'cast', celkem: casti, zvyrazneno: 1 },
    { operace: 'finance', a: rozpocet, b: casti, vysledek: dil },
    500, [rozpocet - dil]);
  }
  // SK rozpocet v eurech s centy, CZ v korunach (desetinne ceny).
  const rozpocetSetiny = nahoda.cele(20, 90) * 100;
  const nakupSetiny = nahoda.cele(5, 85) * 100
    + nahoda.vyber([0, 25, 50, 75, 90]);
  const chybi = varianta % 4 === 1;
  const [aSetiny, bSetiny] = chybi
    ? [rozpocetSetiny, Math.max(nakupSetiny, rozpocetSetiny + 500)]
    : [rozpocetSetiny, Math.min(nakupSetiny, rozpocetSetiny - 100)];
  const vysledek = chybi ? bSetiny - aSetiny : aSetiny - bSetiny;
  return desetinneUloha(nahoda, Z(miseId, dovednost,
    chybi ? 'zadani.v5.rozpocet.chybi' : 'zadani.v5.rozpocet.zbyde',
    'rozpocet',
    chybi ? 'vysvetleni.v5.rozpocet.chybi' : 'vysvetleni.v5.rozpocet.zbyde'),
  {
    a: formatAuto(aSetiny), b: formatAuto(bSetiny),
    aSetiny, bSetiny, vysledek: formatAuto(vysledek),
    jazyk: jazyk === 'sk' ? 1 : 0,
  },
  { typ: 'zadny' },
  { operace: 'finance', a: aSetiny, b: bSetiny, vysledek }, 2,
  [aSetiny + bSetiny]);
}

// Ceny a sleva propedeuticky: polovina a desetina ceny, soucet cen,
// vraceni z bankovky, levnejsi zbozi.
export function cenySleva5(
  nahoda: Nahoda, miseId: string, varianta: number, jazyk: Jazyk,
): Uloha {
  const dovednost = 'kuchyne-finance-ceny';
  const jazykCislo = jazyk === 'sk' ? 1 : 0;
  if (varianta % 4 === 0 || varianta % 4 === 1) {
    const polovina = varianta % 4 === 0;
    const cenaSetiny = polovina
      ? nahoda.cele(4, 60) * 100
      : nahoda.cele(2, 30) * 1000;
    const slevaSetiny = polovina ? cenaSetiny / 2 : cenaSetiny / 10;
    const vysledek = cenaSetiny - slevaSetiny;
    return desetinneUloha(nahoda, Z(miseId, dovednost,
      polovina ? 'zadani.v5.ceny.slevaPolovina' : 'zadani.v5.ceny.slevaDesetina',
      'cenySleva', 'vysvetleni.v5.ceny.sleva'),
    {
      a: formatAuto(cenaSetiny), aSetiny: cenaSetiny,
      mezivysledek: formatAuto(slevaSetiny),
      vysledek: formatAuto(vysledek), jazyk: jazykCislo,
    },
    { typ: 'zadny' },
    { operace: 'finance', a: cenaSetiny, b: slevaSetiny, vysledek }, 2,
    [slevaSetiny]);
  }
  if (varianta % 4 === 2) {
    const aSetiny = nahoda.cele(3, 40) * 100 + nahoda.vyber([0, 50, 90]);
    const bSetiny = nahoda.cele(2, 30) * 100 + nahoda.vyber([0, 25, 50]);
    const vysledek = aSetiny + bSetiny;
    return desetinneUloha(nahoda, Z(miseId, dovednost,
      'zadani.v5.ceny.soucet', 'cenySleva', 'vysvetleni.v5.ceny.soucet'),
    {
      a: formatAuto(aSetiny), b: formatAuto(bSetiny),
      aSetiny, bSetiny, vysledek: formatAuto(vysledek), jazyk: jazykCislo,
    },
    { typ: 'zadny' },
    { operace: 'finance', a: aSetiny, b: bSetiny, vysledek }, 2,
    [Math.abs(aSetiny - bSetiny)]);
  }
  const cenaSetiny = nahoda.cele(5, 90) * 100 + nahoda.vyber([0, 50]);
  const bankovkaSetiny = (Math.floor(cenaSetiny / 10000) + 1) * 10000;
  const vysledek = bankovkaSetiny - cenaSetiny;
  return desetinneUloha(nahoda, Z(miseId, dovednost,
    'zadani.v5.ceny.vraceni', 'cenySleva', 'vysvetleni.v5.ceny.vraceni'),
  {
    a: formatAuto(cenaSetiny), b: formatAuto(bankovkaSetiny),
    aSetiny: cenaSetiny, bSetiny: bankovkaSetiny,
    vysledek: formatAuto(vysledek), jazyk: jazykCislo,
  },
  { typ: 'zadny' },
  { operace: 'finance', a: bankovkaSetiny, b: cenaSetiny, vysledek }, 2,
  [cenaSetiny]);
}

// Kurz eura: prevody EUR <-> CZK podle kurzu z modulu. Mise pouziva
// oznaceny vzorovy kurz (offline, deterministicky); ulohyZKurzu
// sestavi stejne ulohy z ziveho kurzu (nactiKurz, zaokrouhleny
// na cele koruny pro deti) - zadani kurz vzdy rika nahlas.
export function kurzUloha(
  nahoda: Nahoda, miseId: string, varianta: number,
  kurzCzkZaEur: number = VZOROVY_KURZ_CZK_ZA_EUR,
): Uloha {
  const dovednost = 'kuchyne-finance-kurz';
  const kurz = Math.max(1, Math.round(kurzCzkZaEur));
  if (varianta % 4 === 1 || varianta % 4 === 3) {
    const eura = nahoda.cele(2, 40);
    const koruny = eura * kurz;
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.kurz.korunyNaEura', 'kurz', 'vysvetleni.v5.kurz.korunyNaEura'),
    { a: koruny, kurz, vysledek: eura },
    { typ: 'zadny' },
    { operace: 'finance', a: koruny, b: kurz, vysledek: eura },
    100, [koruny]);
  }
  const eura = nahoda.cele(2, 60);
  const vysledek = eura * kurz;
  return cislo(nahoda, Z(miseId, dovednost,
    varianta % 4 === 0 ? 'zadani.v5.kurz.euraNaKoruny' : 'zadani.v5.kurz.nakup',
    'kurz', 'vysvetleni.v5.kurz.euraNaKoruny'),
  { a: eura, kurz, vysledek },
  { typ: 'zadny' },
  { operace: 'finance', a: eura, b: kurz, vysledek },
  5000, [eura + kurz]);
}

export function ulohyZKurzu(
  nahoda: Nahoda, miseId: string, kurzCzkZaEur: number,
): Uloha[] {
  return [0, 1, 2, 3].map((varianta) => kurzUloha(
    nahoda, miseId, varianta, kurzCzkZaEur,
  ));
}

// Slovni ulohy o vice krocich z kuchyne a laboratore.
export function slovni5(
  nahoda: Nahoda, miseId: string, varianta: number, jazyk: Jazyk,
): Uloha {
  const dovednost = 'kuchyne-slovni';
  const jazykCislo = jazyk === 'sk' ? 1 : 0;
  if (varianta % 4 === 0) {
    // Recept: a porci po b gramech a jeste c gramu navic.
    const a = nahoda.cele(3, 12);
    const b = nahoda.cele(20, 90);
    const c = nahoda.cele(10, 80);
    const vysledek = a * b + c;
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.slovni.recept', 'slovni', 'vysvetleni.v5.slovni.recept'),
    { a, b, c, mezivysledek: a * b, vysledek, jazyk: jazykCislo },
    { typ: 'zadny' },
    { operace: 'zavorky', a: a * b, b: c, vysledek }, 2000,
    [a * b, a + b + c]);
  }
  if (varianta % 4 === 1) {
    // Nakup: a kusu po b Kc/EUR, platba bankovkou, kolik vrati.
    const a = nahoda.cele(2, 9);
    const b = nahoda.cele(6, 40);
    const cena = a * b;
    const bankovka = (Math.floor(cena / 100) + 1) * 100;
    const vysledek = bankovka - cena;
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.slovni.nakup', 'slovni', 'vysvetleni.v5.slovni.nakup'),
    {
      a, b, c: bankovka, mezivysledek: cena, vysledek, jazyk: jazykCislo,
    },
    { typ: 'zadny' },
    { operace: 'zavorky', a: bankovka, b: -cena, vysledek }, 500,
    [cena]);
  }
  if (varianta % 4 === 2) {
    // Deleni do krabic a zbytek v pribehu o dvou krocich.
    const b = nahoda.cele(11, 24);
    const podil = nahoda.cele(6, 30);
    const zbytek = nahoda.cele(1, b - 1);
    const a = b * podil + zbytek;
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.slovni.krabice', 'slovni', 'vysvetleni.v5.slovni.krabice'),
    { a, b, mezivysledek: podil, vysledek: zbytek, jazyk: jazykCislo },
    { typ: 'pisemneDeleni', a, b },
    { operace: 'zbytek', a, b, c: podil, vysledek: zbytek }, 60,
    [podil]);
  }
  // Zlomek a zbytek: z a jablek Sam pouzije 1/b, kolik zbyde.
  const b = nahoda.vyber([2, 3, 4, 5, 6]);
  const dil = nahoda.cele(4, 25);
  const a = b * dil;
  const vysledek = a - dil;
  return cislo(nahoda, Z(miseId, dovednost,
    'zadani.v5.slovni.zlomekZbytek', 'slovni', 'vysvetleni.v5.slovni.zlomekZbytek'),
  { a, b, mezivysledek: dil, vysledek, jazyk: jazykCislo },
  { typ: 'cast', celkem: b, zvyrazneno: 1 },
  { operace: 'zlomek', a, b, c: 1, vysledek }, 500, [dil]);
}

// Pomocny format pro texty financi (eura s centy / koruny).
export function formatCeny(setiny: number): string {
  return formatDesetinne(setiny, 2);
}
