import type { Moznost, TelesoDruh, Uloha } from '../../mise/typy.ts';
import { cislo, vyber, Z, type Nahoda } from './pomocnici.ts';

// Cas a kalendar, jednotky delky/hmotnosti/objemu a prevody,
// geometrie: obvod, plocha ve ctvercove siti, telesa a stavby,
// cesta a soumernost ve ctvercove siti.

export function hodinyCtvrt(nahoda: Nahoda, miseId: string): Uloha {
  const hodina = nahoda.cele(1, 12);
  const minuta = nahoda.vyber([0, 15, 30, 45]);
  const moznosti: Moznost[] = [0, 15, 30, 45].map((m) => ({
    id: `cas-${hodina}-${m}`,
    textKlic: `moznost.cas.${m}`,
    parametry: { hodina },
  }));
  const uloha = vyber(nahoda, Z(miseId, 'dilna-cas-kalendar',
    'zadani.casDilna.hodiny', 'casDilna', 'vysvetleni.casDilna.hodiny'),
  { a: hodina, hodina, minuta, vysledek: minuta },
  { typ: 'hodiny', hodina, minuta },
  { operace: 'cas', a: hodina, b: minuta, vysledek: minuta },
  moznosti, `cas-${hodina}-${minuta}`);
  // Napoveda 3 nesmi rict jen minuty ("odpoved je 30" u 11:30,
  // audit 17. 12. 2026): sdilena napoveda.casDilna.3 patri
  // prevodum, hodiny maji vlastni s celym casem.
  return {
    ...uloha,
    parametry: {
      ...uloha.parametry,
      casText: `${hodina}:${String(minuta).padStart(2, '0')}`,
    },
    napovedyKlice: [
      uloha.napovedyKlice[0], uloha.napovedyKlice[1],
      'napoveda.casDilna.hodiny3',
    ],
  };
}

export function casPrevod(nahoda: Nahoda, miseId: string, druh: number): Uloha {
  const prevody: Array<[string, number, number, number]> = [
    // zadani, a rozsah, nasobek, max moznosti
    ['hodinyMinuty', 2, 60, 600],
    ['minutySekundy', 2, 60, 600],
    ['dnyHodiny', 2, 24, 200],
    ['tydnyDny', 2, 7, 60],
    ['rokyMesice', 2, 12, 60],
  ];
  const [klic, , nasobek, max] = prevody[druh % prevody.length];
  const a = nahoda.cele(2, klic === 'tydnyDny' || klic === 'rokyMesice' ? 6 : 5);
  const vysledek = a * nasobek;
  return cislo(nahoda, Z(miseId, 'dilna-cas-kalendar',
    `zadani.casDilna.${klic}`, 'casDilna', `vysvetleni.casDilna.${klic}`),
  { a, b: nasobek, vysledek }, { typ: 'zadny' },
  { operace: 'cas', a, b: nasobek, vysledek }, max,
  [a * 10, vysledek + nasobek]);
}

export function kalendarUloha(nahoda: Nahoda, miseId: string, druh: number): Uloha {
  if (druh % 2 === 0) {
    const tydny = nahoda.cele(2, 4);
    const celkem = tydny * 7;
    const zvyrazneno = nahoda.cele(3, celkem - 2);
    const vysledek = celkem - zvyrazneno;
    return cislo(nahoda, Z(miseId, 'dilna-cas-kalendar',
      'zadani.casDilna.kalendar', 'kalendar', 'vysvetleni.casDilna.kalendar'),
    { a: celkem, b: zvyrazneno, vysledek },
    { typ: 'kalendar', celkem, zvyrazneno },
    { operace: 'minus', a: celkem, b: zvyrazneno, vysledek }, 31,
    [zvyrazneno, celkem]);
  }
  const a = nahoda.cele(3, 4);
  const vysledek = a * 7;
  return cislo(nahoda, Z(miseId, 'dilna-cas-kalendar',
    'zadani.casDilna.tydnyDny', 'casDilna', 'vysvetleni.casDilna.tydnyDny'),
  { a, b: 7, vysledek }, { typ: 'kalendar', celkem: vysledek, zvyrazneno: 7 },
  { operace: 'cas', a, b: 7, vysledek }, 70, [a * 5, vysledek + 7]);
}

