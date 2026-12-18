import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type {
  MiseDefinice, Moznost, TelesoDruh, Uloha,
} from '../../mise/typy.ts';
import {
  cislo, generujSloty, ukazkaZeSlotu, vyber, Z,
} from './pomocnici.ts';

// Doplneni Samovy vypravy (4. trida): sest misi, ktere v puvodnich
// 30 misich chybely - procenta propedeuticky (cast ze 100 a sleva),
// kombinovane operace vcetne nasobeni pred odcitani a zavorek,
// konstrukce ctverce a obdelniku ve ctvercove siti, logika
// (kombinatorika, pravda/nepravda, rady, zebra), pravdepodobnost
// propedeuticky (jista/mozna/nemozna, vetsi sance) a prostorova
// geometrie (sit telesa, steny, hrany a vrcholy). Kazda mise ma
// 6 uloh; duplicity v sade i s ukazkou hlida generujSloty.
// Zapojeni do index.ts sveta je samostatny krok.

type Slot = (nahoda: Nahoda) => Uloha;

function mise(
  id: string, poradi: number, dovednostIds: string[],
  pocetVariaci: number, sloty: Slot[],
): MiseDefinice {
  const vytvor = (nahoda: Nahoda, slot: number): Uloha =>
    sloty[slot % sloty.length](nahoda);
  return {
    id,
    svetId: 'samova-vyprava',
    poradi,
    dovednostIds,
    nazevKlic: `mise.${id}.nazev`,
    pribehKlic: `mise.${id}.pribeh`,
    cilKlic: `mise.${id}.cil`,
    pocetKroku: 6,
    odmenaId: `nalepka-${id}`,
    pocetVariaci,
    generuj: (seed, jazyk: Jazyk = 'cs') => generujSloty(
      `${seed}:${jazyk}`, 6, vytvor),
    generujUkazku: (seed, jazyk: Jazyk = 'cs') => ukazkaZeSlotu(
      `${seed}:${jazyk}`, vytvor),
  };
}

// --- Mise 1: procenta propedeuticky ---

const D_PROCENTA = 'vyprava-procenta';
const PROCENTA = [10, 20, 25, 30, 40, 50, 60, 75, 80, 90];

// p % ze 100; vizual je ctverec 10x10, vybarveno p setin.
function procentaZeSta(nahoda: Nahoda): Uloha {
  const p = nahoda.cele(1, 19) * 5;
  return cislo(nahoda, Z('procenta-na-vyprave', D_PROCENTA,
    'zadani.v4.doplneni.procenta.zeSta', 'doplneniProcenta',
    'vysvetleni.v4.doplneni.procenta.zeSta'),
  { a: 100, b: p, vysledek: p },
  { typ: 'desetinne', setiny: p, mista: 2 },
  { operace: 'finance', a: 100, b: p, vysledek: p }, 200,
  [100 - p, p + 10]);
}

// p % z nasobku stovky.
function procentaZCastky(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(2, 9) * 100;
  const p = nahoda.vyber(PROCENTA);
  const vysledek = (a * p) / 100;
  return cislo(nahoda, Z('procenta-na-vyprave', D_PROCENTA,
    'zadani.v4.doplneni.procenta.zCastky', 'doplneniProcenta',
    'vysvetleni.v4.doplneni.procenta.zCastky'),
  { a, b: p, mezivysledek: a / 100, vysledek },
  { typ: 'desetinne', setiny: p, mista: 2 },
  { operace: 'finance', a, b: p, vysledek }, 1000,
  [a - vysledek, vysledek + a / 10]);
}

// Sleva: kolik zaplati po sleve p %?
function procentaSleva(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(2, 9) * 100;
  const p = nahoda.vyber([10, 20, 25, 50]);
  const sleva = (a * p) / 100;
  const vysledek = a - sleva;
  return cislo(nahoda, Z('procenta-na-vyprave', D_PROCENTA,
    'zadani.v4.doplneni.procenta.sleva', 'doplneniProcenta',
    'vysvetleni.v4.doplneni.procenta.sleva'),
  { a, b: p, mezivysledek: sleva, vysledek }, { typ: 'zadny' },
  { operace: 'finance', a, b: p, vysledek }, 1000,
  [sleva, a, vysledek + 10]);
}

