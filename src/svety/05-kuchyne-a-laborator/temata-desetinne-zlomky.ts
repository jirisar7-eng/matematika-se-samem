import type { Moznost, Uloha } from '../../mise/typy.ts';
import {
  cislo, desetinneUloha, formatAuto, formatDesetinne, vyber,
  zlomekMoznosti, Z, type Nahoda,
} from './pomocnici.ts';

// Desetinna cisla a zlomky Samovy kuchyne a laboratore (5. trida).
// Razeni: Didaktis Matematika pro zivot 5 neexistuje (kapitola 02
// v Notionu), proto RVP ZV uzlovy bod konce 5. rocniku a nahradni
// zdroj Matyskova matematika 5. rocnik (desetinna cisla a deleni
// dvojcifernym delitelem v 1. dilu). Nasobeni/deleni desetinnych
// cisel 10 a 100 je propedeuticke (posun carky). Vnitrne se pocita
// v setinach; SK: desatinne cisla, eura a centy, 2. cyklus.

// Opakovani 4. tridy v kuchyni: velka cisla, nasobeni, deleni, obvod.
export function opakovaniVypravy(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const dovednost = 'kuchyne-opakovani';
  if (varianta % 4 === 0) {
    const a = nahoda.cele(12, 89) * 1000 + nahoda.cele(0, 999);
    const b = nahoda.cele(11, 79) * 1000 + nahoda.cele(0, 999);
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.opakovani.plus', 'opakovani', 'vysvetleni.v5.opakovani.plus'),
    { a, b, vysledek: a + b },
    { typ: 'pisemne', a, b, operace: 'plus' },
    { operace: 'plus', a, b, vysledek: a + b }, 300000, [Math.abs(a - b)]);
  }
  if (varianta % 4 === 1) {
    const a = nahoda.cele(123, 987);
    const b = nahoda.cele(3, 9);
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.opakovani.krat', 'opakovani', 'vysvetleni.v5.opakovani.krat'),
    { a, b, vysledek: a * b },
    { typ: 'pisemneNasobeni', a, b },
    { operace: 'krat', a, b, vysledek: a * b }, 10000, [a + b]);
  }
  if (varianta % 4 === 2) {
    const b = nahoda.cele(3, 9);
    const vysledek = nahoda.cele(123, 987);
    const a = b * vysledek;
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.opakovani.deleno', 'opakovani', 'vysvetleni.v5.opakovani.deleno'),
    { a, b, vysledek },
    { typ: 'pisemneDeleni', a, b },
    { operace: 'deleno', a, b, vysledek }, 1000, [vysledek + b]);
  }
  const a = nahoda.cele(4, 18);
  const b = nahoda.cele(3, 15);
  return cislo(nahoda, Z(miseId, dovednost,
    'zadani.v5.opakovani.obvod', 'opakovani', 'vysvetleni.v5.opakovani.obvod'),
  { a, b, vysledek: 2 * (a + b) },
  { typ: 'obvod', sirka: a, vyska: b },
  { operace: 'obvod', a, b, vysledek: 2 * (a + b) }, 100, [a * b, a + b]);
}

