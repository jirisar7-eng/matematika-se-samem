import type { Nahoda } from '../../mise/nahoda.ts';
import type {
  CaraDruh, Moznost, TelesoDruh, TvarDruh, Uloha,
} from '../../mise/typy.ts';
import { cislo, napovedy, vyber, type Zaklad } from './pomocnici.ts';

// Sablony geometrie a mereni mestecka: stavby z krychli, cary,
// cas, usecky, ctvercova sit, telesa a logicke zebry.

const Z = (
  id: string, dovednostId: string, zadaniKlic: string,
  napovedaPrefix: string, vysvetleniKlic: string,
): Zaklad => ({
  id, dovednostId, zadaniKlic,
  napovedyKlice: napovedy(napovedaPrefix), vysvetleniKlic,
});

export function stavbaPocet(nahoda: Nahoda): Uloha {
  const pocetSloupcu = nahoda.cele(2, 4);
  const sloupce = Array.from({ length: pocetSloupcu }, () => nahoda.cele(1, 5));
  const vysledek = sloupce.reduce((s, v) => s + v, 0);
  return cislo(nahoda, Z('m2-04', 'mestecko-stavby-krychli',
    'zadani.stavba.pocet', 'stavba', 'vysvetleni.stavba.pocet'),
  { a: vysledek, vysledek }, { typ: 'stavba', sloupce },
  { operace: 'pocet', a: vysledek, b: 0, vysledek }, 20,
  [Math.max(...sloupce), pocetSloupcu]);
}

export function stavbaVyssi(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(2, 7);
  let b = nahoda.cele(2, 7);
  if (b === a) b = a === 7 ? 6 : a + 1;
  const spravnaId = a > b ? 'vlevo' : 'vpravo';
  return vyber(nahoda, Z('m2-04', 'mestecko-stavby-krychli',
    'zadani.stavba.vyssi', 'stavba', 'vysvetleni.stavba.vyssi'),
  { a, b, vysledek: Math.max(a, b) }, { typ: 'stavba', sloupce: [a, b] },
  { operace: 'porovnani', a, b, vysledek: Math.max(a, b) },
  [
    { id: 'vlevo', textKlic: 'moznost.vlevo' },
    { id: 'vpravo', textKlic: 'moznost.vpravo' },
    { id: 'stejne', textKlic: 'moznost.stejne' },
  ], spravnaId);
}

export function stavbaChybi(nahoda: Nahoda): Uloha {
  const n = nahoda.cele(6, 12);
  const a = nahoda.cele(2, n - 1);
  const b = n - a;
  return cislo(nahoda, Z('m2-04', 'mestecko-stavby-krychli',
    'zadani.stavba.chybi', 'stavba', 'vysvetleni.stavba.chybi'),
  { n, a, b, vysledek: b }, { typ: 'stavba', sloupce: [a] },
  { operace: 'rozklad', a, b, vysledek: b }, 12, [n]);
}

const CARY: CaraDruh[] = ['prima', 'krivka', 'lomena', 'usecka', 'poloprima'];

export function caraNajdi(nahoda: Nahoda): Uloha {
  const hledana = nahoda.vyber(CARY);
  const ostatni = nahoda.zamichej(CARY.filter((c) => c !== hledana)).slice(0, 3);
  const moznosti: Moznost[] = [hledana, ...ostatni]
    .map((cara) => ({ id: `cara-${cara}`, cara }));
  return vyber(nahoda, Z('m2-07', 'mestecko-cary-primka-bod',
    `zadani.cara.najdi.${hledana}`, 'cara', `vysvetleni.cara.${hledana}`),
  { a: 1, vysledek: 1 }, { typ: 'zadny' },
  { operace: 'geometrie', a: 1, b: 0, vysledek: 1, cara: hledana },
  moznosti, `cara-${hledana}`);
}

export function caraBody(nahoda: Nahoda): Uloha {
  const pocet = nahoda.cele(2, 8);
  const cara = nahoda.vyber(CARY);
  return cislo(nahoda, Z('m2-07', 'mestecko-cary-primka-bod',
    'zadani.cara.body', 'cara', 'vysvetleni.cara.body'),
  { a: pocet, vysledek: pocet }, { typ: 'cary', cary: [cara], body: pocet },
  { operace: 'geometrie', a: pocet, b: 0, vysledek: pocet }, 10);
}

