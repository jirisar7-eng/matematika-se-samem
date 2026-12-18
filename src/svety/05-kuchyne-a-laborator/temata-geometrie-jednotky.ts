import type { Moznost, Uloha } from '../../mise/typy.ts';
import {
  cislo, desetinneUloha, formatAuto, vyber, Z, type Nahoda,
} from './pomocnici.ts';

// Geometrie a jednotky Samovy kuchyne a laboratore (5. trida):
// trojuhelnik a uhly, kruh a kruznice, souradnicova sit, povrch
// kvadru propedeuticky (sit a male rozmery) a prevody jednotek
// vcetne desetinnych. Zdroj: RVP a Matyskova matematika 5,
// Geometrie (souradnicovy system, povrch kvadru); kapitola 02.
// SK: trojuholnik, kruh a kruznica, suradnicova siet, kvader.

// Trojuhelnik a uhly: treti uhel, obvod, druh podle uhlu, primy uhel.
export function trojuhelnikUhly5(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const dovednost = 'kuchyne-geometrie-trojuhelnik-uhly';
  if (varianta % 4 === 1) {
    const a = nahoda.cele(4, 15);
    const b = nahoda.cele(4, 15);
    const c = nahoda.cele(Math.abs(a - b) + 1, a + b - 1);
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.trojuhelnik.obvod', 'trojuhelnik', 'vysvetleni.v5.trojuhelnik.obvod'),
    { a, b, c, vysledek: a + b + c },
    { typ: 'trojuhelnikStrany', strany: [a, b, c] },
    { operace: 'obvod', a, b, c, vysledek: a + b + c }, 80, [a + b]);
  }
  if (varianta % 4 === 2) {
    const druh = nahoda.vyber(['ostrouhly', 'pravouhly', 'tupouhly'] as const);
    const uhly: [number, number, number] = druh === 'pravouhly'
      ? [90, nahoda.cele(25, 60), 0]
      : druh === 'tupouhly'
        ? [nahoda.cele(95, 130), nahoda.cele(20, 40), 0]
        : [nahoda.cele(50, 70), nahoda.cele(50, 70), 0];
    uhly[2] = 180 - uhly[0] - uhly[1];
    const moznosti: Moznost[] = (['ostrouhly', 'pravouhly', 'tupouhly'] as const)
      .map((d) => ({ id: `trojuhelnik-${d}`, textKlic: `moznost.v5.trojuhelnik.${d}` }));
    return vyber(nahoda, Z(miseId, dovednost,
      'zadani.v5.trojuhelnik.druh', 'trojuhelnik', 'vysvetleni.v5.trojuhelnik.druh'),
    { a: uhly[0], b: uhly[1], c: uhly[2], vysledek: Math.max(...uhly) },
    { typ: 'trojuhelnikUhly', uhly },
    { operace: 'geometrie', a: Math.max(...uhly), b: 180, vysledek: Math.max(...uhly) },
    moznosti, `trojuhelnik-${druh}`);
  }
  if (varianta % 4 === 3) {
    const a = nahoda.cele(25, 155);
    const vysledek = 180 - a;
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.uhel.primy', 'uhly', 'vysvetleni.v5.uhel.primy'),
    { a, vysledek },
    { typ: 'uhly', uhly: [a] },
    { operace: 'geometrie', a, b: 180, vysledek }, 200, [90 - Math.min(a, 89)]);
  }
  const a = nahoda.cele(30, 90);
  const b = nahoda.cele(30, 150 - a);
  const vysledek = 180 - a - b;
  return cislo(nahoda, Z(miseId, dovednost,
    'zadani.v5.trojuhelnik.tretiUhel', 'trojuhelnik',
    'vysvetleni.v5.trojuhelnik.tretiUhel'),
  { a, b, mezivysledek: a + b, vysledek },
  { typ: 'trojuhelnikUhly', uhly: [a, b, 0] },
  { operace: 'geometrie', a, b, vysledek }, 200, [a + b]);
}