// Cteni a zapis desetinnych cisel: z vizualu, pocet desetin/setin,
// slozeni z casti, hodnota radu za carkou.
export function desetinneCteni(
  nahoda: Nahoda, miseId: string, varianta: number, mista: 1 | 2,
): Uloha {
  const dovednost = 'kuchyne-desetinne-cteni';
  const cele = nahoda.cele(0, 4);
  const zbytek = mista === 1
    ? nahoda.cele(1, 9) * 10
    : nahoda.cele(1, 99);
  const setiny = cele * 100 + zbytek;
  const a = formatDesetinne(setiny, mista);
  if (varianta % 4 === 0) {
    return desetinneUloha(nahoda, Z(miseId, dovednost,
      'zadani.v5.desetinne.cteni', 'desetinneCteni', 'vysvetleni.v5.desetinne.cteni'),
    { a, aSetiny: setiny, vysledek: a },
    { typ: 'desetinne', setiny, mista },
    { operace: 'desetinne', a: setiny, b: mista, vysledek: setiny }, mista,
    [cele * 100 + (zbytek % 10) * 10 + Math.floor(zbytek / 10)]);
  }
  if (varianta % 4 === 1) {
    const vysledek = mista === 1 ? zbytek / 10 : zbytek;
    return cislo(nahoda, Z(miseId, dovednost,
      mista === 1 ? 'zadani.v5.desetinne.kolikDesetin' : 'zadani.v5.desetinne.kolikSetin',
      'desetinneCteni', 'vysvetleni.v5.desetinne.kolik'),
    { a, aSetiny: setiny, vysledek },
    { typ: 'desetinne', setiny, mista },
    { operace: 'desetinne', a: setiny, b: mista, vysledek }, 100,
    [cele, Math.floor(zbytek / 10)]);
  }
  if (varianta % 4 === 2) {
    return desetinneUloha(nahoda, Z(miseId, dovednost,
      mista === 1 ? 'zadani.v5.desetinne.slozeniDesetiny' : 'zadani.v5.desetinne.slozeniSetiny',
      'desetinneCteni', 'vysvetleni.v5.desetinne.slozeni'),
    {
      a, aSetiny: setiny, cele,
      cast: mista === 1 ? zbytek / 10 : zbytek, vysledek: a,
    },
    { typ: 'desetinne', setiny, mista },
    { operace: 'desetinne', a: setiny, b: mista, vysledek: setiny }, mista,
    [zbytek * 100 + cele]);
  }
  // Hodnota casti za carkou: 2,35 -> 0,35 (setiny) / 2,3 -> 0,3.
  const vysledek = zbytek;
  return desetinneUloha(nahoda, Z(miseId, dovednost,
    'zadani.v5.desetinne.castZaCarkou', 'desetinneCteni',
    'vysvetleni.v5.desetinne.castZaCarkou'),
  { a, aSetiny: setiny, vysledek: formatDesetinne(vysledek, mista) },
  { typ: 'desetinne', setiny, mista },
  { operace: 'desetinne', a: setiny, b: mista, vysledek }, mista,
  [cele * 100, setiny]);
}

// Porovnavani desetinnych cisel a desetinna osa.
export function desetinnePorovnani(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const dovednost = 'kuchyne-desetinne-porovnani';
  if (varianta % 4 === 2) {
    const min = nahoda.cele(0, 3) * 100;
    const hodnota = min + nahoda.cele(1, 9) * 10;
    return desetinneUloha(nahoda, Z(miseId, dovednost,
      'zadani.v5.desetinne.osa', 'desetinnePorovnani', 'vysvetleni.v5.desetinne.osa'),
    {
      aSetiny: hodnota, vysledek: formatDesetinne(hodnota, 1),
    },
    {
      typ: 'desetinneOsa', minSetiny: min, maxSetiny: min + 100,
      hodnotaSetiny: hodnota,
    },
    { operace: 'desetinne', a: hodnota, b: min, vysledek: hodnota }, 1);
  }
  if (varianta % 4 === 3) {
    // Cislo mezi dvema desetinnymi: a < ? < b, krok desetiny.
    const aSetiny = nahoda.cele(1, 30) * 10;
    const bSetiny = aSetiny + nahoda.cele(3, 8) * 10;
    const vysledek = aSetiny + nahoda.cele(1, (bSetiny - aSetiny) / 10 - 1) * 10;
    const { moznosti, spravnaId } = (() => {
      const hodnoty = [vysledek, aSetiny, bSetiny, bSetiny + 10];
      return {
        moznosti: hodnoty.map((s) => ({
          id: `desetinne-${s}`, popisek: formatDesetinne(s, 1),
          parametry: { setiny: s },
        })) as Moznost[],
        spravnaId: `desetinne-${vysledek}`,
      };
    })();
    return vyber(nahoda, Z(miseId, dovednost,
      'zadani.v5.desetinne.mezi', 'desetinnePorovnani', 'vysvetleni.v5.desetinne.mezi'),
    {
      a: formatDesetinne(aSetiny, 1), b: formatDesetinne(bSetiny, 1),
      aSetiny, bSetiny, vysledek: formatDesetinne(vysledek, 1),
    },
    { typ: 'desetinneDva', aSetiny, bSetiny, mista: 1 },
    { operace: 'desetinne', a: aSetiny, b: bSetiny, vysledek },
    moznosti, spravnaId);
  }
  const mista: 1 | 2 = varianta % 4 === 1 ? 2 : 1;
  const cele = nahoda.cele(0, 5);
  let aSetiny = cele * 100 + (mista === 1 ? nahoda.cele(1, 9) * 10 : nahoda.cele(5, 95));
  let bSetiny = cele * 100 + (mista === 1 ? nahoda.cele(1, 9) * 10 : nahoda.cele(5, 95));
  if (bSetiny === aSetiny) bSetiny += mista === 1 ? 10 : 7;
  if (bSetiny > (cele + 1) * 100) { aSetiny -= 20; bSetiny -= 20; }
  const vetsi = varianta % 4 === 0;
  const vysledek = vetsi ? Math.max(aSetiny, bSetiny) : Math.min(aSetiny, bSetiny);
  const hodnoty = [aSetiny, bSetiny];
  const moznosti: Moznost[] = hodnoty.map((s) => ({
    id: `desetinne-${s}`, popisek: formatDesetinne(s, mista),
    parametry: { setiny: s },
  }));
  return vyber(nahoda, Z(miseId, dovednost,
    vetsi ? 'zadani.v5.desetinne.vetsi' : 'zadani.v5.desetinne.mensi',
    'desetinnePorovnani', 'vysvetleni.v5.desetinne.porovnani'),
  {
    a: formatDesetinne(aSetiny, mista), b: formatDesetinne(bSetiny, mista),
    aSetiny, bSetiny, vysledek: formatDesetinne(vysledek, mista),
  },
  { typ: 'desetinneDva', aSetiny, bSetiny, mista },
  { operace: 'desetinne', a: aSetiny, b: bSetiny, vysledek },
  moznosti, `desetinne-${vysledek}`);
}