// Jednotky: prevody tam i zpet, porovnani a soucet v jedne jednotce.
export function jednotkyDelky(nahoda: Nahoda, miseId: string, druh: number): Uloha {
  const ZAKLAD = (klic: string) => Z(
    miseId, 'dilna-jednotky-delky', klic, 'jednotkyDelky', 'vysvetleni.jednotky.delky',
  );
  if (druh % 4 === 0) {
    const a = nahoda.cele(2, 9);
    const vysledek = a * 100;
    return cislo(nahoda, ZAKLAD('zadani.jednotky.mCm'),
      { a, b: 100, vysledek }, { typ: 'zadny' },
      { operace: 'jednotky', a, b: 100, vysledek }, 1000, [a * 10, vysledek + 100]);
  }
  if (druh % 4 === 1) {
    const vysledek = nahoda.cele(2, 9);
    const a = vysledek * 1000;
    return cislo(nahoda, ZAKLAD('zadani.jednotky.mKm'),
      { a, b: 1000, vysledek }, { typ: 'zadny' },
      { operace: 'jednotky', a, b: 1000, vysledek }, 20, [vysledek * 10, vysledek + 1]);
  }
  if (druh % 4 === 2) {
    const a = nahoda.cele(3, 9);
    const vysledek = a * 10;
    return cislo(nahoda, ZAKLAD('zadani.jednotky.cmMm'),
      { a, b: 10, vysledek },
      { typ: 'usecky', delky: [a], popisky: true },
      { operace: 'jednotky', a, b: 10, vysledek }, 120, [a * 100 > 120 ? a + 10 : a * 100, vysledek + 10]);
  }
  const a = nahoda.cele(120, 480);
  const b = nahoda.cele(60, 320);
  const vysledek = a + b;
  return cislo(nahoda, ZAKLAD('zadani.jednotky.soucetCm'),
    { a, b, vysledek }, { typ: 'zadny' },
    { operace: 'plus', a, b, vysledek }, 1000, [Math.abs(a - b), vysledek + 100]);
}

export function jednotkyHmotnostObjem(
  nahoda: Nahoda, miseId: string, druh: number,
): Uloha {
  const ZAKLAD = (klic: string) => Z(
    miseId, 'dilna-jednotky-hmotnost-objem', klic,
    'jednotkyHmotnost', 'vysvetleni.jednotky.hmotnost',
  );
  if (druh % 4 === 0) {
    const a = nahoda.cele(2, 9);
    const vysledek = a * 1000;
    return cislo(nahoda, ZAKLAD('zadani.jednotky.kgG'),
      { a, b: 1000, vysledek }, { typ: 'zadny' },
      { operace: 'jednotky', a, b: 1000, vysledek }, 10000, [a * 100, vysledek + 1000]);
  }
  if (druh % 4 === 1) {
    const a = nahoda.cele(2, 8);
    const vysledek = a * 1000;
    return cislo(nahoda, ZAKLAD('zadani.jednotky.lMl'),
      { a, b: 1000, vysledek }, { typ: 'zadny' },
      { operace: 'jednotky', a, b: 1000, vysledek }, 10000, [a * 100, vysledek - 1000]);
  }
  if (druh % 4 === 2) {
    const vysledek = nahoda.cele(2, 9);
    const a = vysledek * 1000;
    return cislo(nahoda, ZAKLAD('zadani.jednotky.gKg'),
      { a, b: 1000, vysledek }, { typ: 'zadny' },
      { operace: 'jednotky', a, b: 1000, vysledek }, 20, [vysledek * 10, vysledek + 1]);
  }
  const a = nahoda.cele(250, 850);
  const b = nahoda.cele(120, 640);
  const vysledek = a + b;
  return cislo(nahoda, ZAKLAD('zadani.jednotky.soucetMl'),
    { a, b, vysledek }, { typ: 'zadny' },
    { operace: 'plus', a, b, vysledek }, 2000, [Math.abs(a - b), vysledek + 100]);
}

export function obvodUloha(nahoda: Nahoda, miseId: string, druh: number): Uloha {
  if (druh % 3 === 2) {
    const a = nahoda.cele(4, 12);
    const vysledek = 4 * a;
    return cislo(nahoda, Z(miseId, 'dilna-obvod-plocha',
      'zadani.obvod.ctverec', 'obvod', 'vysvetleni.obvod.ctverec'),
    { a, b: a, vysledek }, { typ: 'obvod', sirka: a, vyska: a },
    { operace: 'obvod', a, b: a, vysledek }, 60, [2 * a, a * a > 60 ? vysledek + 4 : a * a]);
  }
  const a = nahoda.cele(5, 16);
  let b = nahoda.cele(3, 12);
  if (b === a) b += 2;
  const vysledek = 2 * (a + b);
  return cislo(nahoda, Z(miseId, 'dilna-obvod-plocha',
    'zadani.obvod.obdelnik', 'obvod', 'vysvetleni.obvod.obdelnik'),
  { a, b, vysledek }, { typ: 'obvod', sirka: a, vyska: b },
  { operace: 'obvod', a, b, vysledek }, 80, [a + b, a * b > 80 ? vysledek + 2 : a * b]);
}