export function casHodiny(nahoda: Nahoda, pul: boolean): Uloha {
  const hodina = nahoda.cele(1, 12);
  const minuta = pul ? 30 : 0;
  const dalsi = [hodina === 12 ? 1 : hodina + 1, hodina === 1 ? 12 : hodina - 1,
    ((hodina + 2 - 1) % 12) + 1];
  const moznosti: Moznost[] = [hodina, ...new Set(dalsi)].slice(0, 4)
    .map((h) => ({
      id: `cas-${h}`, textKlic: pul ? 'moznost.pul' : 'moznost.hodina',
      parametry: { hodina: h },
    }));
  return vyber(nahoda, Z('m2-11', 'mestecko-jednotky-casu',
    pul ? 'zadani.cas.pul' : 'zadani.cas.hodiny', 'cas',
    pul ? 'vysvetleni.cas.pul' : 'vysvetleni.cas.hodiny'),
  { hodina, a: hodina, vysledek: hodina },
  { typ: 'hodiny', hodina, minuta },
  { operace: 'cas', a: hodina, b: minuta, vysledek: hodina },
  moznosti, `cas-${hodina}`);
}

export function casPrevod(nahoda: Nahoda, druh: 'hodiny' | 'tydny'): Uloha {
  if (druh === 'hodiny') {
    const a = nahoda.cele(1, 3);
    return cislo(nahoda, Z('m2-11', 'mestecko-jednotky-casu',
      'zadani.cas.hodinyNaMinuty', 'cas', 'vysvetleni.cas.hodinyNaMinuty'),
    { a, vysledek: a * 60 }, { typ: 'hodiny', hodina: a, minuta: 0 },
    { operace: 'cas', a, b: 60, vysledek: a * 60 }, 180, [a * 10, 60]);
  }
  const a = nahoda.cele(2, 6);
  return cislo(nahoda, Z('m2-11', 'mestecko-jednotky-casu',
    'zadani.cas.tydnyNaDny', 'cas', 'vysvetleni.cas.tydnyNaDny'),
  { a, vysledek: a * 7 }, { typ: 'zadny' },
  { operace: 'cas', a, b: 7, vysledek: a * 7 }, 50, [a * 5, a + 7]);
}

const JEDNOTKY = ['minuta', 'hodina', 'den', 'tyden'] as const;

export function casDelsi(nahoda: Nahoda): Uloha {
  const indexy = nahoda.zamichej([0, 1, 2, 3]).slice(0, 3);
  const spravny = Math.max(...indexy);
  const moznosti: Moznost[] = indexy.map((i) => ({
    id: `jednotka-${JEDNOTKY[i]}`, textKlic: `moznost.jednotka.${JEDNOTKY[i]}`,
  }));
  return vyber(nahoda, Z('m2-11', 'mestecko-jednotky-casu',
    'zadani.cas.delsi', 'casDelsi', 'vysvetleni.cas.delsi'),
  { a: spravny, vysledek: spravny }, { typ: 'zadny' },
  { operace: 'cas', a: spravny, b: 0, vysledek: spravny },
  moznosti, `jednotka-${JEDNOTKY[spravny]}`);
}

export function useckaDelsi(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(3, 12);
  let b = nahoda.cele(3, 12);
  if (b === a) b = a === 12 ? 11 : a + 1;
  const spravnaId = a > b ? 'nahore' : 'dole';
  // Delky se kresli pod sebou: prvni nahore, druha dole.
  return vyber(nahoda, Z('m2-12', 'mestecko-usecky',
    'zadani.usecka.delsi', 'usecka', 'vysvetleni.usecka.delsi'),
  { a, b, vysledek: Math.max(a, b) }, { typ: 'usecky', delky: [a, b] },
  { operace: 'delka', a, b, vysledek: Math.max(a, b) },
  [
    { id: 'nahore', textKlic: 'moznost.nahore' },
    { id: 'dole', textKlic: 'moznost.dole' },
    { id: 'stejne', textKlic: 'moznost.stejne' },
  ], spravnaId);
}

export function useckaDelka(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(3, 12);
  return cislo(nahoda, Z('m2-12', 'mestecko-usecky',
    'zadani.usecka.delka', 'usecka', 'vysvetleni.usecka.delka'),
  { a, vysledek: a }, { typ: 'usecky', delky: [a], popisky: true },
  { operace: 'delka', a, b: 0, vysledek: a }, 15);
}