function desetinneDve(
  nahoda: Nahoda, miseId: string, varianta: number, operace: 'plus' | 'minus',
): Uloha {
  const dovednost = 'kuchyne-desetinne-scitani-odcitani';
  const mista: 1 | 2 = varianta % 2 === 0 ? 1 : 2;
  const krok = mista === 1 ? 10 : 5;
  let aSetiny = nahoda.cele(5, 60) * krok;
  let bSetiny = nahoda.cele(2, 40) * krok;
  if (operace === 'minus' && bSetiny >= aSetiny) {
    [aSetiny, bSetiny] = [bSetiny + 2 * krok, aSetiny];
  }
  const vysledek = operace === 'plus' ? aSetiny + bSetiny : aSetiny - bSetiny;
  const pribeh = varianta % 4 >= 2;
  const klic = operace === 'plus'
    ? (pribeh ? 'zadani.v5.desetinne.plusPribeh' : 'zadani.v5.desetinne.plus')
    : (pribeh ? 'zadani.v5.desetinne.minusPribeh' : 'zadani.v5.desetinne.minus');
  return desetinneUloha(nahoda, Z(miseId, dovednost,
    klic, 'desetinnePocitani',
    operace === 'plus' ? 'vysvetleni.v5.desetinne.plus' : 'vysvetleni.v5.desetinne.minus'),
  {
    a: formatDesetinne(aSetiny, mista), b: formatDesetinne(bSetiny, mista),
    aSetiny, bSetiny, vysledek: formatAuto(vysledek),
  },
  { typ: 'desetinneDva', aSetiny, bSetiny, mista },
  { operace: 'desetinne', a: aSetiny, b: bSetiny, vysledek }, 2,
  [Math.abs(aSetiny - bSetiny), aSetiny + bSetiny]);
}

export function desetinneScitani(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  if (varianta % 5 === 4) {
    // Doplneni do celeho cisla: a + ? = cele.
    const aSetiny = nahoda.cele(1, 9) * 10 + nahoda.vyber([0, 5]);
    const celeSetiny = (Math.floor(aSetiny / 100) + 1) * 100;
    const vysledek = celeSetiny - aSetiny;
    return desetinneUloha(nahoda, Z(miseId, 'kuchyne-desetinne-scitani-odcitani',
      'zadani.v5.desetinne.doplneni', 'desetinnePocitani',
      'vysvetleni.v5.desetinne.doplneni'),
    {
      a: formatAuto(aSetiny), b: formatAuto(celeSetiny),
      aSetiny, bSetiny: celeSetiny, vysledek: formatAuto(vysledek),
    },
    { typ: 'desetinne', setiny: aSetiny, mista: 2 },
    { operace: 'desetinne', a: aSetiny, b: celeSetiny, vysledek }, 2,
    [aSetiny]);
  }
  return desetinneDve(nahoda, miseId, varianta, 'plus');
}

