import type { Jazyk } from '../../jadro/typy.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type {
  DovednostDefinice, MiseDefinice, Moznost, TvarDruh, Uloha,
} from '../../mise/typy.ts';
import { DOVEDNOSTI_KUCHYNE } from './dovednosti.ts';
import {
  cislo, desetinneUloha, formatDesetinne, generujSloty,
  ukazkaZeSlotu, vyber, Z, zlomekMoznost,
} from './pomocnici.ts';

// Doplneni sveta 5 (mise 31-36, poradi 431-436): pravdepodobnost,
// prima umernost a skalovani receptu, logika/vzory/kombinatorika,
// zaporna cisla s nerovnostmi a rovnicemi, pisemne pocitani
// s desetinnymi cisly + zaokrouhlovani a odhad nakupu, osova
// a stredova soumernost a konstrukce propedeuticky. Kazda mise
// ma 6 uloh (sloty 0-5, kazdy jina sablona), texty CZ/SK jsou
// v texty-cs.ts/texty-sk.ts, dovednosti v dovednosti.ts
// (nazvy v lokalizaci). Rodic zapoji MISE_KUCHYNE_DOPLNENI
// do MISE_KUCHYNE v index.ts; dovednosti uz jsou soucasti
// DOVEDNOSTI_KUCHYNE, export nize je jen jejich vyber.
//
// Semantika kontrola pro nezavisly prepocet v testech je
// u kazde sablony v komentari; kde to jde, sedi na obecna
// pravidla (plus/minus/krat/deleno/porovnani/zaokrouhleni).

const NOVE_DOVEDNOSTI = [
  'kuchyne-pravdepodobnost',
  'kuchyne-prima-umernost',
  'kuchyne-logika-kombinatorika',
  'kuchyne-zaporna-nerovnosti-rovnice',
  'kuchyne-desetinne-pisemne-zaokrouhleni',
  'kuchyne-soumernost-konstrukce',
];

export const DOVEDNOSTI_KUCHYNE_DOPLNENI: DovednostDefinice[] =
  DOVEDNOSTI_KUCHYNE.filter((d) => NOVE_DOVEDNOSTI.includes(d.id));

// Zlomkove moznosti bez duplicit (i citatel 0 nebo vetsi
// nez jmenovatel jako distraktor, napr. prevraceny zlomek).
function zlomky(kandidati: Array<[number, number]>): Moznost[] {
  const videne = new Set<string>();
  const moznosti: Moznost[] = [];
  for (const [a, b] of kandidati) {
    const id = `zlomek-${a}-${b}`;
    if (b >= 1 && a >= 0 && !videne.has(id) && moznosti.length < 4) {
      videne.add(id);
      moznosti.push(zlomekMoznost(a, b));
    }
  }
  return moznosti;
}

// Moznosti celych cisel vcetne zapornych: popisek se znamenkem,
// hodnota v parametrech (moznost.hodnota zustava prazdna).
function cislaSeZnamenkem(
  spravna: number, kandidati: number[],
): { moznosti: Moznost[]; spravnaId: string } {
  const hodnoty = [spravna];
  for (const k of kandidati) {
    if (hodnoty.length >= 4) break;
    if (!hodnoty.includes(k)) hodnoty.push(k);
  }
  for (let k = spravna + 1; hodnoty.length < 4; k++) {
    if (!hodnoty.includes(k)) hodnoty.push(k);
  }
  return {
    moznosti: hodnoty.map((hodnota) => ({
      id: `cislo-${hodnota}`, popisek: String(hodnota),
      parametry: { hodnota },
    })),
    spravnaId: `cislo-${spravna}`,
  };
}

function mise(
  id: string, poradi: number, dovednostId: string,
  pocetVariaci: number,
  sloty: Array<(nahoda: Nahoda) => Uloha>,
): MiseDefinice {
  const vytvor = (nahoda: Nahoda, slot: number): Uloha =>
    sloty[slot % sloty.length](nahoda);
  return {
    id,
    svetId: 'kuchyne-laborator',
    poradi,
    dovednostIds: [dovednostId],
    nazevKlic: `mise.${id}.nazev`,
    pribehKlic: `mise.${id}.pribeh`,
    cilKlic: `mise.${id}.cil`,
    pocetKroku: 6,
    odmenaId: `nalepka-${id}`,
    pocetVariaci,
    generuj: (seed, jazyk: Jazyk = 'cs') => generujSloty(
      `${seed}:${jazyk}`, 6, (n, slot) => vytvor(n, slot)),
    generujUkazku: (seed, jazyk: Jazyk = 'cs') => ukazkaZeSlotu(
      `${seed}:${jazyk}`, (n, slot) => vytvor(n, slot)),
  };
}

// --- Mise 31: pravdepodobnost (sance jako zlomek, jistota) ---
const D_PRAVDEPODOBNOST = 'kuchyne-pravdepodobnost';

