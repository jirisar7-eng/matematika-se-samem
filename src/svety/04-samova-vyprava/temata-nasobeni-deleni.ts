import type { Moznost, Uloha } from '../../mise/typy.ts';
import { cislo, vyber, Z, type Nahoda } from './pomocnici.ts';

// Pisemne nasobeni a deleni jednocifernym delitelem, nasobeni a
// deleni 10/100/1 000, cinitele a delenci zakonceni nulami,
// deleni se zbytkem ve vetsim oboru vcetne odhadu podilu,
// kombinovane operace a rovnice (vyvozeni) podle nahradniho
// zdroje Matyskova matematika 4. rocnik a RVP. SK: nasobenie,
// delenie so zvyskom, 2. cyklus.

// Nasobeni a deleni 10, 100 a 1 000.
export function nulyOperace(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const nasobek = nahoda.vyber([10, 100, 1000]);
  if (varianta % 2 === 0) {
    const a = nahoda.cele(2, nasobek === 1000 ? 900 : 9000);
    const vysledek = a * nasobek;
    return cislo(nahoda, Z(miseId, 'vyprava-nuly',
      'zadani.v4.nuly.krat', 'nuly', 'vysvetleni.v4.nuly.krat'),
    { a, b: nasobek, vysledek }, { typ: 'zadny' },
    { operace: 'krat', a, b: nasobek, vysledek }, 1000000,
    [a * (nasobek / 10), vysledek + nasobek]);
  }
  const vysledek = nahoda.cele(2, nasobek === 1000 ? 900 : 9000);
  const a = vysledek * nasobek;
  return cislo(nahoda, Z(miseId, 'vyprava-nuly',
    'zadani.v4.nuly.deleno', 'nuly', 'vysvetleni.v4.nuly.deleno'),
  { a, b: nasobek, vysledek }, { typ: 'zadny' },
  { operace: 'deleno', a, b: nasobek, vysledek }, 1000000,
  [vysledek * 10, vysledek + 10]);
}

// Cinitel zakonceny nulami: 30 x 40, 200 x 30, 4000 : 20...
export function nulyCinitel(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  if (varianta % 2 === 0) {
    const a = nahoda.cele(2, 9) * nahoda.vyber([10, 100]);
    const b = nahoda.cele(2, 9) * nahoda.vyber([10, 100]);
    const vysledek = a * b;
    return cislo(nahoda, Z(miseId, 'vyprava-nuly',
      'zadani.v4.nuly.cinitel', 'nuly', 'vysvetleni.v4.nuly.cinitel'),
    { a, b, vysledek }, { typ: 'zadny' },
    { operace: 'krat', a, b, vysledek }, 1000000,
    [vysledek / 10, vysledek + 100]);
  }
  const b = nahoda.cele(2, 9) * nahoda.vyber([10, 100]);
  const vysledek = nahoda.cele(2, 90);
  const a = b * vysledek;
  return cislo(nahoda, Z(miseId, 'vyprava-nuly',
    'zadani.v4.nuly.delenec', 'nuly', 'vysvetleni.v4.nuly.delenec'),
  { a, b, vysledek }, { typ: 'zadny' },
  { operace: 'deleno', a, b, vysledek }, 1000000,
  [vysledek * 10, vysledek + 10]);
}

// Pisemne nasobeni jednocifernym cinitelem (i vetsi cisla).
export function pisemneNasobeni(
  nahoda: Nahoda, miseId: string, velke = false,
): Uloha {
  const a = velke ? nahoda.cele(1000, 99999) : nahoda.cele(120, 9800);
  const b = nahoda.cele(2, 9);
  const vysledek = a * b;
  return cislo(nahoda, Z(miseId, 'vyprava-pisemne-nasobeni',
    'zadani.v4.pisNasobeni.jedno', 'pisNasobeni', 'vysvetleni.v4.pisNasobeni'),
  { a, b, vysledek },
  { typ: 'pisemneNasobeni', a, b },
  { operace: 'krat', a, b, vysledek }, 1000000,
  [vysledek + a, vysledek - a, vysledek + 100, vysledek - 10]);
}

// Pisemne nasobeni dvojcifernym cinitelem (po castech).
export function pisemneNasobeniDvoj(
  nahoda: Nahoda, miseId: string,
): Uloha {
  const a = nahoda.cele(120, 4800);
  const b = nahoda.cele(12, 98);
  const vysledek = a * b;
  const desitky = Math.floor(b / 10) * 10;
  const jednotky = b % 10;
  return cislo(nahoda, Z(miseId, 'vyprava-pisemne-nasobeni',
    'zadani.v4.pisNasobeni.dvoj', 'pisNasobeniDvoj', 'vysvetleni.v4.pisNasobeniDvoj'),
  { a, b, c: desitky, mezivysledek: jednotky, vysledek },
  { typ: 'pisemneNasobeni', a, b },
  { operace: 'krat', a, b, vysledek }, 1000000,
  [a * desitky, a * jednotky, vysledek + a, vysledek - 100]);
}