// Sleva: kolik usetri?
function procentaUsetri(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(2, 9) * 100;
  const p = nahoda.vyber([10, 20, 25, 30, 50]);
  const vysledek = (a * p) / 100;
  return cislo(nahoda, Z('procenta-na-vyprave', D_PROCENTA,
    'zadani.v4.doplneni.procenta.usetri', 'doplneniProcenta',
    'vysvetleni.v4.doplneni.procenta.usetri'),
  { a, b: p, mezivysledek: a - vysledek, vysledek }, { typ: 'zadny' },
  { operace: 'finance', a, b: p, vysledek }, 1000,
  [a - vysledek, vysledek + 10]);
}

// Ze 100 samolepek p % rozdal; kolik zbylo?
function procentaZbytek(nahoda: Nahoda): Uloha {
  const p = nahoda.cele(1, 19) * 5;
  const vysledek = 100 - p;
  return cislo(nahoda, Z('procenta-na-vyprave', D_PROCENTA,
    'zadani.v4.doplneni.procenta.zbytek', 'doplneniProcenta',
    'vysvetleni.v4.doplneni.procenta.zbytek'),
  { a: 100, b: p, mezivysledek: p, vysledek },
  { typ: 'desetinne', setiny: p, mista: 2 },
  { operace: 'finance', a: 100, b: p, vysledek }, 200,
  [p, vysledek + 10]);
}

// Obratne: a ze 100 je kolik procent?
function procentaKolik(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(1, 19) * 5;
  return cislo(nahoda, Z('procenta-na-vyprave', D_PROCENTA,
    'zadani.v4.doplneni.procenta.kolik', 'doplneniProcenta',
    'vysvetleni.v4.doplneni.procenta.kolik'),
  { a, b: 100, vysledek: a },
  { typ: 'desetinne', setiny: a, mista: 2 },
  { operace: 'finance', a, b: 100, vysledek: a }, 200,
  [100 - a, a + 10]);
}

// --- Mise 2: kombinovane operace ---

const D_KOMB = 'vyprava-kombinovane-operace';

// a * b - c: nasobeni pred odcitani.
function kombKratMinus(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(6, 28);
  const b = nahoda.cele(3, 9);
  const mezivysledek = a * b;
  const c = nahoda.cele(9, mezivysledek - 20);
  const vysledek = mezivysledek - c;
  return cislo(nahoda, Z('kombinovane-operace', D_KOMB,
    'zadani.v4.doplneni.komb.kratMinus', 'doplneniKomb',
    'vysvetleni.v4.doplneni.komb.kratMinus'),
  { a, b, c, mezivysledek, vysledek }, { typ: 'zadny' },
  { operace: 'minus', a: mezivysledek, b: c, vysledek }, 400,
  // Chyba poradi: pocita zleva doprava bez prednosti nasobeni.
  [a * (b - c) > 0 ? a * (b - c) : mezivysledek, mezivysledek]);
}

// a - b * c: nasobeni pred odcitani i uprostred.
function kombMinusKrat(nahoda: Nahoda): Uloha {
  const b = nahoda.cele(3, 9);
  const c = nahoda.cele(4, 12);
  const mezivysledek = b * c;
  const a = mezivysledek + nahoda.cele(15, 180);
  const vysledek = a - mezivysledek;
  return cislo(nahoda, Z('kombinovane-operace', D_KOMB,
    'zadani.v4.doplneni.komb.minusKrat', 'doplneniKomb',
    'vysvetleni.v4.doplneni.komb.minusKrat'),
  { a, b, c, mezivysledek, vysledek }, { typ: 'zadny' },
  { operace: 'minus', a, b: mezivysledek, vysledek }, 400,
  [(a - b) * c, a - b - c]);
}

// (a + b) * c: zavorka prvni.
function kombZavorkaPlus(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(14, 68);
  const b = nahoda.cele(9, 57);
  const c = nahoda.cele(3, 9);
  const mezivysledek = a + b;
  const vysledek = mezivysledek * c;
  return cislo(nahoda, Z('kombinovane-operace', D_KOMB,
    'zadani.v4.doplneni.komb.zavorkaPlus', 'doplneniKomb',
    'vysvetleni.v4.doplneni.komb.zavorkaPlus'),
  { a, b, c, mezivysledek, vysledek }, { typ: 'zadny' },
  { operace: 'krat', a: mezivysledek, b: c, vysledek }, 1500,
  // Chyba: zavorku preskoci a nasobi jen druhe cislo.
  [a + b * c, mezivysledek]);
}