function pravdepodobnost(nahoda: Nahoda, varianta: number): Uloha {
  const miseId = 'm5-31';
  if (varianta === 1) {
    // Ktera barva ma vetsi sanci. kontrola: a/b pocty,
    // vysledek 1 = cervena, 2 = zelena (spravnaId rozhoduje).
    const a = nahoda.cele(2, 12);
    let b = nahoda.cele(2, 12);
    if (b === a) b += 1;
    const cervena = a > b;
    const moznosti: Moznost[] = [
      { id: 'barva-cervena', textKlic: 'moznost.v5.pravdepodobnost.cervene' },
      { id: 'barva-zelena', textKlic: 'moznost.v5.pravdepodobnost.zelene' },
      { id: 'barva-stejne', textKlic: 'moznost.v5.pravdepodobnost.stejne' },
    ];
    return vyber(nahoda, Z(miseId, D_PRAVDEPODOBNOST,
      'zadani.v5.pravdepodobnost.vetsiSance', 'pravdepodobnostVetsi',
      'vysvetleni.v5.pravdepodobnost.vetsiSance'),
    { a, b, vysledek: cervena ? 1 : 2 },
    {
      typ: 'skupiny',
      skupiny: [
        { predmet: 'jablko', pocet: a },
        { predmet: 'jablko', pocet: b, jinaBarva: true },
      ],
    },
    { operace: 'logika', a, b, vysledek: cervena ? 1 : 2 },
    moznosti, cervena ? 'barva-cervena' : 'barva-zelena');
  }
  if (varianta === 2) {
    // Kostka: pocet priznivych vysledku. kontrola minus:
    // vysledek = 6 - a (a = hranice).
    const a = nahoda.cele(1, 5);
    const vysledek = 6 - a;
    return cislo(nahoda, Z(miseId, D_PRAVDEPODOBNOST,
      'zadani.v5.pravdepodobnost.kostka', 'pravdepodobnost',
      'vysvetleni.v5.pravdepodobnost.kostka'),
    { a, vysledek },
    { typ: 'skupiny', skupiny: [{ predmet: 'kostka', pocet: 6 }] },
    { operace: 'minus', a: 6, b: a, vysledek }, 10, [a, 6]);
  }
  if (varianta === 3) {
    // Kolo stesti: sance a/celkem. kontrola zlomek: a = vyherni
    // dilky, b = celkem dilku, vysledek = a (citatel sance).
    const celkem = nahoda.vyber([8, 10, 12]);
    const a = nahoda.cele(2, celkem - 2);
    return vyber(nahoda, Z(miseId, D_PRAVDEPODOBNOST,
      'zadani.v5.pravdepodobnost.kolo', 'pravdepodobnost',
      'vysvetleni.v5.pravdepodobnost.kolo'),
    { a, b: celkem, vysledek: `${a}/${celkem}` },
    { typ: 'cast', celkem, zvyrazneno: a },
    { operace: 'zlomek', a, b: celkem, vysledek: a },
    zlomky([[a, celkem], [celkem - a, celkem],
      [a + 1, celkem], [a - 1, celkem], [a + 2, celkem]]),
    `zlomek-${a}-${celkem}`);
  }
  if (varianta === 4) {
    // Nemozny jev: zadne zelene jablko. kontrola logika:
    // a = pocet cervenych, vysledek 0 = sance zeleneho.
    const a = nahoda.cele(3, 14);
    const moznosti: Moznost[] = [
      { id: 'sance-nemozne', textKlic: 'moznost.v5.pravdepodobnost.nemozne' },
      { id: 'sance-jiste', textKlic: 'moznost.v5.pravdepodobnost.jiste' },
      { id: 'sance-polovicni', textKlic: 'moznost.v5.pravdepodobnost.polovicni' },
    ];
    return vyber(nahoda, Z(miseId, D_PRAVDEPODOBNOST,
      'zadani.v5.pravdepodobnost.nemozne', 'pravdepodobnostNemozne',
      'vysvetleni.v5.pravdepodobnost.nemozne'),
    { a, vysledek: 0 },
    { typ: 'skupiny', skupiny: [{ predmet: 'jablko', pocet: a }] },
    { operace: 'logika', a, b: 0, vysledek: 0 },
    moznosti, 'sance-nemozne');
  }
  if (varianta === 5) {
    // Doplneni na stejnou sanci. kontrola minus: vysledek = b - a.
    const a = nahoda.cele(2, 8);
    const vysledek = nahoda.cele(1, 7);
    const b = a + vysledek;
    return cislo(nahoda, Z(miseId, D_PRAVDEPODOBNOST,
      'zadani.v5.pravdepodobnost.stejnaSance', 'pravdepodobnost',
      'vysvetleni.v5.pravdepodobnost.stejnaSance'),
    { a, b, vysledek },
    {
      typ: 'skupiny',
      skupiny: [
        { predmet: 'jablko', pocet: a },
        { predmet: 'jablko', pocet: b, jinaBarva: true },
      ],
    },
    { operace: 'minus', a: b, b: a, vysledek }, 20, [b, a + b]);
  }
  // Sance cerveneho jablka jako zlomek a/(a+b).
  // kontrola zlomek: a = cervena, b = celkem, c = zelena,
  // vysledek = a (citatel sance).
  const a = nahoda.cele(2, 9);
  const b = nahoda.cele(2, 9);
  const celkem = a + b;
  return vyber(nahoda, Z(miseId, D_PRAVDEPODOBNOST,
    'zadani.v5.pravdepodobnost.sanceZlomek', 'pravdepodobnost',
    'vysvetleni.v5.pravdepodobnost.sanceZlomek'),
  { a, b, mezivysledek: celkem, vysledek: `${a}/${celkem}` },
  {
    typ: 'skupiny',
    skupiny: [
      { predmet: 'jablko', pocet: a },
      { predmet: 'jablko', pocet: b, jinaBarva: true },
    ],
  },
  { operace: 'zlomek', a, b: celkem, c: b, vysledek: a },
  zlomky([[a, celkem], [b, celkem], [a + 1, celkem],
    [a - 1, celkem], [a, b]]),
  `zlomek-${a}-${celkem}`);
}

