import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Nahoda } from '../src/mise/nahoda.ts';
import { popisVizualu } from '../src/rodice/pracovniList.ts';
import {
  minceChybi, minceSoucet, minceZaplat,
} from '../src/svety/02-mestecko-a-obchod/temata-pocitani.ts';
import { sitUloha } from '../src/svety/02-mestecko-a-obchod/temata-geometrie.ts';
import { textMestecka } from '../src/svety/02-mestecko-a-obchod/texty.ts';
import {
  jednotkyUloha, trojuhelnikUloha,
} from '../src/svety/04-samova-vyprava/temata-mereni-geometrie.ts';
import {
  penizeUloha, teplotaUloha,
} from '../src/svety/04-samova-vyprava/temata-zlomky-data.ts';
import { maTextVypravy, textVypravy } from '../src/svety/04-samova-vyprava/texty.ts';

// Regrese z auditu vysledku 17. 12. 2026 (vizualy + generatory
// 2. a 4. tridy): prevody jednotek 'zpet', prozrazene popisky
// (teplomer, trojuhelnik, kruh), cesta ctvercovou siti, mince
// 100/200, policka pisemneho pocitani a osa mimo rozsah.

const SEEDY = Array.from({ length: 60 }, (_, i) => i + 1);

function zdroj(cesta: string): string {
  return readFileSync(new URL(`../${cesta}`, import.meta.url), 'utf8');
}

function funkce(zdrojText: string, nazev: string): string {
  const zacatek = zdrojText.indexOf(`function ${nazev}(`);
  assert.ok(zacatek >= 0, `funkce ${nazev} existuje`);
  const konec = zdrojText.indexOf('\nfunction ', zacatek + 1);
  return zdrojText.slice(zacatek, konec < 0 ? undefined : konec);
}

// --- 1. Prevody jednotek 'zpet' netvrdi opacny prevod ---

// klic, nasobek, mala jednotka (tvar pro 5+), velka jednotka, CZ i SK.
const PREVODY = [
  ['kmM', 1000, 'metrů', 'kilometrů', 'metrov', 'kilometrov'],
  ['mCm', 100, 'centimetrů', 'metrů', 'centimetrov', 'metrov'],
  ['cmMm', 10, 'milimetrů', 'centimetrů', 'milimetrov', 'centimetrov'],
  ['tKg', 1000, 'kilogramů', 'tun', 'kilogramov', 'ton'],
  ['kgG', 1000, 'gramů', 'kilogramů', 'gramov', 'kilogramov'],
  ['hlL', 100, 'litrů', 'hektolitrů', 'litrov', 'hektolitrov'],
  ['lMl', 1000, 'mililitrů', 'litrů', 'mililitrov', 'litrov'],
  ['hodMin', 60, 'minut', 'hodin', 'minút', 'hodín'],
] as const;

test('vysvetleni jednotek Zpet: vsech 8 variant CZ+SK spravnym smerem', () => {
  for (const [klic, nasobek, csMala, csVelka, skMala, skVelka] of PREVODY) {
    // I negenerovane varianty (kmM, cmMm, kgG, lMl) maji sablonu.
    assert.ok(maTextVypravy(`zadani.v4.jednotky.${klic}Zpet`), klic);
    assert.ok(maTextVypravy(`vysvetleni.v4.jednotky.${klic}Zpet`), klic);
    const vysledek = 7;
    const a = vysledek * nasobek;
    const cs = textVypravy('cs', `vysvetleni.v4.jednotky.${klic}Zpet`, { a, vysledek });
    const sk = textVypravy('sk', `vysvetleni.v4.jednotky.${klic}Zpet`, { a, vysledek });
    assert.ok(cs.includes(`${a} ${csMala}`), `${klic} CZ: ${cs}`);
    assert.ok(cs.includes(`${vysledek} ${csVelka}`), `${klic} CZ: ${cs}`);
    assert.ok(!cs.includes(`${a} ${csVelka}`), `${klic} CZ opacne: ${cs}`);
    assert.ok(sk.includes(`${a} ${skMala}`), `${klic} SK: ${sk}`);
    assert.ok(sk.includes(`${vysledek} ${skVelka}`), `${klic} SK: ${sk}`);
    assert.ok(!sk.includes(`${a} ${skVelka}`), `${klic} SK opacne: ${sk}`);
  }
  // Konkretni priklad z auditu.
  const priklad = textVypravy('cs', 'vysvetleni.v4.jednotky.hlLZpet',
    { a: 32300, vysledek: 323 });
  assert.ok(priklad.includes('32300 litrů je 323 hektolitrů'), priklad);
});