// (a - b) * c: zavorka prvni.
function kombZavorkaMinus(nahoda: Nahoda): Uloha {
  const b = nahoda.cele(12, 64);
  const mezivysledek = nahoda.cele(11, 58);
  const a = b + mezivysledek;
  const c = nahoda.cele(3, 9);
  const vysledek = mezivysledek * c;
  return cislo(nahoda, Z('kombinovane-operace', D_KOMB,
    'zadani.v4.doplneni.komb.zavorkaMinus', 'doplneniKomb',
    'vysvetleni.v4.doplneni.komb.zavorkaMinus'),
  { a, b, c, mezivysledek, vysledek }, { typ: 'zadny' },
  { operace: 'krat', a: mezivysledek, b: c, vysledek }, 1000,
  [a - b * c > 0 ? a - b * c : mezivysledek, mezivysledek]);
}

// a * (b + c): zavorka jako druhy cinitel.
function kombKratZavorka(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(3, 9);
  const b = nahoda.cele(12, 48);
  const c = nahoda.cele(8, 44);
  const mezivysledek = b + c;
  const vysledek = a * mezivysledek;
  return cislo(nahoda, Z('kombinovane-operace', D_KOMB,
    'zadani.v4.doplneni.komb.kratZavorka', 'doplneniKomb',
    'vysvetleni.v4.doplneni.komb.kratZavorka'),
  { a, b, c, mezivysledek, vysledek }, { typ: 'zadny' },
  { operace: 'krat', a, b: mezivysledek, vysledek }, 1000,
  [a * b + c, mezivysledek]);
}

// Pribeh: a krabic po b, c pouzije (a * b - c v pribehu).
function kombPribeh(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(4, 12);
  const b = nahoda.cele(6, 24);
  const mezivysledek = a * b;
  const c = nahoda.cele(5, mezivysledek - 18);
  const vysledek = mezivysledek - c;
  return cislo(nahoda, Z('kombinovane-operace', D_KOMB,
    'zadani.v4.doplneni.komb.pribeh', 'doplneniKomb',
    'vysvetleni.v4.doplneni.komb.pribeh'),
  { a, b, c, mezivysledek, vysledek }, { typ: 'zadny' },
  { operace: 'minus', a: mezivysledek, b: c, vysledek }, 400,
  [mezivysledek, vysledek + a]);
}

// --- Mise 3: konstrukce ctverce a obdelniku ve siti ---

const D_KONSTRUKCE = 'vyprava-konstrukce-sit';

// Ctverec ve siti: kolik jednotkovych ctvercu je uvnitr?
function konstrukceCtverecObsah(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(3, 9);
  const vysledek = a * a;
  return cislo(nahoda, Z('konstrukce-ve-siti', D_KONSTRUKCE,
    'zadani.v4.doplneni.konstrukce.ctverecObsah', 'doplneniKonstrukce',
    'vysvetleni.v4.doplneni.konstrukce.ctverecObsah'),
  { a, b: a, vysledek },
  { typ: 'plocha', sirka: a, vyska: a },
  { operace: 'plocha', a, b: a, vysledek }, 120,
  [4 * a, vysledek + a]);
}

// Obdelnik ve siti: kolik jednotkovych ctvercu je uvnitr?
function konstrukceObdelnikObsah(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(4, 9);
  let b = nahoda.cele(3, 8);
  if (b === a) b += 1;
  const vysledek = a * b;
  return cislo(nahoda, Z('konstrukce-ve-siti', D_KONSTRUKCE,
    'zadani.v4.doplneni.konstrukce.obdelnikObsah', 'doplneniKonstrukce',
    'vysvetleni.v4.doplneni.konstrukce.obdelnikObsah'),
  { a, b, vysledek },
  { typ: 'plocha', sirka: a, vyska: b },
  { operace: 'plocha', a, b, vysledek }, 120,
  [2 * (a + b), vysledek + a]);
}