export function desetinneOdcitani(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  return desetinneDve(nahoda, miseId, varianta, 'minus');
}

// Nasobeni a deleni desetinnych cisel 10 a 100 propedeuticky.
export function desetinneNuly(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const dovednost = 'kuchyne-desetinne-nuly';
  const druh = varianta % 4;
  let aSetiny: number;
  let vysledek: number;
  let klic: string;
  if (druh === 0) {
    aSetiny = nahoda.cele(11, 95) * 10;
    vysledek = aSetiny * 10;
    klic = 'zadani.v5.desetinne.krat10';
  } else if (druh === 1) {
    aSetiny = nahoda.cele(11, 95) * 10;
    vysledek = aSetiny * 100;
    klic = 'zadani.v5.desetinne.krat100';
  } else if (druh === 2) {
    vysledek = nahoda.cele(11, 95) * 10;
    aSetiny = vysledek * 10;
    klic = 'zadani.v5.desetinne.deleno10';
  } else {
    vysledek = nahoda.cele(11, 95) * 10;
    aSetiny = vysledek * 100;
    klic = 'zadani.v5.desetinne.deleno100';
  }
  const mista: 1 | 2 = vysledek % 10 === 0 ? 1 : 2;
  return desetinneUloha(nahoda, Z(miseId, dovednost,
    klic, 'desetinneNuly', 'vysvetleni.v5.desetinne.nuly'),
  {
    a: formatAuto(aSetiny), aSetiny, bSetiny: vysledek,
    vysledek: formatAuto(vysledek),
  },
  { typ: 'zadny' },
  { operace: 'desetinne', a: aSetiny, b: druh, vysledek }, mista,
  [aSetiny]);
}

// Scitani a odcitani zlomku se stejnym jmenovatelem.
export function zlomekOperace(
  nahoda: Nahoda, miseId: string, varianta: number, operace: 'plus' | 'minus',
): Uloha {
  const dovednost = 'kuchyne-zlomky-operace';
  const b = nahoda.vyber([4, 5, 6, 8, 10, 12]);
  let a: number;
  let c: number;
  let vysledek: number;
  if (operace === 'plus') {
    a = nahoda.cele(1, b - 2);
    c = nahoda.cele(1, b - a);
    vysledek = a + c;
  } else {
    a = nahoda.cele(2, b);
    c = nahoda.cele(1, a - 1);
    vysledek = a - c;
  }
  const pribeh = varianta % 2 === 1;
  const klic = operace === 'plus'
    ? (pribeh ? 'zadani.v5.zlomek.plusPribeh' : 'zadani.v5.zlomek.plus')
    : (pribeh ? 'zadani.v5.zlomek.minusPribeh' : 'zadani.v5.zlomek.minus');
  const moznosti = zlomekMoznosti([
    [vysledek, b],
    [vysledek, b + b],
    [Math.abs(a - c) || 1, b],
    [vysledek + 1, b],
    [vysledek, b + 1],
  ]);
  return vyber(nahoda, Z(miseId, dovednost,
    klic, 'zlomekOperace',
    operace === 'plus' ? 'vysvetleni.v5.zlomek.plus' : 'vysvetleni.v5.zlomek.minus'),
  { a, b, c, vysledek },
  { typ: 'zlomkyDva', a, b, c, d: b },
  { operace: 'zlomek', a, b, c, vysledek },
  moznosti, `zlomek-${vysledek}-${b}`);
}