// Kruh a kruznice: polomer a prumer, rozliseni kruhu a kruznice.
export function kruh5(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const dovednost = 'kuchyne-geometrie-kruh';
  const polomer = nahoda.cele(2, 15);
  if (varianta % 4 === 2) {
    const druh = nahoda.vyber(['kruh', 'kruznice'] as const);
    const moznosti: Moznost[] = (['kruh', 'kruznice'] as const).map((d) => ({
      id: `kruh-${d}`, textKlic: `moznost.v5.kruh.${d}`,
    }));
    return vyber(nahoda, Z(miseId, dovednost,
      'zadani.v5.kruh.druh', 'kruh', 'vysvetleni.v5.kruh.druh'),
    { a: polomer, vysledek: druh === 'kruh' ? 1 : 2 },
    { typ: 'kruh', polomer, druh },
    { operace: 'geometrie', a: polomer, b: 0, vysledek: druh === 'kruh' ? 1 : 2 },
    moznosti, `kruh-${druh}`);
  }
  if (varianta % 4 === 1) {
    const prumer = polomer * 2;
    // Text rika "Kruh ma prumer...", vizual proto musi byt kruh
    // (vyplneny), ne kruznice; popisek polomeru se skryva, protoze
    // polomer je hledana odpoved (audit 17. 12. 2026).
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.kruh.polomerZprumeru', 'kruh', 'vysvetleni.v5.kruh.polomer'),
    { a: prumer, vysledek: polomer },
    { typ: 'kruh', polomer, druh: 'kruh', skrytPopisek: true },
    { operace: 'geometrie', a: prumer, b: 2, vysledek: polomer }, 40,
    [prumer]);
  }
  if (varianta % 4 === 3) {
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.kruh.dvaPolomery', 'kruh', 'vysvetleni.v5.kruh.prumer'),
    { a: polomer, vysledek: polomer * 2 },
    { typ: 'kruh', polomer, druh: 'kruh' },
    { operace: 'geometrie', a: polomer, b: 2, vysledek: polomer * 2 }, 60,
    [polomer + 2]);
  }
  return cislo(nahoda, Z(miseId, dovednost,
    'zadani.v5.kruh.prumer', 'kruh', 'vysvetleni.v5.kruh.prumer'),
  { a: polomer, vysledek: polomer * 2 },
  { typ: 'kruh', polomer, druh: 'kruznice' },
  { operace: 'geometrie', a: polomer, b: 2, vysledek: polomer * 2 }, 60,
  [polomer]);
}