// Ctverec ve siti: obvod v jednotkach.
function konstrukceCtverecObvod(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(3, 9);
  const vysledek = 4 * a;
  return cislo(nahoda, Z('konstrukce-ve-siti', D_KONSTRUKCE,
    'zadani.v4.doplneni.konstrukce.ctverecObvod', 'doplneniKonstrukce',
    'vysvetleni.v4.doplneni.konstrukce.ctverecObvod'),
  { a, b: a, vysledek },
  { typ: 'plocha', sirka: a, vyska: a },
  { operace: 'obvod', a, b: a, vysledek }, 80,
  [a * a, 2 * a]);
}

// Obdelnik ve siti: obvod v jednotkach.
function konstrukceObdelnikObvod(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(4, 9);
  let b = nahoda.cele(3, 8);
  if (b === a) b -= 1;
  const vysledek = 2 * (a + b);
  return cislo(nahoda, Z('konstrukce-ve-siti', D_KONSTRUKCE,
    'zadani.v4.doplneni.konstrukce.obdelnikObvod', 'doplneniKonstrukce',
    'vysvetleni.v4.doplneni.konstrukce.obdelnikObvod'),
  { a, b, vysledek },
  { typ: 'plocha', sirka: a, vyska: b },
  { operace: 'obvod', a, b, vysledek }, 80,
  [a * b > 80 ? vysledek + 2 : a * b, a + b]);
}

// Z obsahu ctverce ve siti strana.
function konstrukceStrana(nahoda: Nahoda): Uloha {
  const vysledek = nahoda.cele(3, 9);
  const n = vysledek * vysledek;
  return cislo(nahoda, Z('konstrukce-ve-siti', D_KONSTRUKCE,
    'zadani.v4.doplneni.konstrukce.strana', 'doplneniKonstrukce',
    'vysvetleni.v4.doplneni.konstrukce.strana'),
  { n, vysledek },
  { typ: 'plocha', sirka: vysledek, vyska: vysledek },
  { operace: 'geometrie', a: n, b: vysledek, vysledek }, 20,
  [Math.max(2, Math.round(n / 4)), vysledek + 1]);
}

// Obdelnik ve siti, cast uz vybarvena: kolik ctvercu jeste chybi?
function konstrukceChybi(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(4, 9);
  const b = nahoda.cele(3, 8);
  const mezivysledek = a * b;
  const c = nahoda.cele(3, mezivysledek - 6);
  const vysledek = mezivysledek - c;
  return cislo(nahoda, Z('konstrukce-ve-siti', D_KONSTRUKCE,
    'zadani.v4.doplneni.konstrukce.chybi', 'doplneniKonstrukce',
    'vysvetleni.v4.doplneni.konstrukce.chybi'),
  { a, b, c, mezivysledek, vysledek },
  { typ: 'plocha', sirka: a, vyska: b },
  { operace: 'minus', a: mezivysledek, b: c, vysledek }, 120,
  [mezivysledek, c]);
}

// --- Mise 4: logika ---

const D_LOGIKA = 'vyprava-logika';

// Kombinatorika: tricka a kalhoty.
function logikaObleceni(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(2, 6);
  const b = nahoda.cele(2, 6);
  const vysledek = a * b;
  return cislo(nahoda, Z('logicke-vyzvy', D_LOGIKA,
    'zadani.v4.doplneni.logika.obleceni', 'doplneniKombinatorika',
    'vysvetleni.v4.doplneni.logika.obleceni'),
  { a, b, vysledek }, { typ: 'zadny' },
  { operace: 'logika', a, b, vysledek }, 60,
  [a + b, vysledek + a]);
}

// Kombinatorika: cesty tam a zpet.
function logikaCesty(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(2, 7);
  const b = nahoda.cele(2, 7);
  const vysledek = a * b;
  return cislo(nahoda, Z('logicke-vyzvy', D_LOGIKA,
    'zadani.v4.doplneni.logika.cesty', 'doplneniKombinatorika',
    'vysvetleni.v4.doplneni.logika.cesty'),
  { a, b, vysledek }, { typ: 'zadny' },
  { operace: 'logika', a, b, vysledek }, 80,
  [a + b, vysledek + b]);
}