export function useckaOKolik(nahoda: Nahoda): Uloha {
  const b = nahoda.cele(3, 9);
  const a = b + nahoda.cele(1, 6);
  return cislo(nahoda, Z('m2-12', 'mestecko-usecky',
    'zadani.usecka.oKolik', 'usecka', 'vysvetleni.usecka.oKolik'),
  { a, b, vysledek: a - b }, { typ: 'usecky', delky: [a, b] },
  { operace: 'delka', a, b, vysledek: a - b }, 15, [a + b > 15 ? b : a + b]);
}

// Cesta ctvercovou siti: nahodna prochazka bez opakovani policek.
function cestaSiti(nahoda: Nahoda): {
  sirka: number; vyska: number; start: [number, number]; kroky: string;
} {
  const sirka = 6;
  const vyska = 5;
  const start: [number, number] = [nahoda.cele(0, 2), nahoda.cele(0, 2)];
  let [x, y] = start;
  const navstivena = new Set([`${x},${y}`]);
  let kroky = '';
  const pocetKroku = nahoda.cele(4, 7);
  for (let i = 0; i < pocetKroku; i++) {
    const smery = nahoda.zamichej([
      ['R', 1, 0], ['D', 0, 1], ['L', -1, 0], ['U', 0, -1],
    ] as const);
    const dalsi = smery.find(([, dx, dy]) => {
      const nx = x + dx;
      const ny = y + dy;
      return nx >= 0 && nx < sirka && ny >= 0 && ny < vyska
        && !navstivena.has(`${nx},${ny}`);
    });
    if (!dalsi) break;
    kroky += dalsi[0];
    x += dalsi[1];
    y += dalsi[2];
    navstivena.add(`${x},${y}`);
  }
  if (kroky.length < 3) return cestaSiti(nahoda);
  return { sirka, vyska, start, kroky };
}

const SMERY = [
  { kod: 'R', id: 'vpravo' }, { kod: 'L', id: 'vlevo' },
  { kod: 'D', id: 'dolu' }, { kod: 'U', id: 'nahoru' },
] as const;

export function sitUloha(nahoda: Nahoda, druh: 'kroky' | 'smer' | 'vpravo'): Uloha {
  const cesta = cestaSiti(nahoda);
  const celkem = cesta.kroky.length;
  const vpravo = [...cesta.kroky].filter((k) => k === 'R').length;
  const prvni = SMERY.findIndex((s) => s.kod === cesta.kroky[0]);
  const vizual = { typ: 'sit' as const, ...cesta };
  if (druh === 'smer') {
    const moznosti: Moznost[] = SMERY.map((s) => ({
      id: `smer-${s.id}`, textKlic: `moznost.smer.${s.id}`,
    }));
    return vyber(nahoda, Z('m2-13', 'mestecko-ctvercova-sit',
      'zadani.sit.smer', 'sitSmer', 'vysvetleni.sit.smer'),
    { a: celkem, b: vpravo, c: prvni, vysledek: prvni }, vizual,
    { operace: 'sit', a: celkem, b: vpravo, c: prvni, vysledek: prvni },
    moznosti, `smer-${SMERY[prvni].id}`);
  }
  const vysledek = druh === 'kroky' ? celkem : vpravo;
  return cislo(nahoda, Z('m2-13', 'mestecko-ctvercova-sit',
    druh === 'kroky' ? 'zadani.sit.kroky' : 'zadani.sit.vpravo',
    'sit', druh === 'kroky' ? 'vysvetleni.sit.kroky' : 'vysvetleni.sit.vpravo'),
  { a: celkem, b: vpravo, c: prvni, vysledek }, vizual,
  { operace: 'sit', a: celkem, b: vpravo, c: prvni, vysledek }, 10,
  [druh === 'kroky' ? vpravo : celkem]);
}

const TELESA: TelesoDruh[] = ['jehlan', 'kuzel', 'krychle', 'koule', 'valec'];

export function telesoNajdi(nahoda: Nahoda): Uloha {
  const hledane = nahoda.vyber(TELESA);
  const ostatni = nahoda.zamichej(TELESA.filter((t) => t !== hledane)).slice(0, 3);
  const moznosti: Moznost[] = [hledane, ...ostatni]
    .map((teleso) => ({ id: `teleso-${teleso}`, teleso }));
  return vyber(nahoda, Z('m2-19', 'mestecko-telesa',
    `zadani.teleso.najdi.${hledane}`, 'teleso', `vysvetleni.teleso.${hledane}`),
  { a: 1, vysledek: 1 }, { typ: 'zadny' },
  { operace: 'geometrie', a: 1, b: 0, vysledek: 1, teleso: hledane },
  moznosti, `teleso-${hledane}`);
}