// --- Mise 32: prima umernost / skalovani receptu ---
const D_UMERNOST = 'kuchyne-prima-umernost';

function primaUmernost(nahoda: Nahoda, varianta: number): Uloha {
  const miseId = 'm5-32';
  if (varianta === 1) {
    // Na jednu porci. kontrola deleno: vysledek = b / a.
    const a = nahoda.cele(2, 9);
    const vysledek = nahoda.cele(4, 24) * 5;
    const b = a * vysledek;
    return cislo(nahoda, Z(miseId, D_UMERNOST,
      'zadani.v5.umerost.naPorci', 'primaUmernost',
      'vysvetleni.v5.umerost.naPorci'),
    { a, b, vysledek },
    { typ: 'skupiny', skupiny: [{ predmet: 'rohlik', pocet: a }] },
    { operace: 'deleno', a: b, b: a, vysledek }, 200, [b, vysledek + a]);
  }
  if (varianta === 2) {
    // Skalovani dolu (mene porci). kontrola deleno:
    // vysledek = b / mezivysledek (krat mensi recept).
    const c = nahoda.cele(2, 5);
    const k = nahoda.cele(2, 3);
    const a = c * k;
    const jednotka = nahoda.cele(6, 18) * 5;
    const b = a * jednotka;
    const vysledek = c * jednotka;
    return cislo(nahoda, Z(miseId, D_UMERNOST,
      'zadani.v5.umerost.menePorci', 'primaUmernost',
      'vysvetleni.v5.umerost.menePorci'),
    { a, b, c, mezivysledek: k, vysledek },
    { typ: 'skupiny', skupiny: [{ predmet: 'rohlik', pocet: a }] },
    { operace: 'deleno', a: b, b: k, c, vysledek }, 1000,
    [b, jednotka]);
  }
  if (varianta === 3) {
    // Tabulka umernosti, chybejici hodnota pro 3 porce je ve
    // vizualu 0 = otaznik. kontrola krat: vysledek = a * 3
    // (a = gramy na porci).
    const a = nahoda.cele(5, 19) * 5;
    const vysledek = a * 3;
    return cislo(nahoda, Z(miseId, D_UMERNOST,
      'zadani.v5.umerost.tabulka', 'primaUmernost',
      'vysvetleni.v5.umerost.tabulka'),
    { a, mezivysledek: a * 2, c: a * 4, vysledek },
    { typ: 'tabulka', hodnoty: [a, a * 2, 0, a * 4] },
    { operace: 'krat', a, b: 3, vysledek }, 500, [a * 2, a * 4]);
  }
  if (varianta === 4) {
    // Cena podle poctu kusu. kontrola krat:
    // vysledek = mezivysledek (cena kusu) * c (novy pocet).
    const a = nahoda.cele(2, 6);
    const cena = nahoda.cele(5, 25);
    const b = a * cena;
    const c = a * nahoda.cele(2, 4);
    const vysledek = c * cena;
    return cislo(nahoda, Z(miseId, D_UMERNOST,
      'zadani.v5.umerost.cenaKusu', 'primaUmernost',
      'vysvetleni.v5.umerost.cenaKusu'),
    { a, b, c, mezivysledek: cena, vysledek },
    { typ: 'skupiny', skupiny: [{ predmet: 'rohlik', pocet: a }] },
    { operace: 'krat', a: cena, b: c, c: a, vysledek }, 1000,
    [b + cena, b * 2]);
  }
  if (varianta === 5) {
    // Recept a pul (1,5x). kontrola plus:
    // vysledek = b + mezivysledek (polovina mnozstvi).
    const a = nahoda.cele(2, 6) * 2;
    const jednotka = nahoda.cele(6, 18) * 5;
    const b = a * jednotka;
    const c = a + a / 2;
    const vysledek = b + b / 2;
    return cislo(nahoda, Z(miseId, D_UMERNOST,
      'zadani.v5.umerost.receptAPul', 'primaUmernost',
      'vysvetleni.v5.umerost.receptAPul'),
    { a, b, c, mezivysledek: b / 2, vysledek },
    { typ: 'skupiny', skupiny: [{ predmet: 'rohlik', pocet: a }] },
    { operace: 'plus', a: b, b: b / 2, c: a, vysledek }, 2000,
    [b * 2, b + jednotka]);
  }
  // Skalovani nahoru (vic porci). kontrola krat:
  // vysledek = b * mezivysledek (kolikrat vic porci).
  const a = nahoda.cele(2, 6);
  const jednotka = nahoda.cele(6, 18) * 5;
  const b = a * jednotka;
  const k = nahoda.cele(2, 4);
  const c = a * k;
  const vysledek = b * k;
  return cislo(nahoda, Z(miseId, D_UMERNOST,
    'zadani.v5.umerost.vicePorci', 'primaUmernost',
    'vysvetleni.v5.umerost.vicePorci'),
  { a, b, c, mezivysledek: k, vysledek },
  { typ: 'skupiny', skupiny: [{ predmet: 'rohlik', pocet: a }] },
  { operace: 'krat', a: b, b: k, c: a, vysledek }, 3000,
  [b + b, b + c]);
}

// --- Mise 33: logika, vzory a kombinatorika ---
const D_LOGIKA = 'kuchyne-logika-kombinatorika';