// Pravda, nebo nepravda? Tvrzeni o cisle.
function logikaPravda(nahoda: Nahoda): Uloha {
  const druh = nahoda.vyber(['sude', 'liche', 'delitelne'] as const);
  const a = nahoda.cele(12, 98);
  const pravda = druh === 'sude' ? a % 2 === 0
    : druh === 'liche' ? a % 2 === 1
      : a % 5 === 0;
  const moznosti: Moznost[] = [
    { id: 'pravda', textKlic: 'moznost.v4.doplneni.pravda' },
    { id: 'nepravda', textKlic: 'moznost.v4.doplneni.nepravda' },
  ];
  return vyber(nahoda, Z('logicke-vyzvy', D_LOGIKA,
    `zadani.v4.doplneni.logika.pravda.${druh}`, 'doplneniPravda',
    `vysvetleni.v4.doplneni.logika.pravda.${druh}.${pravda ? 'ano' : 'ne'}`),
  { a, vysledek: pravda ? 1 : 0 }, { typ: 'zadny' },
  { operace: 'logika', a, b: 0, vysledek: pravda ? 1 : 0 },
  moznosti, pravda ? 'pravda' : 'nepravda');
}

// Ciselná rada: stale stejny krok.
function logikaRadaPlus(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(3, 40);
  const krok = nahoda.cele(3, 15);
  const b = a + krok;
  const c = b + krok;
  const vysledek = c + krok;
  return cislo(nahoda, Z('logicke-vyzvy', D_LOGIKA,
    'zadani.v4.doplneni.logika.rada', 'doplneniRady',
    'vysvetleni.v4.doplneni.logika.rada'),
  { a, b, c, krok, vysledek }, { typ: 'zadny' },
  { operace: 'logika', a, b: krok, vysledek }, 200,
  [c + 1, vysledek + krok]);
}

// Ciselná rada: stale krat stejne cislo.
function logikaRadaKrat(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(2, 12);
  const krok = nahoda.vyber([2, 3]);
  const b = a * krok;
  const c = b * krok;
  const vysledek = c * krok;
  return cislo(nahoda, Z('logicke-vyzvy', D_LOGIKA,
    'zadani.v4.doplneni.logika.rada', 'doplneniRady',
    'vysvetleni.v4.doplneni.logika.radaKrat'),
  { a, b, c, krok, vysledek }, { typ: 'zadny' },
  { operace: 'logika', a, b: krok, vysledek }, 400,
  [c + krok, vysledek + c]);
}

const BARVY = ['cervena', 'modra', 'zelena'] as const;

// Zebra: prvni a posledni krabice jsou dane, ktera je uprostred?
function logikaZebra(nahoda: Nahoda): Uloha {
  const poradi = nahoda.zamichej([...BARVY]);
  const [prvni, prostredni, posledni] = poradi;
  const moznosti: Moznost[] = BARVY.map((barva) => ({
    id: `barva-${barva}`, textKlic: `moznost.v4.doplneni.barva.${barva}`,
  }));
  return vyber(nahoda, Z('logicke-vyzvy', D_LOGIKA,
    `zadani.v4.doplneni.logika.zebra.${prvni}.${posledni}`,
    'doplneniPravda',
    `vysvetleni.v4.doplneni.logika.zebra.${prostredni}`),
  {
    a: BARVY.indexOf(prvni), b: BARVY.indexOf(posledni),
    vysledek: BARVY.indexOf(prostredni),
  }, { typ: 'zadny' },
  {
    operace: 'logika', a: BARVY.indexOf(prvni),
    b: BARVY.indexOf(posledni), vysledek: BARVY.indexOf(prostredni),
  },
  moznosti, `barva-${prostredni}`);
}

// --- Mise 5: pravdepodobnost propedeuticky ---

const D_SANCE = 'vyprava-pravdepodobnost';

function balonky(a: number, b: number) {
  return {
    typ: 'skupiny' as const,
    skupiny: [
      { predmet: 'balonek' as const, pocet: a },
      { predmet: 'balonek' as const, pocet: b, jinaBarva: true },
    ],
  };
}