export function telesoPocitej(nahoda: Nahoda): Uloha {
  const hledane = nahoda.vyber(['jehlan', 'kuzel'] as TelesoDruh[]);
  const pocet = nahoda.cele(1, 4);
  const ostatni = nahoda.cele(2, 4);
  const telesa = nahoda.zamichej([
    ...Array.from({ length: pocet }, () => hledane),
    ...Array.from({ length: ostatni },
      () => nahoda.vyber(TELESA.filter((t) => t !== hledane))),
  ]);
  return cislo(nahoda, Z('m2-19', 'mestecko-telesa',
    `zadani.teleso.pocitej.${hledane}`, 'teleso', 'vysvetleni.teleso.pocitej'),
  { a: pocet, vysledek: pocet }, { typ: 'telesa', telesa },
  { operace: 'geometrie', a: pocet, b: ostatni, vysledek: pocet, teleso: hledane },
  9, [telesa.length]);
}

export function zebraRadaCisel(nahoda: Nahoda): Uloha {
  const krok = nahoda.vyber([2, 3, 5, 10]);
  const a = nahoda.cele(1, 40);
  const b = a + krok;
  const c = b + krok;
  const vysledek = c + krok;
  return cislo(nahoda, Z('m2-20', 'mestecko-logika-zebry',
    'zadani.zebra.radaCisel', 'zebra', 'vysvetleni.zebra.radaCisel'),
  { a, b, c, krok, vysledek }, { typ: 'zadny' },
  { operace: 'logika', a, b: krok, c, vysledek }, 100, [c + 1, vysledek + krok]);
}

const TVARY: TvarDruh[] = ['kruh', 'ctverec', 'trojuhelnik', 'obdelnik'];

export function zebraRadaTvaru(nahoda: Nahoda): Uloha {
  const [prvni, druhy] = nahoda.zamichej(TVARY).slice(0, 2);
  // Rada A B A B A ? -> dalsi je B (stridani dvou tvaru).
  const rada: TvarDruh[] = [prvni, druhy, prvni, druhy, prvni];
  const ostatni = nahoda.zamichej(TVARY.filter((t) => t !== druhy)).slice(0, 2);
  const moznosti: Moznost[] = [druhy, ...ostatni]
    .map((tvar) => ({ id: `tvar-${tvar}`, tvar }));
  return vyber(nahoda, Z('m2-20', 'mestecko-logika-zebry',
    'zadani.zebra.radaTvaru', 'zebraTvar', 'vysvetleni.zebra.radaTvaru'),
  { a: 5, vysledek: 1 }, { typ: 'tvary', tvary: rada },
  { operace: 'logika', a: 5, b: 2, vysledek: 1, tvar: druhy },
  moznosti, `tvar-${druhy}`);
}

export function zebraVetrelec(nahoda: Nahoda): Uloha {
  // Tri nasobky deseti a jeden vetrelec, ktery nasobkem deseti neni.
  const desitky = nahoda.zamichej([10, 20, 30, 40, 50, 60, 70, 80, 90]).slice(0, 3);
  let vetrelec = nahoda.cele(11, 99);
  if (vetrelec % 10 === 0) vetrelec += 1;
  const cisla = nahoda.zamichej([...desitky, vetrelec]);
  const moznosti: Moznost[] = cisla.map((hodnota) => ({
    id: `cislo-${hodnota}`, hodnota,
  }));
  return vyber(nahoda, Z('m2-20', 'mestecko-logika-zebry',
    'zadani.zebra.vetrelec', 'zebra', 'vysvetleni.zebra.vetrelec'),
  { a: cisla[0], b: cisla[1], c: cisla[2], d: cisla[3], vysledek: vetrelec },
  { typ: 'zadny' },
  { operace: 'logika', a: vetrelec, b: 10, vysledek: vetrelec },
  moznosti, `cislo-${vetrelec}`);
}

export function zebraSudaLicha(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(11, 99);
  const sude = a % 2 === 0;
  return vyber(nahoda, Z('m2-20', 'mestecko-logika-zebry',
    'zadani.zebra.sudaLicha', 'zebraSuda', 'vysvetleni.zebra.sudaLicha'),
  { a, vysledek: sude ? 0 : 1 }, { typ: 'zadny' },
  { operace: 'logika', a, b: 2, vysledek: a % 2 },
  [
    { id: 'sude', textKlic: 'moznost.sude' },
    { id: 'liche', textKlic: 'moznost.liche' },
  ], sude ? 'sude' : 'liche');
}