function logika(nahoda: Nahoda, varianta: number): Uloha {
  const miseId = 'm5-33';
  if (varianta === 1) {
    // Opakujici se vzor tvaru. kontrola logika: a = delka rady,
    // b = delka cyklu vzoru, c = posun cyklu, vysledek = index
    // dalsiho tvaru v cyklu; spravny tvar je v parametru vysledek
    // jako kod (kruh/ctverec/...) a v moznosti tvar.
    const dvojice = nahoda.vyber([
      ['kruh', 'ctverec'], ['trojuhelnik', 'kruh'],
      ['ctverec', 'trojuhelnik'], ['obdelnik', 'kruh'],
      ['kruh', 'trojuhelnik'], ['ctverec', 'obdelnik'],
    ] as Array<[TvarDruh, TvarDruh]>);
    const cyklus: TvarDruh[] = nahoda.vyber([0, 1]) === 0
      ? [dvojice[0], dvojice[1]]
      : [dvojice[0], dvojice[0], dvojice[1]];
    const posun = nahoda.cele(0, cyklus.length - 1);
    const rada = Array.from({ length: 6 },
      (_, i) => cyklus[(posun + i) % cyklus.length]);
    const dalsiIndex = (posun + 6) % cyklus.length;
    const dalsi = cyklus[dalsiIndex];
    const treti = (['kruh', 'ctverec', 'trojuhelnik', 'obdelnik'] as TvarDruh[])
      .find((t) => !dvojice.includes(t)) ?? 'kruh';
    const moznosti: Moznost[] = [dvojice[0], dvojice[1], treti]
      .map((tvar) => ({ id: `tvar-${tvar}`, tvar }));
    return vyber(nahoda, Z(miseId, D_LOGIKA,
      'zadani.v5.logika.vzorTvaru', 'logikaTvar',
      'vysvetleni.v5.logika.vzorTvaru'),
    { vysledek: dalsi },
    { typ: 'tvary', tvary: rada },
    {
      operace: 'logika', a: rada.length, b: cyklus.length,
      c: posun, vysledek: dalsiIndex,
    },
    moznosti, `tvar-${dalsi}`);
  }
  if (varianta === 2) {
    // Kombinace obeda. kontrola krat: vysledek = a * b.
    const a = nahoda.cele(2, 5);
    const b = nahoda.cele(2, 6);
    const vysledek = a * b;
    return cislo(nahoda, Z(miseId, D_LOGIKA,
      'zadani.v5.logika.kombinaceObeda', 'logikaVzory',
      'vysvetleni.v5.logika.kombinaceObeda'),
    { a, b, vysledek },
    { typ: 'plocha', sirka: a, vyska: b },
    { operace: 'krat', a, b, vysledek }, 60, [a + b]);
  }
  if (varianta === 3) {
    // Dvojice chuti bez opakovani. kontrola logika:
    // vysledek = a * (a - 1) / 2, c = 2 (vybira se dvojice).
    const a = nahoda.cele(4, 7);
    const vysledek = (a * (a - 1)) / 2;
    return cislo(nahoda, Z(miseId, D_LOGIKA,
      'zadani.v5.logika.dvojiceChuti', 'logikaVzory',
      'vysvetleni.v5.logika.dvojiceChuti'),
    { a, vysledek },
    { typ: 'skupiny', skupiny: [{ predmet: 'kvet', pocet: a }] },
    { operace: 'logika', a, b: a - 1, c: 2, vysledek }, 60,
    [a * 2, a * (a - 1)]);
  }
  if (varianta === 4) {
    // Poradi podle vahy. kontrola logika: vysledek 2 = treti
    // nadoba v zadani (parametr c) je nejlehci.
    const poradi = nahoda.zamichej(['A', 'B', 'C']);
    const [a, b, c] = poradi;
    const moznosti: Moznost[] = ['A', 'B', 'C'].map((pismeno) => ({
      id: `nadoba-${pismeno}`, popisek: pismeno,
      parametry: { pismeno },
    }));
    return vyber(nahoda, Z(miseId, D_LOGIKA,
      'zadani.v5.logika.nejlehciNadoba', 'logikaVzory',
      'vysvetleni.v5.logika.nejlehciNadoba'),
    { a, b, c, vysledek: c },
    { typ: 'zadny' },
    { operace: 'logika', a: 0, b: 1, c: 2, vysledek: 2 },
    moznosti, `nadoba-${c}`);
  }
  if (varianta === 5) {
    // Rada s dvojnasobkem. kontrola krat: vysledek = c * 2.
    const a = nahoda.cele(2, 9);
    const b = a * 2;
    const c = b * 2;
    const vysledek = c * 2;
    return cislo(nahoda, Z(miseId, D_LOGIKA,
      'zadani.v5.logika.radaDvojnasobek', 'logikaVzory',
      'vysvetleni.v5.logika.radaDvojnasobek'),
    { a, b, c, mezivysledek: 2, vysledek },
    { typ: 'zadny' },
    { operace: 'krat', a: c, b: 2, vysledek }, 200, [c + a, c + b]);
  }
  // Ciselna rada s krokem. kontrola logika: vysledek = c + b
  // (c = posledni cislo rady, b = krok).
  const a = nahoda.cele(2, 30);
  const krok = nahoda.cele(2, 12);
  const b = a + krok;
  const c = b + krok;
  const vysledek = c + krok;
  return cislo(nahoda, Z(miseId, D_LOGIKA,
    'zadani.v5.logika.ciselnaRada', 'logikaVzory',
    'vysvetleni.v5.logika.ciselnaRada'),
  { a, b, c, mezivysledek: krok, vysledek },
  { typ: 'zadny' },
  { operace: 'logika', a, b: krok, c, vysledek }, 120, [c, a + krok]);
}