// Ktera barva ma vetsi sanci, ze ji Sam vytahne?
function sanceVetsi(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(2, 9);
  let b = nahoda.cele(2, 9);
  if (b === a) b += 2;
  const cervenaVetsi = a > b;
  const moznosti: Moznost[] = [
    { id: 'sance-cervena', textKlic: 'moznost.v4.doplneni.sance.cervena' },
    { id: 'sance-modra', textKlic: 'moznost.v4.doplneni.sance.modra' },
    { id: 'sance-stejna', textKlic: 'moznost.v4.doplneni.sance.stejna' },
  ];
  return vyber(nahoda, Z('nahoda-a-sance', D_SANCE,
    'zadani.v4.doplneni.sance.vetsi', 'doplneniSanceVyber',
    `vysvetleni.v4.doplneni.sance.vetsi.${cervenaVetsi ? 'cervena' : 'modra'}`),
  { a, b, vysledek: cervenaVetsi ? a : b },
  balonky(a, b),
  { operace: 'logika', a, b, vysledek: cervenaVetsi ? a : b },
  moznosti, cervenaVetsi ? 'sance-cervena' : 'sance-modra');
}

// Jista, mozna, nebo nemozna udalost?
function sanceJista(nahoda: Nahoda): Uloha {
  const druh = nahoda.vyber(['jista', 'mozna', 'nemozna'] as const);
  const a = druh === 'nemozna' ? 0 : nahoda.cele(2, 8);
  const b = druh === 'jista' ? 0 : nahoda.cele(2, 8);
  const kod = druh === 'jista' ? 2 : druh === 'mozna' ? 1 : 0;
  const moznosti: Moznost[] = (['jista', 'mozna', 'nemozna'] as const)
    .map((d) => ({ id: `udalost-${d}`, textKlic: `moznost.v4.doplneni.udalost.${d}` }));
  return vyber(nahoda, Z('nahoda-a-sance', D_SANCE,
    'zadani.v4.doplneni.sance.jista', 'doplneniSanceVyber',
    `vysvetleni.v4.doplneni.sance.jista.${druh}`),
  { a, b, vysledek: kod },
  balonky(a, b),
  { operace: 'logika', a, b, vysledek: kod },
  moznosti, `udalost-${druh}`);
}

// Celkem a modrych je dano; kolik je cervenych (priznivych)?
function sancePocet(nahoda: Nahoda): Uloha {
  const vysledek = nahoda.cele(2, 9);
  const b = nahoda.cele(2, 9);
  const n = vysledek + b;
  return cislo(nahoda, Z('nahoda-a-sance', D_SANCE,
    'zadani.v4.doplneni.sance.pocet', 'doplneniSance',
    'vysvetleni.v4.doplneni.sance.pocet'),
  { a: vysledek, b, n, vysledek },
  balonky(vysledek, b),
  { operace: 'minus', a: n, b, vysledek }, 30,
  [b, n]);
}

// Sance jako zlomek: cervenych z celku.
function sanceZlomek(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(2, 8);
  let b = nahoda.cele(2, 8);
  if (b === a) b += 1;
  const n = a + b;
  const moznost = (x: number, y: number): Moznost => ({
    id: `zlomek-${x}-${y}`, textKlic: 'moznost.v4.zlomek',
    parametry: { a: x, b: y },
  });
  const moznosti = [moznost(a, n), moznost(b, n), moznost(a, b)];
  return vyber(nahoda, Z('nahoda-a-sance', D_SANCE,
    'zadani.v4.doplneni.sance.zlomek', 'doplneniSanceVyber',
    'vysvetleni.v4.doplneni.sance.zlomek'),
  { a, b, n, vysledek: a },
  balonky(a, b),
  { operace: 'cast', a, b: n, vysledek: a },
  moznosti, `zlomek-${a}-${n}`);
}

// Hod kostkou: kolik cisel splnuje podminku?
function sanceKostka(nahoda: Nahoda): Uloha {
  const druh = nahoda.vyber(['suda', 'licha', 'vetsi', 'mensi'] as const);
  const a = druh === 'vetsi' ? nahoda.cele(1, 5)
    : druh === 'mensi' ? nahoda.cele(2, 6) : 0;
  const vysledek = druh === 'vetsi' ? 6 - a
    : druh === 'mensi' ? a - 1 : 3;
  return cislo(nahoda, Z('nahoda-a-sance', D_SANCE,
    `zadani.v4.doplneni.sance.kostka.${druh}`, 'doplneniSance',
    `vysvetleni.v4.doplneni.sance.kostka.${druh}`),
  { a, vysledek },
  { typ: 'skupiny', skupiny: [{ predmet: 'kostka', pocet: 6 }] },
  { operace: 'logika', a, b: 6, vysledek }, 12,
  [6 - vysledek, 6]);
}