// Cast z celku a celek z casti.
export function zlomekCast5(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const dovednost = 'kuchyne-zlomky-cast';
  const b = nahoda.vyber([2, 3, 4, 5, 6, 8, 10]);
  const a = nahoda.cele(1, b - 1);
  if (varianta % 3 === 2) {
    // Jedna cast (1/b) je dil, kolik je celek?
    const dil = nahoda.cele(3, 40);
    const vysledek = dil * b;
    return cislo(nahoda, Z(miseId, dovednost,
      'zadani.v5.zlomek.celekZcasti', 'zlomekCast', 'vysvetleni.v5.zlomek.celekZcasti'),
    { a: dil, b, c: 1, mezivysledek: dil, vysledek },
    { typ: 'cast', celkem: b, zvyrazneno: 1 },
    { operace: 'zlomek', a: dil, b, vysledek }, 1000, [dil + b, dil * a]);
  }
  const dil = nahoda.cele(2, 30);
  const celek = b * dil;
  const vysledek = a * dil;
  return cislo(nahoda, Z(miseId, dovednost,
    varianta % 3 === 0 ? 'zadani.v5.zlomek.castMnozstvi' : 'zadani.v5.zlomek.castPribeh',
    'zlomekCast', 'vysvetleni.v5.zlomek.castMnozstvi'),
  { a: celek, b, c: a, mezivysledek: dil, vysledek },
  { typ: 'cast', celkem: b, zvyrazneno: a },
  { operace: 'zlomek', a: celek, b, c: a, vysledek }, 1000,
  [dil, celek - vysledek]);
}

// Prevod zlomku na desetinna cisla (desetiny a setiny) a zpet.
export function zlomekDesetinne(
  nahoda: Nahoda, miseId: string, varianta: number,
): Uloha {
  const dovednost = 'kuchyne-zlomky-desetinne';
  if (varianta % 4 === 3) {
    // Porovnani zlomku a desetinny: 1/2, 1/4, 3/4 proti desetinne.
    const [a, b] = nahoda.vyber([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5]] as const);
    const zlomekSetiny = (a * 100) / b;
    let desSetiny = zlomekSetiny + nahoda.vyber([-20, -10, 10, 20]);
    if (desSetiny <= 0) desSetiny = zlomekSetiny + 10;
    const zlomekVetsi = zlomekSetiny > desSetiny;
    const moznosti: Moznost[] = [
      { id: 'zlomek-volba', textKlic: 'moznost.v5.zlomek', parametry: { a, b } },
      {
        id: `desetinne-${desSetiny}`,
        popisek: formatDesetinne(desSetiny, 2),
        parametry: { setiny: desSetiny },
      },
    ];
    return vyber(nahoda, Z(miseId, dovednost,
      'zadani.v5.zlomek.porovnaniDesetinne', 'zlomekDesetinne',
      'vysvetleni.v5.zlomek.porovnaniDesetinne'),
    {
      a, b, c: formatDesetinne(desSetiny, 2),
      aSetiny: zlomekSetiny, bSetiny: desSetiny,
      vysledek: zlomekVetsi ? 1 : 2,
    },
    { typ: 'cast', celkem: b, zvyrazneno: a },
    { operace: 'zlomek', a, b, vysledek: zlomekVetsi ? 1 : 2 },
    moznosti, zlomekVetsi ? 'zlomek-volba' : `desetinne-${desSetiny}`);
  }
  const b = varianta % 2 === 0 ? 10 : 100;
  const a = b === 10 ? nahoda.cele(1, 9) : nahoda.cele(3, 97);
  const setiny = b === 10 ? a * 10 : a;
  const mista: 1 | 2 = b === 10 ? 1 : 2;
  if (varianta % 4 === 2) {
    // Desetinne cislo zpet na zlomek.
    const moznosti = zlomekMoznosti([
      [a, b], [a, b === 10 ? 100 : 10], [a + 1, b], [a > 1 ? a - 1 : a + 2, b],
    ]);
    return vyber(nahoda, Z(miseId, dovednost,
      'zadani.v5.zlomek.zDesetinneho', 'zlomekDesetinne',
      'vysvetleni.v5.zlomek.zDesetinneho'),
    {
      a: formatDesetinne(setiny, mista), aSetiny: setiny, b, c: a,
      vysledek: a,
    },
    { typ: 'desetinne', setiny, mista },
    { operace: 'zlomek', a, b, vysledek: a },
    moznosti, `zlomek-${a}-${b}`);
  }
  return desetinneUloha(nahoda, Z(miseId, dovednost,
    'zadani.v5.zlomek.naDesetinne', 'zlomekDesetinne',
    'vysvetleni.v5.zlomek.naDesetinne'),
  {
    a, b, aSetiny: setiny, vysledek: formatDesetinne(setiny, mista),
  },
  { typ: 'desetinne', setiny, mista },
  { operace: 'zlomek', a, b, vysledek: setiny }, mista);
}