// --- Mise 34: zaporna cisla, nerovnosti a rovnice ---
const D_ZAPORNA = 'kuchyne-zaporna-nerovnosti-rovnice';

function zaporna(nahoda: Nahoda, varianta: number): Uloha {
  const miseId = 'm5-34';
  if (varianta === 1) {
    // Porovnani cisel vcetne zapornych. kontrola porovnani:
    // vysledek = max(a, b).
    const a = nahoda.cele(-15, 8);
    let b = nahoda.cele(-15, 8);
    if (b === a) b += 3;
    const vysledek = Math.max(a, b);
    const moznosti: Moznost[] = [a, b].map((hodnota) => ({
      id: `cislo-${hodnota}`, popisek: String(hodnota),
      parametry: { hodnota },
    }));
    return vyber(nahoda, Z(miseId, D_ZAPORNA,
      'zadani.v5.zaporna.vetsiCislo', 'zapornaRovnice',
      'vysvetleni.v5.zaporna.vetsiCislo'),
    { a, b, vysledek },
    { typ: 'osa', min: -16, max: 12, krok: 2, oznacene: [a, b] },
    { operace: 'porovnani', a, b, vysledek },
    moznosti, `cislo-${vysledek}`);
  }
  if (varianta === 2) {
    // Zmena teploty pres nulu. kontrola zaporne:
    // vysledek = a + b (a zaporne, b kladne otepleni).
    const a = nahoda.cele(-14, -2);
    const b = nahoda.cele(2, 16);
    const vysledek = a + b;
    const { moznosti, spravnaId } = cislaSeZnamenkem(
      vysledek, [a - b, b, -a]);
    return vyber(nahoda, Z(miseId, D_ZAPORNA,
      'zadani.v5.zaporna.otepleni', 'zapornaRovnice',
      'vysvetleni.v5.zaporna.otepleni'),
    { a, b, vysledek },
    { typ: 'teplomer', teplota: a, min: -16, max: 16 },
    { operace: 'zaporne', a, b, vysledek }, moznosti, spravnaId);
  }
  if (varianta === 3) {
    // Nerovnost x < a / x > a. kontrola zaporne: a = hranice,
    // b = 0 pro x < a, 1 pro x > a; vysledek podminku splnuje,
    // ostatni moznosti ne (v zadani je i samotna hranice a).
    const a = nahoda.cele(-8, 6);
    const mensi = nahoda.vyber([true, false]);
    const vysledek = mensi
      ? a - nahoda.cele(1, 5) : a + nahoda.cele(1, 5);
    const spatne = mensi
      ? [a, a + 2, a + 5] : [a, a - 2, a - 5];
    const { moznosti, spravnaId } = cislaSeZnamenkem(vysledek, spatne);
    return vyber(nahoda, Z(miseId, D_ZAPORNA,
      mensi
        ? 'zadani.v5.zaporna.nerovnostMensi'
        : 'zadani.v5.zaporna.nerovnostVetsi',
      'zapornaRovnice', 'vysvetleni.v5.zaporna.nerovnost'),
    { a, vysledek },
    { typ: 'osa', min: -16, max: 12, krok: 2, oznacene: [a] },
    { operace: 'zaporne', a, b: mensi ? 0 : 1, vysledek },
    moznosti, spravnaId);
  }
  if (varianta === 4) {
    // Rovnice x + a = b se zapornym x. kontrola minus:
    // vysledek = b - a (v kontrola a = b, b = a ze zadani).
    const a = nahoda.cele(3, 15);
    const vysledek = nahoda.cele(-12, -1);
    const b = vysledek + a;
    const { moznosti, spravnaId } = cislaSeZnamenkem(
      vysledek, [-vysledek, b, vysledek + 2]);
    return vyber(nahoda, Z(miseId, D_ZAPORNA,
      'zadani.v5.zaporna.rovnicePlus', 'zapornaRovnice',
      'vysvetleni.v5.zaporna.rovnicePlus'),
    { a, b, vysledek },
    { typ: 'osa', min: -14, max: 16, krok: 2, oznacene: [b] },
    { operace: 'minus', a: b, b: a, vysledek }, moznosti, spravnaId);
  }
  if (varianta === 5) {
    // Rovnice a * x = b. kontrola deleno: vysledek = b / a.
    const a = nahoda.cele(2, 9);
    const vysledek = nahoda.cele(2, 12);
    const b = a * vysledek;
    return cislo(nahoda, Z(miseId, D_ZAPORNA,
      'zadani.v5.zaporna.rovniceKrat', 'zapornaRovnice',
      'vysvetleni.v5.zaporna.rovniceKrat'),
    { a, b, vysledek },
    { typ: 'zadny' },
    { operace: 'deleno', a: b, b: a, vysledek }, 30, [b - a, a + vysledek]);
  }
  // Cteni teploty pod nulou. kontrola zaporne: vysledek = a.
  const a = nahoda.cele(-18, -2);
  const { moznosti, spravnaId } = cislaSeZnamenkem(a, [-a, a + 2, a - 2]);
  return vyber(nahoda, Z(miseId, D_ZAPORNA,
    'zadani.v5.zaporna.teplotaMrazak', 'zapornaRovnice',
    'vysvetleni.v5.zaporna.teplotaMrazak'),
  { a, vysledek: a },
  { typ: 'teplomer', teplota: a, min: -20, max: 10, skrytPopisek: true },
  { operace: 'zaporne', a, b: 0, vysledek: a }, moznosti, spravnaId);
}