// Dva pytle se stejnym celkem: kde je vetsi sance na cerveny?
function sanceDvaPytle(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(2, 8);
  let c = nahoda.cele(2, 8);
  if (c === a) c += 1;
  const b = 10 - a;
  const d = 10 - c;
  const prvniVetsi = a > c;
  const moznosti: Moznost[] = [
    { id: 'pytel-prvni', textKlic: 'moznost.v4.doplneni.pytel.prvni' },
    { id: 'pytel-druhy', textKlic: 'moznost.v4.doplneni.pytel.druhy' },
    { id: 'pytel-stejna', textKlic: 'moznost.v4.doplneni.sance.stejna' },
  ];
  return vyber(nahoda, Z('nahoda-a-sance', D_SANCE,
    'zadani.v4.doplneni.sance.dvaPytle', 'doplneniSanceVyber',
    `vysvetleni.v4.doplneni.sance.dvaPytle.${prvniVetsi ? 'prvni' : 'druhy'}`),
  { a, b, c, d, vysledek: prvniVetsi ? a : c },
  { typ: 'zadny' },
  { operace: 'logika', a, b: c, vysledek: prvniVetsi ? a : c },
  moznosti, prvniVetsi ? 'pytel-prvni' : 'pytel-druhy');
}

// --- Mise 6: prostorova geometrie ---

const D_PROSTOR = 'vyprava-prostorova-geometrie';

function kvadrRozmery(nahoda: Nahoda): [number, number, number] {
  const a = nahoda.cele(3, 7);
  let b = nahoda.cele(2, 6);
  if (b === a) b += 1;
  let c = nahoda.cele(2, 5);
  if (c === a || c === b) c += 1;
  return [a, b, c];
}

// Sit kvadru: kolik sten je v siti?
function prostorSitSteny(nahoda: Nahoda): Uloha {
  const [a, b, c] = kvadrRozmery(nahoda);
  return cislo(nahoda, Z('prostorova-geometrie', D_PROSTOR,
    'zadani.v4.doplneni.prostor.sitSteny', 'doplneniProstor',
    'vysvetleni.v4.doplneni.prostor.sitSteny'),
  { a, b, c, vysledek: 6 },
  { typ: 'kvadrSit', a, b, c },
  { operace: 'geometrie', a, b, c, vysledek: 6 }, 20,
  [4, 8, 12]);
}

// Kvadr: steny, hrany, nebo vrcholy?
function prostorKvadr(nahoda: Nahoda): Uloha {
  const druh = nahoda.vyber(['steny', 'hrany', 'vrcholy'] as const);
  const vysledek = druh === 'steny' ? 6 : druh === 'hrany' ? 12 : 8;
  const [a, b, c] = kvadrRozmery(nahoda);
  return cislo(nahoda, Z('prostorova-geometrie', D_PROSTOR,
    `zadani.v4.doplneni.prostor.kvadr.${druh}`, 'doplneniProstor',
    `vysvetleni.v4.doplneni.prostor.kvadr.${druh}`),
  { a, b, c, vysledek },
  { typ: 'kvadrSit', a, b, c },
  { operace: 'geometrie', a, b, c, vysledek }, 20,
  [6, 8, 12].filter((x) => x !== vysledek));
}

// Plocha jedne steny ze site kvadru.
function prostorStenaPlocha(nahoda: Nahoda): Uloha {
  const [a, b, c] = kvadrRozmery(nahoda);
  const vysledek = a * b;
  return cislo(nahoda, Z('prostorova-geometrie', D_PROSTOR,
    'zadani.v4.doplneni.prostor.stenaPlocha', 'doplneniProstor',
    'vysvetleni.v4.doplneni.prostor.stenaPlocha'),
  { a, b, c, vysledek },
  { typ: 'kvadrSit', a, b, c },
  { operace: 'plocha', a, b, vysledek }, 80,
  [2 * (a + b), a * c, vysledek + a]);
}