// Pisemne deleni jednocifernym delitelem (beze zbytku).
export function pisemneDeleni(
  nahoda: Nahoda, miseId: string, velke = false,
): Uloha {
  const b = nahoda.cele(2, 9);
  const vysledek = velke ? nahoda.cele(1000, 90000) : nahoda.cele(120, 9800);
  const a = b * vysledek;
  return cislo(nahoda, Z(miseId, 'vyprava-pisemne-deleni',
    'zadani.v4.pisDeleni', 'pisDeleni', 'vysvetleni.v4.pisDeleni'),
  { a, b, vysledek },
  { typ: 'pisemneDeleni', a, b },
  { operace: 'deleno', a, b, vysledek }, 1000000,
  [vysledek + 100, vysledek - 100, vysledek + 10, vysledek - 1]);
}

// Deleni se zbytkem ve vetsim oboru: podil a zbytek.
export function deleniZbytekVelke(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const b = nahoda.cele(3, 9);
  const podil = nahoda.cele(12, 480);
  const zbytek = nahoda.cele(1, b - 1);
  const a = b * podil + zbytek;
  if (varianta % 3 === 2) {
    // Jen zbytek.
    return cislo(nahoda, Z(miseId, 'vyprava-deleni-zbytek',
      'zadani.v4.zbytek.samotny', 'zbytek', 'vysvetleni.v4.zbytek'),
    { a, b, podil, zbytek, vysledek: zbytek },
    { typ: 'pisemneDeleni', a, b },
    { operace: 'zbytek', a, b, c: podil, vysledek: zbytek }, 100000,
    [podil, b - zbytek]);
  }
  const moznost = (p: number, z: number): Moznost => ({
    id: `zbytek-${p}-${z}`, textKlic: 'moznost.v4.zbytek',
    parametry: { podil: p, zbytek: z },
  });
  const moznosti = [
    moznost(podil, zbytek),
    moznost(podil + 1, zbytek),
    moznost(podil - 1, zbytek),
    moznost(podil, zbytek === b - 1 ? zbytek - 1 : zbytek + 1),
  ];
  return vyber(nahoda, Z(miseId, 'vyprava-deleni-zbytek',
    varianta % 3 === 0 ? 'zadani.v4.zbytek.zapis' : 'zadani.v4.zbytek.pribeh',
    'zbytek', 'vysvetleni.v4.zbytek'),
  { a, b, podil, zbytek, vysledek: podil },
  { typ: 'pisemneDeleni', a, b },
  { operace: 'zbytek', a, b, c: zbytek, vysledek: podil },
  moznosti, `zbytek-${podil}-${zbytek}`);
}

// Odhad podilu: asi kolikrat se vejde (zaokrouhleny delenec).
export function odhadPodilu(nahoda: Nahoda, miseId: string): Uloha {
  const b = nahoda.cele(3, 9);
  const podil = nahoda.cele(20, 90) * 10;
  const a = b * podil + nahoda.cele(-b * 3, b * 3);
  const vysledek = podil;
  return cislo(nahoda, Z(miseId, 'vyprava-zaokrouhlovani-odhad',
    'zadani.v4.odhad.podil', 'odhadPodil', 'vysvetleni.v4.odhad.podil'),
  { a, b, vysledek }, { typ: 'zadny' },
  { operace: 'zaokrouhleni', a, b, c: 10, vysledek }, 10000,
  [vysledek + 10, vysledek - 10, vysledek + 100]);
}