// --- Mise 35: pisemne desetinna cisla, zaokrouhlovani, odhad ---
// Vnitrne v setinach. kontrola desetinne: a = aSetiny,
// vysledek = vysledek v setinach (u krat/deleno je b cele cislo).
const D_DESETINNE = 'kuchyne-desetinne-pisemne-zaokrouhleni';

function desetinnePisemne(nahoda: Nahoda, varianta: number): Uloha {
  const miseId = 'm5-35';
  if (varianta === 1) {
    // Pisemne odcitani, ruzny pocet mist. vysledek = aSetiny - bSetiny.
    const aCele = nahoda.cele(2, 9);
    const aSetiny = aCele * 100 + nahoda.cele(1, 99);
    const bSetiny = nahoda.cele(0, aCele - 1) * 100
      + nahoda.cele(1, 9) * 10;
    const vysledek = aSetiny - bSetiny;
    return desetinneUloha(nahoda, Z(miseId, D_DESETINNE,
      'zadani.v5.desetinnePisemne.minusPisemne', 'desetinnePisemne',
      'vysvetleni.v5.desetinnePisemne.minusPisemne'),
    {
      a: formatDesetinne(aSetiny, 2), b: formatDesetinne(bSetiny, 1),
      aSetiny, bSetiny, vysledek: formatDesetinne(vysledek, 2),
    },
    { typ: 'desetinneDva', aSetiny, bSetiny, mista: 2 },
    { operace: 'desetinne', a: aSetiny, b: bSetiny, vysledek }, 2);
  }
  if (varianta === 2) {
    // Nasobeni desetinneho celeho cisla. vysledek = aSetiny * b.
    const aSetiny = nahoda.cele(0, 4) * 100 + nahoda.cele(11, 99);
    const b = nahoda.cele(2, 6);
    const vysledek = aSetiny * b;
    return desetinneUloha(nahoda, Z(miseId, D_DESETINNE,
      'zadani.v5.desetinnePisemne.kratCele', 'desetinnePisemne',
      'vysvetleni.v5.desetinnePisemne.kratCele'),
    {
      a: formatDesetinne(aSetiny, 2), b, aSetiny,
      vysledek: formatDesetinne(vysledek, 2),
    },
    { typ: 'desetinne', setiny: aSetiny, mista: 2 },
    { operace: 'desetinne', a: aSetiny, b, vysledek }, 2,
    [aSetiny + b * 100]);
  }
  if (varianta === 3) {
    // Deleni desetinneho celeho cisla. aSetiny = vysledek * b.
    const vysledek = nahoda.cele(21, 199);
    const b = nahoda.cele(2, 5);
    const aSetiny = vysledek * b;
    return desetinneUloha(nahoda, Z(miseId, D_DESETINNE,
      'zadani.v5.desetinnePisemne.delenoCele', 'desetinnePisemne',
      'vysvetleni.v5.desetinnePisemne.delenoCele'),
    {
      a: formatDesetinne(aSetiny, 2), b, aSetiny,
      vysledek: formatDesetinne(vysledek, 2),
    },
    aSetiny < 1000
      ? { typ: 'desetinne', setiny: aSetiny, mista: 2 }
      : { typ: 'zadny' },
    { operace: 'desetinne', a: aSetiny, b, vysledek }, 2);
  }
  if (varianta === 4) {
    // Zaokrouhleni desetinneho na desetiny / na cele.
    // kontrola zaokrouhleni: a = aSetiny, b = 10 (desetiny)
    // nebo 100 (cele), vysledek v setinach = round(a / b) * b.
    const aSetiny = nahoda.cele(1, 8) * 100 + nahoda.cele(1, 99);
    const naDesetiny = nahoda.vyber([true, false]);
    if (naDesetiny) {
      const vysledek = Math.round(aSetiny / 10) * 10;
      return desetinneUloha(nahoda, Z(miseId, D_DESETINNE,
        'zadani.v5.desetinnePisemne.zaokrDesetiny',
        'zaokrouhleniDesetinne',
        'vysvetleni.v5.desetinnePisemne.zaokr'),
      {
        a: formatDesetinne(aSetiny, 2), aSetiny,
        vysledek: formatDesetinne(vysledek, 1),
      },
      { typ: 'desetinne', setiny: aSetiny, mista: 2 },
      { operace: 'zaokrouhleni', a: aSetiny, b: 10, vysledek }, 1);
    }
    const vysledek = Math.round(aSetiny / 100) * 100;
    const cele = vysledek / 100;
    const moznosti: Moznost[] = [cele, cele + 1, cele - 1, cele + 2]
      .filter((h) => h >= 0)
      .map((h) => ({
        id: `desetinne-${h * 100}`, popisek: String(h),
        parametry: { setiny: h * 100 },
      }));
    return vyber(nahoda, Z(miseId, D_DESETINNE,
      'zadani.v5.desetinnePisemne.zaokrCele', 'zaokrouhleniDesetinne',
      'vysvetleni.v5.desetinnePisemne.zaokr'),
    {
      a: formatDesetinne(aSetiny, 2), aSetiny,
      vysledek: String(cele),
    },
    { typ: 'desetinne', setiny: aSetiny, mista: 2 },
    { operace: 'zaokrouhleni', a: aSetiny, b: 100, vysledek },
    moznosti, `desetinne-${vysledek}`);
  }
  if (varianta === 5) {
    // Odhad nakupu zaokrouhlenim cen na desitky.
    // kontrola plus: vysledek = mezivysledek + c (zaokrouhlene
    // ceny), puvodni ceny v setinach jsou aSetiny/bSetiny.
    const aSetiny = nahoda.cele(12, 89) * 100 + nahoda.cele(1, 99);
    const bSetiny = nahoda.cele(11, 79) * 100 + nahoda.cele(1, 99);
    const zaokrA = Math.round(aSetiny / 1000) * 10;
    const zaokrB = Math.round(bSetiny / 1000) * 10;
    const vysledek = zaokrA + zaokrB;
    return cislo(nahoda, Z(miseId, D_DESETINNE,
      'zadani.v5.desetinnePisemne.odhadNakupu',
      'zaokrouhleniDesetinne',
      'vysvetleni.v5.desetinnePisemne.odhadNakupu'),
    {
      a: formatDesetinne(aSetiny, 2), b: formatDesetinne(bSetiny, 2),
      aSetiny, bSetiny, mezivysledek: zaokrA, c: zaokrB, vysledek,
    },
    { typ: 'zadny' },
    { operace: 'plus', a: zaokrA, b: zaokrB, vysledek }, 300,
    [vysledek + 10, vysledek - 10]);
  }
  // Pisemne scitani, ruzny pocet mist. vysledek = aSetiny + bSetiny.
  const aSetiny = nahoda.cele(0, 8) * 100 + nahoda.cele(1, 9) * 10;
  const bSetiny = nahoda.cele(0, 8) * 100 + nahoda.cele(1, 99);
  const vysledek = aSetiny + bSetiny;
  return desetinneUloha(nahoda, Z(miseId, D_DESETINNE,
    'zadani.v5.desetinnePisemne.plusPisemne', 'desetinnePisemne',
    'vysvetleni.v5.desetinnePisemne.plusPisemne'),
  {
    a: formatDesetinne(aSetiny, 1), b: formatDesetinne(bSetiny, 2),
    aSetiny, bSetiny, vysledek: formatDesetinne(vysledek, 2),
  },
  { typ: 'desetinneDva', aSetiny, bSetiny, mista: 2 },
  { operace: 'desetinne', a: aSetiny, b: bSetiny, vysledek }, 2);
}