// Delka vsech hran krychle dohromady.
function prostorHranyKrychle(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(2, 9);
  const vysledek = 12 * a;
  return cislo(nahoda, Z('prostorova-geometrie', D_PROSTOR,
    'zadani.v4.doplneni.prostor.hranyKrychle', 'doplneniProstor',
    'vysvetleni.v4.doplneni.prostor.hranyKrychle'),
  { a, b: 12, vysledek },
  { typ: 'kvadrSit', a, b: a, c: a },
  { operace: 'krat', a, b: 12, vysledek }, 160,
  [6 * a, 8 * a, vysledek + a]);
}

const TELESA: TelesoDruh[] = ['krychle', 'jehlan', 'kuzel', 'koule', 'valec'];

// Poznej teleso na obrazku.
function prostorTeleso(nahoda: Nahoda): Uloha {
  const hledane = nahoda.vyber(TELESA);
  const ostatni = nahoda.zamichej(TELESA.filter((t) => t !== hledane));
  const moznosti: Moznost[] = [hledane, ...ostatni.slice(0, 3)]
    .map((teleso) => ({
      id: `teleso-${teleso}`,
      textKlic: `moznost.v4.doplneni.teleso.${teleso}`,
    }));
  return vyber(nahoda, Z('prostorova-geometrie', D_PROSTOR,
    'zadani.v4.doplneni.prostor.teleso', 'doplneniProstorVyber',
    `vysvetleni.v4.doplneni.prostor.teleso.${hledane}`),
  { vysledek: TELESA.indexOf(hledane) },
  { typ: 'telesa', telesa: [hledane] },
  {
    operace: 'geometrie', a: TELESA.indexOf(hledane), b: 0,
    vysledek: TELESA.indexOf(hledane), teleso: hledane,
  },
  moznosti, `teleso-${hledane}`);
}

// Plocha cele site krychle (sest sten).
function prostorSitKrychle(nahoda: Nahoda): Uloha {
  const a = nahoda.cele(2, 7);
  const mezivysledek = a * a;
  const vysledek = 6 * mezivysledek;
  return cislo(nahoda, Z('prostorova-geometrie', D_PROSTOR,
    'zadani.v4.doplneni.prostor.sitKrychle', 'doplneniProstor',
    'vysvetleni.v4.doplneni.prostor.sitKrychle'),
  { a, b: 6, mezivysledek, vysledek },
  { typ: 'kvadrSit', a, b: a, c: a },
  { operace: 'plocha', a, b: 6 * a, vysledek }, 400,
  [mezivysledek, 4 * mezivysledek, vysledek + mezivysledek]);
}

export const MISE_VYPRAVY_DOPLNENI: MiseDefinice[] = [
  mise('procenta-na-vyprave', 331, [D_PROCENTA], 90, [
    procentaZeSta, procentaZCastky, procentaSleva,
    procentaUsetri, procentaZbytek, procentaKolik,
  ]),
  mise('kombinovane-operace', 332, [D_KOMB], 90, [
    kombKratMinus, kombMinusKrat, kombZavorkaPlus,
    kombZavorkaMinus, kombKratZavorka, kombPribeh,
  ]),
  mise('konstrukce-ve-siti', 333, [D_KONSTRUKCE], 60, [
    konstrukceCtverecObsah, konstrukceObdelnikObsah,
    konstrukceCtverecObvod, konstrukceObdelnikObvod,
    konstrukceStrana, konstrukceChybi,
  ]),
  mise('logicke-vyzvy', 334, [D_LOGIKA], 90, [
    logikaObleceni, logikaCesty, logikaPravda,
    logikaRadaPlus, logikaRadaKrat, logikaZebra,
  ]),
  mise('nahoda-a-sance', 335, [D_SANCE], 90, [
    sanceVetsi, sanceJista, sancePocet,
    sanceZlomek, sanceKostka, sanceDvaPytle,
  ]),
  mise('prostorova-geometrie', 336, [D_PROSTOR], 60, [
    prostorSitSteny, prostorKvadr, prostorStenaPlocha,
    prostorHranyKrychle, prostorTeleso, prostorSitKrychle,
  ]),
];