test('generovane jednotky: zpet ma Zpet vysvetleni, dopredu ne', () => {
  for (const seed of SEEDY) {
    for (const varianta of [1, 3, 5, 7]) {
      const uloha = jednotkyUloha(new Nahoda(seed), 'test', varianta);
      const { a, b, vysledek } = uloha.kontrola;
      assert.equal(a, vysledek * b, uloha.zadaniKlic);
      assert.ok(uloha.zadaniKlic.endsWith('Zpet'), uloha.zadaniKlic);
      assert.ok(uloha.vysvetleniKlic.endsWith('Zpet'), uloha.vysvetleniKlic);
      for (const jazyk of ['cs', 'sk'] as const) {
        const text = textVypravy(jazyk, uloha.vysvetleniKlic, uloha.parametry);
        assert.ok(text.indexOf(`${a} `) >= 0
          && text.indexOf(`${a} `) < text.lastIndexOf(` ${vysledek} `),
        `${jazyk}: ${text}`);
        assert.ok(!text.includes('{'), text);
      }
    }
    for (const varianta of [0, 2, 4, 6]) {
      const uloha = jednotkyUloha(new Nahoda(seed), 'test', varianta);
      assert.ok(!uloha.vysvetleniKlic.endsWith('Zpet'), uloha.vysvetleniKlic);
      assert.equal(uloha.kontrola.vysledek,
        uloha.kontrola.a * uloha.kontrola.b, uloha.zadaniKlic);
    }
  }
});

// --- 2. Teplomer u cteni teploty neprozrazuje odpoved ---

test('cteni teploty ma skrytPopisek, ostatni varianty ne', () => {
  for (const seed of SEEDY) {
    const cteni = teplotaUloha(new Nahoda(seed), 'test', 0);
    assert.equal(cteni.zadaniKlic, 'zadani.v4.teplota.cteni');
    if (cteni.vizual.typ !== 'teplomer') assert.fail('vizual teplomer');
    assert.equal(cteni.vizual.skrytPopisek, true);
    assert.equal(cteni.vizual.teplota, cteni.kontrola.vysledek);
    for (const jazyk of ['cs', 'sk'] as const) {
      const popis: string = popisVizualu(jazyk, cteni.vizual) ?? '';
      assert.ok(popis.includes('? °C'), popis);
      assert.ok(!popis.includes(`${cteni.vizual.teplota} °C`), popis);
    }
    for (const varianta of [2, 3]) {
      const uloha = teplotaUloha(new Nahoda(seed), 'test', varianta);
      if (uloha.vizual.typ !== 'teplomer') assert.fail('vizual teplomer');
      assert.notEqual(uloha.vizual.skrytPopisek, true);
      assert.ok(uloha.vizual.teplota >= uloha.vizual.min
        && uloha.vizual.teplota <= uloha.vizual.max);
    }
  }
  const komponenta = funkce(zdroj('src/komponenty/VizualVypravy.tsx'), 'Teplomer');
  assert.match(komponenta, /skrytPopisek \? '\? °C'/);
});

// --- 3. Trojuhelnik nejdelsi: hledana strana bez popisku ---

test('trojuhelnik.nejdelsi skryva popisek treti strany', () => {
  for (const seed of SEEDY) {
    const uloha = trojuhelnikUloha(new Nahoda(seed), 'test', 2);
    assert.equal(uloha.zadaniKlic, 'zadani.v4.trojuhelnik.nejdelsi');
    if (uloha.vizual.typ !== 'trojuhelnikStrany') assert.fail('vizual trojuhelnik');
    assert.equal(uloha.vizual.skrytaStrana, 2);
    assert.equal(uloha.vizual.strany[2], uloha.kontrola.vysledek);
    for (const jazyk of ['cs', 'sk'] as const) {
      const popis: string = popisVizualu(jazyk, uloha.vizual) ?? '';
      assert.ok(popis.includes('?'), popis);
      assert.ok(!new RegExp(`(?<!\\d)${uloha.kontrola.vysledek}(?!\\d)`).test(popis), popis);
    }
    for (const varianta of [0, 1]) {
      const jina = trojuhelnikUloha(new Nahoda(seed), 'test', varianta);
      if (jina.vizual.typ !== 'trojuhelnikStrany') assert.fail('vizual trojuhelnik');
      assert.equal(jina.vizual.skrytaStrana, undefined);
    }
  }
  const komponenta = funkce(zdroj('src/komponenty/VizualVypravy.tsx'), 'TrojuhelnikStrany');
  assert.match(komponenta, /skrytaStrana \? '\? cm'/);
});

// --- 4. Kruh umi skryt popisek polomeru ---

test('kruh: skrytPopisek kresli ? cm, bez priznaku hodnotu', () => {
  const komponenta = funkce(zdroj('src/komponenty/VizualKuchyne.tsx'), 'Kruh');
  assert.match(komponenta, /skrytPopisek \? '\? cm'/);
  for (const jazyk of ['cs', 'sk'] as const) {
    const skryty = popisVizualu(jazyk,
      { typ: 'kruh', polomer: 7, druh: 'kruh', skrytPopisek: true }) ?? '';
    assert.ok(skryty.includes('? cm'), skryty);
    assert.ok(!skryty.includes('7 cm'), skryty);
    const viditelny = popisVizualu(jazyk,
      { typ: 'kruh', polomer: 7, druh: 'kruznice' }) ?? '';
    assert.ok(viditelny.includes('7 cm'), viditelny);
  }
});

// --- 5. Ctvercova sit: cesta jako cara se sipkami ---