export function plochaUloha(nahoda: Nahoda, miseId: string): Uloha {
  const a = nahoda.cele(3, 9);
  const b = nahoda.cele(2, 7);
  const vysledek = a * b;
  return cislo(nahoda, Z(miseId, 'dilna-obvod-plocha',
    'zadani.plocha', 'plocha', 'vysvetleni.plocha'),
  { a, b, vysledek }, { typ: 'plocha', sirka: a, vyska: b },
  { operace: 'plocha', a, b, vysledek }, 80, [2 * (a + b), vysledek + a]);
}

const TELESA: TelesoDruh[] = ['krychle', 'jehlan', 'kuzel', 'koule', 'valec'];

export function telesaUloha(nahoda: Nahoda, miseId: string, druh: number): Uloha {
  if (druh % 2 === 1) {
    const sloupce = Array.from({ length: nahoda.cele(3, 4) }, () => nahoda.cele(1, 5));
    const vysledek = sloupce.reduce((s, x) => s + x, 0);
    return cislo(nahoda, Z(miseId, 'dilna-telesa-sit',
      'zadani.telesaDilna.stavba', 'telesaDilna', 'vysvetleni.telesaDilna.stavba'),
    { a: vysledek, b: 0, vysledek }, { typ: 'stavba', sloupce },
    { operace: 'pocet', a: vysledek, b: 0, vysledek }, 24,
    [Math.max(...sloupce), vysledek + sloupce.length]);
  }
  const hledane = nahoda.vyber(TELESA);
  const pocetHledanych = nahoda.cele(2, 4);
  const ostatni = nahoda.zamichej(TELESA.filter((t) => t !== hledane));
  const telesa = nahoda.zamichej([
    ...Array.from({ length: pocetHledanych }, () => hledane),
    ostatni[0], ostatni[1],
  ]);
  return cislo(nahoda, Z(miseId, 'dilna-telesa-sit',
    `zadani.telesaDilna.pocitej.${hledane}`, 'telesaDilna',
    'vysvetleni.telesaDilna.pocitej'),
  { a: pocetHledanych, b: 0, vysledek: pocetHledanych },
  { typ: 'telesa', telesa },
  { operace: 'geometrie', a: pocetHledanych, b: 0, vysledek: pocetHledanych, teleso: hledane },
  10, [telesa.length, pocetHledanych + 1]);
}

// Cesta ve ctvercove siti (plan dilny) a pocet ctvercu v siti.
export function sitUloha(nahoda: Nahoda, miseId: string, druh: number): Uloha {
  if (druh % 2 === 1) {
    const a = nahoda.cele(3, 8);
    const b = nahoda.cele(2, 6);
    const vysledek = a * b;
    return cislo(nahoda, Z(miseId, 'dilna-telesa-sit',
      'zadani.sitDilna.ctverce', 'sitDilna', 'vysvetleni.sitDilna.ctverce'),
    { a, b, vysledek }, { typ: 'plocha', sirka: a, vyska: b },
    { operace: 'plocha', a, b, vysledek }, 60, [a + b, 2 * (a + b)]);
  }
  const sirka = 6;
  const vyska = 5;
  let x = 0;
  let y = nahoda.cele(0, 2);
  const start: [number, number] = [x, y];
  const navstivena = new Set([`${x},${y}`]);
  let kroky = '';
  for (let i = 0; i < 40 && kroky.length < 7; i++) {
    const smer = nahoda.vyber(['R', 'R', 'D', 'U'] as const);
    const nx = x + (smer === 'R' ? 1 : 0);
    const ny = y + (smer === 'D' ? 1 : smer === 'U' ? -1 : 0);
    if (nx < 0 || nx >= sirka || ny < 0 || ny >= vyska) continue;
    if (navstivena.has(`${nx},${ny}`)) continue;
    x = nx; y = ny; kroky += smer; navstivena.add(`${x},${y}`);
  }
  const vpravo = [...kroky].filter((k) => k === 'R').length;
  const smery = ['R', 'L', 'D', 'U'];
  return cislo(nahoda, Z(miseId, 'dilna-telesa-sit',
    'zadani.sitDilna.kroky', 'sitDilna', 'vysvetleni.sitDilna.kroky'),
  { a: kroky.length, b: vpravo, vysledek: kroky.length },
  { typ: 'sit', sirka, vyska, start, kroky },
  { operace: 'sit', a: kroky.length, b: vpravo, c: smery.indexOf(kroky[0]), vysledek: kroky.length },
  20, [kroky.length + 1, vpravo]);
}