// --- Mise 36: soumernost a konstrukce propedeuticky ---
const D_SOUMERNOST = 'kuchyne-soumernost-konstrukce';

function soumernostKonstrukce(nahoda: Nahoda, varianta: number): Uloha {
  const miseId = 'm5-36';
  if (varianta === 1) {
    // Pocet os soumernosti tvaru. kontrola geometrie:
    // a = vysledek = pocet os, tvar je v parametru tvar.
    const volba = nahoda.vyber([
      { tvar: 'ctverec' as TvarDruh, osy: 4, klic: 'zadani.v5.soumernost.pocetOsCtverec' },
      { tvar: 'obdelnik' as TvarDruh, osy: 2, klic: 'zadani.v5.soumernost.pocetOsObdelnik' },
      { tvar: 'trojuhelnik' as TvarDruh, osy: 1, klic: 'zadani.v5.soumernost.pocetOsTrojuhelnik' },
    ]);
    return cislo(nahoda, Z(miseId, D_SOUMERNOST,
      volba.klic, 'soumernostKonstrukce',
      'vysvetleni.v5.soumernost.pocetOs'),
    { tvar: volba.tvar, vysledek: volba.osy },
    { typ: 'tvary', tvary: [volba.tvar] },
    { operace: 'geometrie', a: volba.osy, b: 0, vysledek: volba.osy },
    10, [1, 2, 4].filter((h) => h !== volba.osy));
  }
  if (varianta === 2) {
    // Stredova soumernost bodu. kontrola geometrie: a = cx,
    // b = cy (stred), c = x bodu, vysledek = ny obrazu;
    // nx obrazu je parametr mezivysledek, y bodu parametr b
    // ulohy. Plati mezivysledek = 2*cx - x, vysledek = 2*cy - y.
    const cx = nahoda.cele(2, 4);
    const cy = nahoda.cele(2, 3);
    let x = cx + nahoda.vyber([-2, -1, 1, 2]);
    x = Math.min(6, Math.max(0, x));
    if (x === cx) x = cx + 1;
    let y = cy + nahoda.vyber([-2, -1, 1, 2]);
    y = Math.min(5, Math.max(0, y));
    if (y === cy) y = cy + 1;
    const nx = 2 * cx - x;
    const ny = 2 * cy - y;
    const kandidati: Array<[number, number]> = [
      [nx, ny], [x, y], [nx, y], [x, ny],
    ];
    const videne = new Set<string>();
    const moznosti: Moznost[] = [];
    for (const [mx, my] of kandidati) {
      const id = `bod-${mx}-${my}`;
      if (!videne.has(id) && mx >= 0 && mx <= 6 && my >= 0 && my <= 5) {
        videne.add(id);
        moznosti.push({
          id, popisek: `[${mx}, ${my}]`, parametry: { x: mx, y: my },
        });
      }
    }
    return vyber(nahoda, Z(miseId, D_SOUMERNOST,
      'zadani.v5.soumernost.stredovaBod', 'stredovaBod',
      'vysvetleni.v5.soumernost.stredovaBod'),
    { a: x, b: y, cx, cy, mezivysledek: nx, vysledek: ny },
    { typ: 'souradnice', sirka: 6, vyska: 5, x, y },
    { operace: 'geometrie', a: cx, b: cy, c: x, vysledek: ny },
    moznosti, `bod-${nx}-${ny}`);
  }
  if (varianta === 3) {
    // Pismeno se stredovou soumernosti. kontrola geometrie:
    // vysledek 1, spravne pismeno je parametr vysledek
    // a spravnaId pismeno-<pismeno>.
    const spravne = nahoda.vyber(['S', 'Z', 'N', 'H', 'O', 'X']);
    const spatna = nahoda.zamichej(
      ['A', 'B', 'C', 'E', 'F', 'G', 'J', 'K', 'L', 'P', 'R', 'T', 'V', 'Y'],
    ).slice(0, 3);
    const moznosti: Moznost[] = [spravne, ...spatna].map((pismeno) => ({
      id: `pismeno-${pismeno}`, popisek: pismeno,
      parametry: { pismeno },
    }));
    return vyber(nahoda, Z(miseId, D_SOUMERNOST,
      'zadani.v5.soumernost.stredovaPismeno', 'soumernostKonstrukce',
      'vysvetleni.v5.soumernost.stredovaPismeno'),
    { vysledek: spravne },
    { typ: 'zadny' },
    { operace: 'geometrie', a: 0, b: 1, vysledek: 1 },
    moznosti, `pismeno-${spravne}`);
  }
  if (varianta === 4) {
    // Konstrukce trojuhelniku: mozna treti strana.
    // kontrola geometrie: a/b strany, c = vysledek = treti
    // strana, plati |a - b| < vysledek < a + b.
    const a = nahoda.cele(4, 15);
    const b = nahoda.cele(4, 15);
    const vysledek = nahoda.cele(Math.abs(a - b) + 1, a + b - 1);
    return cislo(nahoda, Z(miseId, D_SOUMERNOST,
      'zadani.v5.soumernost.konstrukceTrojuhelnik',
      'soumernostKonstrukce',
      'vysvetleni.v5.soumernost.konstrukceTrojuhelnik'),
    { a, b, vysledek },
    { typ: 'usecky', delky: [a, b], popisky: true },
    { operace: 'geometrie', a, b, c: vysledek, vysledek }, 60,
    [a + b, Math.abs(a - b), a + b + 2]);
  }
  if (varianta === 5) {
    // Osa usecky a jeji stred. kontrola deleno: vysledek = a / 2.
    const a = nahoda.cele(3, 15) * 2;
    const vysledek = a / 2;
    return cislo(nahoda, Z(miseId, D_SOUMERNOST,
      'zadani.v5.soumernost.osaUsecky', 'soumernostKonstrukce',
      'vysvetleni.v5.soumernost.osaUsecky'),
    { a, vysledek },
    { typ: 'usecky', delky: [a], popisky: true },
    { operace: 'deleno', a, b: 2, vysledek }, 40, [a, a - 2]);
  }
  // Osova soumernost: doplnit bunky vpravo od osy.
  // kontrola geometrie: a = vysledek = pocet bunek vlevo.
  const sirka = 8;
  const vyska = nahoda.cele(4, 6);
  const pocet = nahoda.cele(3, 8);
  const bunky: Array<[number, number]> = [];
  const pouzite = new Set<string>();
  while (bunky.length < pocet) {
    const x = nahoda.cele(0, sirka / 2 - 1);
    const y = nahoda.cele(0, vyska - 1);
    const klic = `${x},${y}`;
    if (!pouzite.has(klic)) {
      pouzite.add(klic);
      bunky.push([x, y]);
    }
  }
  return cislo(nahoda, Z(miseId, D_SOUMERNOST,
    'zadani.v5.soumernost.doplnitBunky', 'soumernostKonstrukce',
    'vysvetleni.v5.soumernost.doplnitBunky'),
  { a: pocet, vysledek: pocet },
  { typ: 'soumernost', sirka, vyska, bunky },
  { operace: 'geometrie', a: pocet, b: 0, vysledek: pocet }, 30,
  [pocet * 2, pocet + 1]);
}