test('sit: cesta bez opakovani, prvni krok podle dat, sipky v komponente', () => {
  const smery: Record<string, string> = {
    R: 'smer-vpravo', L: 'smer-vlevo', D: 'smer-dolu', U: 'smer-nahoru',
  };
  for (const seed of SEEDY) {
    for (const druh of ['kroky', 'smer', 'vpravo'] as const) {
      const uloha = sitUloha(new Nahoda(seed), druh);
      if (uloha.vizual.typ !== 'sit') assert.fail('vizual sit');
      const { sirka, vyska, start, kroky } = uloha.vizual;
      let [x, y] = start;
      const navstivena = new Set([`${x},${y}`]);
      for (const krok of kroky) {
        if (krok === 'R') x += 1;
        if (krok === 'L') x -= 1;
        if (krok === 'D') y += 1;
        if (krok === 'U') y -= 1;
        assert.ok(x >= 0 && x < sirka && y >= 0 && y < vyska, kroky);
        assert.ok(!navstivena.has(`${x},${y}`), `opakovani policka: ${kroky}`);
        navstivena.add(`${x},${y}`);
      }
      if (druh === 'smer') assert.equal(uloha.spravnaId, smery[kroky[0]]);
    }
  }
  assert.match(textMestecka('cs', 'zadani.sit.smer'), /šipek/);
  assert.match(textMestecka('sk', 'zadani.sit.smer'), /šípok/);
  const komponenta = funkce(zdroj('src/komponenty/VizualMestecka.tsx'), 'Sit');
  for (const sipka of ['→', '←', '↓', '↑']) {
    assert.ok(komponenta.includes(`'${sipka}'`), `sipka ${sipka}`);
  }
  assert.match(komponenta, /cara-\$\{i\}/, 'spojnice kroku');
  assert.ok(!komponenta.includes("'•'"), 'cesta uz nejsou jen tecky');
});

// --- 6. Mince jen skutecne nominaly ---

test('mince 2. a 4. tridy: zadnych 100/200 jako mince (CZ+SK)', () => {
  const skutecne = [1, 2, 5, 10, 20, 50];
  for (let seed = 1; seed <= 200; seed++) {
    for (const uloha of [
      minceSoucet(new Nahoda(seed)),
      minceZaplat(new Nahoda(seed)),
      minceChybi(new Nahoda(seed)),
    ]) {
      if (uloha.vizual.typ !== 'mince') assert.fail('vizual mince');
      for (const hodnota of uloha.vizual.hodnoty) {
        assert.ok(skutecne.includes(hodnota), `${uloha.zadaniKlic}: ${hodnota}`);
      }
    }
    const zaplat = minceZaplat(new Nahoda(seed));
    assert.ok([20, 50].includes(zaplat.kontrola.b), `platba minci ${zaplat.kontrola.b}`);
    for (const jazyk of ['cs', 'sk'] as const) {
      const uloha = penizeUloha(new Nahoda(seed), 'test', jazyk, 1);
      if (uloha.vizual.typ !== 'mince') assert.fail('vizual mince');
      for (const hodnota of uloha.vizual.hodnoty) {
        assert.ok(skutecne.includes(hodnota), `${jazyk}: mince ${hodnota}`);
      }
      assert.equal(
        uloha.vizual.hodnoty.reduce((s, h) => s + h, 0),
        uloha.kontrola.vysledek,
      );
    }
  }
});

// --- 7. Pisemne pocitani: policka podle delky vysledku ---

test('pisemne: pocet ? policek z vysledku vcetne prenosu', () => {
  const komponenta = funkce(zdroj('src/komponenty/VizualDilny.tsx'), 'Pisemne');
  assert.match(komponenta, /operace === 'plus' \? props\.a \+ props\.b : props\.a - props\.b/);
  assert.match(komponenta, /delkaVysledku = String\(Math\.abs\(vysledek\)\)\.length/);
  assert.match(komponenta, /length: delkaVysledku/);
  assert.ok(!komponenta.includes('length: sirka }'),
    'policka uz nejsou podle delsiho scitance');
  // Prenos: 95 + 7 = 102 ma 3 policka, ackoli scitanci maji 2 a 1.
  assert.equal(String(95 + 7).length, 3);
  assert.equal(String(100 - 1).length, 2);
});

// --- 8. Osa zapornych cisel pokryva oznacene hodnoty ---

test('osa u nizsi teploty pokryva oznacene hodnoty vcetne 13', () => {
  let videna13 = false;
  for (let seed = 1; seed <= 2000; seed++) {
    const uloha = teplotaUloha(new Nahoda(seed), 'test', 1);
    if (uloha.vizual.typ !== 'osa') assert.fail('vizual osa');
    for (const oznacena of uloha.vizual.oznacene) {
      assert.ok(oznacena >= uloha.vizual.min && oznacena <= uloha.vizual.max,
        `seed ${seed}: ${oznacena} mimo ${uloha.vizual.min}..${uloha.vizual.max}`);
      if (oznacena === 13) videna13 = true;
    }
  }
  assert.ok(videna13, 'pripad oznacene 13 se v seedech vyskytuje a osa ho pokryva');
});