// Souradnicova sit: cteni souradnic, vyber dvojice, posun bodu.
export function souradnice5(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const dovednost = 'kuchyne-geometrie-souradnice';
  const sirka = 6;
  const vyska = 5;
  const x = nahoda.cele(1, sirka - 1);
  const y = nahoda.cele(1, vyska - 1);
  const vizual = { typ: 'souradnice' as const, sirka, vyska, x, y };
  if (varianta % 4 === 0) {
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.souradnice.x', 'souradnice', 'vysvetleni.v5.souradnice.x'),
    { a: x, b: y, vysledek: x }, vizual,
    { operace: 'geometrie', a: x, b: y, vysledek: x }, 10, [y]);
  }
  if (varianta % 4 === 1) {
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.souradnice.y', 'souradnice', 'vysvetleni.v5.souradnice.y'),
    { a: x, b: y, vysledek: y }, vizual,
    { operace: 'geometrie', a: x, b: y, vysledek: y }, 10, [x]);
  }
  if (varianta % 4 === 3) {
    // Posun se vybira jen takovy, aby bod zustal v siti cely:
    // zadny clamp, text posunu pak vzdy odpovida skutecnemu posunu
    // (vcetne smeru dy nahoru/dolu podle znamenka).
    const dx = nahoda.vyber([-2, -1, 1, 2]
      .filter((krok) => x + krok >= 0 && x + krok <= sirka));
    const dy = nahoda.vyber([-1, 1]
      .filter((krok) => y + krok >= 0 && y + krok <= vyska));
    const nx = x + dx;
    const ny = y + dy;
    const kandidati: Array<[number, number]> = [
      [nx, ny], [ny, nx], [x, y], [nx, y],
    ];
    const videne = new Set<string>();
    const moznosti: Moznost[] = [];
    for (const [mx, my] of kandidati) {
      const id = `bod-${mx}-${my}`;
      if (!videne.has(id) && mx >= 0 && mx <= sirka && my >= 0 && my <= vyska) {
        videne.add(id);
        moznosti.push({ id, popisek: `[${mx}, ${my}]`, parametry: { x: mx, y: my } });
      }
    }
    return vyber(nahoda, Z(miseId, dovednost,
      dx > 0
        ? (dy > 0
          ? 'zadani.v5.souradnice.posunVpravo'
          : 'zadani.v5.souradnice.posunVpravoDolu')
        : (dy > 0
          ? 'zadani.v5.souradnice.posunVlevo'
          : 'zadani.v5.souradnice.posunVlevoDolu'),
      'souradnice', 'vysvetleni.v5.souradnice.posun'),
    {
      a: x, b: y, c: Math.abs(dx), d: dy, e: Math.abs(dy),
      mezivysledek: nx, vysledek: ny,
    },
    vizual,
    { operace: 'geometrie', a: x, b: y, c: dx, vysledek: ny },
    moznosti, `bod-${nx}-${ny}`);
  }
  const kandidati: Array<[number, number]> = [
    [x, y], [y, x], [x + 1, y], [x, y + 1],
  ];
  const videne = new Set<string>();
  const moznosti: Moznost[] = [];
  for (const [mx, my] of kandidati) {
    const id = `bod-${mx}-${my}`;
    if (!videne.has(id)) {
      videne.add(id);
      moznosti.push({ id, popisek: `[${mx}, ${my}]`, parametry: { x: mx, y: my } });
    }
  }
  return vyber(nahoda, Z(miseId, dovednost,
    'zadani.v5.souradnice.dvojice', 'souradnice', 'vysvetleni.v5.souradnice.dvojice'),
  { a: x, b: y, vysledek: x },
  vizual,
  { operace: 'geometrie', a: x, b: y, vysledek: x },
  moznosti, `bod-${x}-${y}`);
}

// Povrch kvadru propedeuticky: steny/hrany/vrcholy, obsah steny,
// povrch maleho kvadru a krychle ze site.
export function povrchKvadr5(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const dovednost = 'kuchyne-geometrie-povrch';
  const a = nahoda.cele(2, 6);
  const b = nahoda.cele(2, 5);
  const c = nahoda.cele(2, 4);
  const vizual = { typ: 'kvadrSit' as const, a, b, c };
  if (varianta % 4 === 0) {
    const druh = nahoda.vyber(['steny', 'hrany', 'vrcholy'] as const);
    const vysledek = druh === 'steny' ? 6 : druh === 'hrany' ? 12 : 8;
    return cislo(nahoda, Z(miseId, dovednost,
      `zadani.v5.kvadr.${druh}`, 'povrch', 'vysvetleni.v5.kvadr.pocet'),
    { a, b, c, vysledek }, vizual,
    { operace: 'geometrie', a, b, c, vysledek }, 20,
    [6, 8, 12].filter((h) => h !== vysledek));
  }
  if (varianta % 4 === 1) {
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.kvadr.stena', 'povrch', 'vysvetleni.v5.kvadr.stena'),
    { a, b, c, vysledek: a * b }, vizual,
    { operace: 'plocha', a, b, vysledek: a * b }, 100, [a + b, b * c]);
  }
  if (varianta % 4 === 3) {
    const hrana = nahoda.cele(2, 6);
    const vysledek = 6 * hrana * hrana;
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.kvadr.krychle', 'povrch', 'vysvetleni.v5.kvadr.krychle'),
    { a: hrana, b: hrana, c: hrana, mezivysledek: hrana * hrana, vysledek },
    { typ: 'kvadrSit', a: hrana, b: hrana, c: hrana },
    { operace: 'geometrie', a: hrana, b: 6, vysledek }, 300,
    [hrana * hrana, 4 * hrana * hrana]);
  }
  const vysledek = 2 * (a * b + b * c + a * c);
  return cislo(nahoda, Z(miseId, dovednost,
    'zadani.v5.kvadr.povrch', 'povrch', 'vysvetleni.v5.kvadr.povrch'),
  {
    a, b, c, mezivysledek: a * b + b * c + a * c, vysledek,
  },
  vizual,
  { operace: 'geometrie', a, b, c, vysledek }, 300,
  [a * b + b * c + a * c, a * b * c]);
}