export const MISE_KUCHYNE_DOPLNENI: MiseDefinice[] = [
  mise('losovani-v-kuchyni', 431, D_PRAVDEPODOBNOST, 90,
    [0, 1, 2, 3, 4, 5].map((v) => (n: Nahoda) => pravdepodobnost(n, v))),
  mise('recept-pro-vice-hosti', 432, D_UMERNOST, 90,
    [0, 1, 2, 3, 4, 5].map((v) => (n: Nahoda) => primaUmernost(n, v))),
  mise('vzory-a-kombinace', 433, D_LOGIKA, 90,
    [0, 1, 2, 3, 4, 5].map((v) => (n: Nahoda) => logika(n, v))),
  mise('mrazak-a-teplomer', 434, D_ZAPORNA, 90,
    [0, 1, 2, 3, 4, 5].map((v) => (n: Nahoda) => zaporna(n, v))),
  mise('ucet-z-obchodu', 435, D_DESETINNE, 90,
    [0, 1, 2, 3, 4, 5].map((v) => (n: Nahoda) => desetinnePisemne(n, v))),
  mise('soumerne-ubrousky', 436, D_SOUMERNOST, 80,
    [0, 1, 2, 3, 4, 5].map((v) => (n: Nahoda) => soumernostKonstrukce(n, v))),
];