// Kombinovane operace: zavorky a poradi ve vetsim oboru.
export function kombinovane(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  if (varianta % 3 === 0) {
    const b = nahoda.cele(3, 9);
    const c = nahoda.cele(12, 90);
    const a = nahoda.cele(120, 900);
    const mezivysledek = b * c;
    const vysledek = a + mezivysledek;
    return cislo(nahoda, Z(miseId, 'vyprava-slovni',
      'zadani.v4.kombinovane.plusKrat', 'kombinovane', 'vysvetleni.v4.kombinovane.plusKrat'),
    { a, b, c, mezivysledek, vysledek }, { typ: 'zadny' },
    { operace: 'zavorky', a, b: mezivysledek, c: 0, vysledek }, 10000,
    [(a + b) * c, vysledek + 10]);
  }
  if (varianta % 3 === 1) {
    const c = nahoda.cele(3, 9);
    const mezivysledek = nahoda.cele(20, 120);
    const b = nahoda.cele(50, 400);
    const a = c * mezivysledek + b;
    const vysledek = mezivysledek;
    return cislo(nahoda, Z(miseId, 'vyprava-slovni',
      'zadani.v4.kombinovane.zavorkaDeleno', 'kombinovane', 'vysvetleni.v4.kombinovane.zavorkaDeleno'),
    { a, b, c, mezivysledek: a - b, vysledek }, { typ: 'zadny' },
    { operace: 'deleno', a: a - b, b: c, vysledek }, 10000,
    [vysledek + 10, vysledek - 10]);
  }
  const a = nahoda.cele(20, 90);
  const b = nahoda.cele(3, 9);
  const c = nahoda.cele(15, 80);
  const mezivysledek = a * b;
  const vysledek = mezivysledek - c;
  return cislo(nahoda, Z(miseId, 'vyprava-slovni',
    'zadani.v4.kombinovane.kratMinus', 'kombinovane', 'vysvetleni.v4.kombinovane.kratMinus'),
  { a, b, c, mezivysledek, vysledek }, { typ: 'zadny' },
  { operace: 'zavorky', a: mezivysledek, b: -c, c: 0, vysledek }, 10000,
  [a * (b - c) > 0 ? a * (b - c) : vysledek + 10, vysledek + 10]);
}

// Rovnice propedeuticky: chybejici cislo (x + a = b, a . x = b...).
export function rovnice(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  if (varianta % 3 === 0) {
    const vysledek = nahoda.cele(120, 4800);
    const a = nahoda.cele(150, 3900);
    const n = vysledek + a;
    return cislo(nahoda, Z(miseId, 'vyprava-rovnice-prumer',
      'zadani.v4.rovnice.plus', 'rovnice', 'vysvetleni.v4.rovnice.plus'),
    { a, n, vysledek }, { typ: 'zadny' },
    { operace: 'minus', a: n, b: a, vysledek }, 10000,
    [n + a, vysledek + 100]);
  }
  if (varianta % 3 === 1) {
    const a = nahoda.cele(3, 9);
    const vysledek = nahoda.cele(120, 900);
    const n = a * vysledek;
    return cislo(nahoda, Z(miseId, 'vyprava-rovnice-prumer',
      'zadani.v4.rovnice.krat', 'rovnice', 'vysvetleni.v4.rovnice.krat'),
    { a, n, vysledek }, { typ: 'zadny' },
    { operace: 'deleno', a: n, b: a, vysledek }, 10000,
    [n - a, vysledek + 10]);
  }
  const a = nahoda.cele(3, 9);
  const podil = nahoda.cele(150, 4800);
  const vysledek = a * podil;
  return cislo(nahoda, Z(miseId, 'vyprava-rovnice-prumer',
    'zadani.v4.rovnice.deleno', 'rovnice', 'vysvetleni.v4.rovnice.deleno'),
  { a, n: vysledek, mezivysledek: podil, vysledek }, { typ: 'zadny' },
  { operace: 'krat', a, b: podil, vysledek }, 100000,
  [podil, vysledek + 100]);
}

// Opakovani 3. tridy v pribehu vypravy (navrat do dilny).
export function opakovaniDilny(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  if (varianta % 3 === 0) {
    const a = nahoda.cele(120, 890);
    const b = nahoda.cele(110, 870);
    const vysledek = a + b;
    return cislo(nahoda, Z(miseId, 'vyprava-opakovani',
      'zadani.v4.opakovani.plus', 'opakovani', 'vysvetleni.v4.opakovani.plus'),
    { a, b, vysledek },
    { typ: 'pisemne', a, b, operace: 'plus' },
    { operace: 'plus', a, b, vysledek }, 2000, [Math.abs(a - b)]);
  }
  if (varianta % 3 === 1) {
    const a = nahoda.cele(3, 9);
    const b = nahoda.cele(3, 9);
    const vysledek = a * b;
    return cislo(nahoda, Z(miseId, 'vyprava-opakovani',
      'zadani.v4.opakovani.krat', 'opakovani', 'vysvetleni.v4.opakovani.krat'),
    { a, b, vysledek }, { typ: 'zadny' },
    { operace: 'krat', a, b, vysledek }, 100, [a + b]);
  }
  const b = nahoda.cele(3, 9);
  const vysledek = nahoda.cele(12, 90);
  const a = b * vysledek;
  return cislo(nahoda, Z(miseId, 'vyprava-opakovani',
    'zadani.v4.opakovani.deleno', 'opakovani', 'vysvetleni.v4.opakovani.deleno'),
  { a, b, vysledek }, { typ: 'zadny' },
  { operace: 'deleno', a, b, vysledek }, 1000, [vysledek + b]);
}