// Jednotky a prevody vcetne desetinnych (hmotnost, objem, delka, cas).
export function jednotky5(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const dovednost = 'kuchyne-jednotky';
  const druh = varianta % 6;
  if (druh === 0) {
    // 1,5 kg = 1500 g
    const setiny = nahoda.cele(5, 45) * 10;
    const vysledek = setiny * 10;
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.jednotky.kgNaG', 'jednotky', 'vysvetleni.v5.jednotky.kgNaG'),
    { a: formatAuto(setiny), aSetiny: setiny, vysledek },
    { typ: 'desetinne', setiny, mista: 1 },
    { operace: 'jednotky', a: setiny, b: 10, vysledek }, 10000,
    [setiny * 100]);
  }
  if (druh === 1) {
    // 250 cm = 2,5 m
    const cm = nahoda.cele(11, 49) * 10;
    const vysledek = cm;
    return desetinneUloha(nahoda, Z(miseId, dovednost,
      'zadani.v5.jednotky.cmNaM', 'jednotky', 'vysvetleni.v5.jednotky.cmNaM'),
    { a: cm, aSetiny: cm, vysledek: formatAuto(vysledek) },
    { typ: 'zadny' },
    { operace: 'jednotky', a: cm, b: 100, vysledek }, 2,
    [cm * 10]);
  }
  if (druh === 2) {
    const litry = nahoda.cele(1, 9);
    const ml = nahoda.vyber([0, 250, 500, 750]);
    const vysledek = litry * 1000 + ml;
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.jednotky.lNaMl', 'jednotky', 'vysvetleni.v5.jednotky.lNaMl'),
    { a: litry, b: ml, vysledek },
    { typ: 'zadny' },
    { operace: 'jednotky', a: litry, b: 1000, c: ml, vysledek }, 20000,
    [litry * 100 + ml]);
  }
  if (druh === 3) {
    const km = nahoda.cele(2, 30);
    const m = nahoda.cele(1, 9) * 100;
    const vysledek = km * 1000 + m;
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.jednotky.kmNaM', 'jednotky', 'vysvetleni.v5.jednotky.kmNaM'),
    { a: km, b: m, vysledek },
    { typ: 'zadny' },
    { operace: 'jednotky', a: km, b: 1000, c: m, vysledek }, 50000,
    [km * 100 + m]);
  }
  if (druh === 4) {
    const hodiny = nahoda.cele(1, 5);
    const minuty = nahoda.vyber([15, 20, 30, 45]);
    const vysledek = hodiny * 60 + minuty;
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.jednotky.hNaMin', 'jednotky', 'vysvetleni.v5.jednotky.hNaMin'),
    { a: hodiny, b: minuty, vysledek },
    { typ: 'hodiny', hodina: hodiny, minuta: minuty },
    { operace: 'jednotky', a: hodiny, b: 60, c: minuty, vysledek }, 600,
    [hodiny * 100 + minuty]);
  }
  // Soucet hmotnosti v gramech: a g + b kg.
  const gramy = nahoda.cele(2, 9) * 100;
  const kg = nahoda.cele(1, 5);
  const vysledek = gramy + kg * 1000;
  return cislo(nahoda, Z(miseId, dovednost,
    'zadani.v5.jednotky.soucetHmotnosti', 'jednotky',
    'vysvetleni.v5.jednotky.soucetHmotnosti'),
  { a: gramy, b: kg, vysledek },
  { typ: 'zadny' },
  { operace: 'jednotky', a: kg, b: 1000, c: gramy, vysledek }, 10000,
  [gramy + kg * 100]);
}
