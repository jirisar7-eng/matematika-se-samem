import { maTextMise, textMise } from '../src/svety/texty.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cs, sk, t } from '../src/lokalizace/index.ts';
import {
  doporucenaMise, miseProSvet, vsechnyDovednosti, type Uloha,
} from '../src/mise/index.ts';
import { podpisUlohy } from '../src/svety/04-samova-vyprava/pomocnici.ts';
import {
  maTextVypravy, textVypravy, textyVypravaCs, textyVypravaSk,
} from '../src/svety/04-samova-vyprava/texty.ts';
import { naRimske, ulohyZPocasi } from '../src/svety/04-samova-vyprava/temata-zlomky-data.ts';
import { parsujPocasi, VZOROVE_POCASI } from '../src/data/pocasi.ts';

// Nezávislé přepočítání úloh světa 4 z kontrolních dat a inventura
// vizuálu (počet dílků/sloupců/buněk a hodnoty přesně podle zadání),
// stejně jako u předchozích světů. Záporné možnosti jsou povolené
// jen u teploty (záporná čísla propedeuticky).

function zRimske(zapis: string): number {
  const hodnoty: Record<string, number> = {
    I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000,
  };
  let soucet = 0;
  for (let i = 0; i < zapis.length; i++) {
    const ted = hodnoty[zapis[i]];
    const dalsi = hodnoty[zapis[i + 1]] ?? 0;
    soucet += ted < dalsi ? -ted : ted;
  }
  return soucet;
}

function overUlohu(uloha: Uloha): void {
  const { operace, a, b, c, vysledek } = uloha.kontrola;
  const p = uloha.parametry as Record<string, number>;
  assert.ok(uloha.moznosti.length >= 2 && uloha.moznosti.length <= 4,
    `${uloha.zadaniKlic}: počet možností ${uloha.moznosti.length}`);
  assert.equal(new Set(uloha.moznosti.map((m) => m.id)).size, uloha.moznosti.length,
    `${uloha.zadaniKlic}: duplicitní možnosti`);
  const spravna = uloha.moznosti.find((m) => m.id === uloha.spravnaId);
  assert.ok(spravna, `${uloha.zadaniKlic}: správná možnost existuje`);
  for (const moznost of uloha.moznosti) {
    if (moznost.hodnota !== undefined) {
      assert.ok(Number.isInteger(moznost.hodnota), uloha.zadaniKlic);
      if (moznost.hodnota < 0) {
        assert.ok(uloha.zadaniKlic.startsWith('zadani.v4.teplota.'),
          `${uloha.zadaniKlic}: záporná možnost jen u teploty`);
      }
    }
  }
  if (spravna.hodnota !== undefined
    && !uloha.zadaniKlic.startsWith('zadani.v4.zlomek.')) {
    assert.equal(spravna.hodnota, vysledek, uloha.zadaniKlic);
  }

  // Přepočet podle operace.
  if (operace === 'plus') assert.equal(vysledek, a + b, uloha.zadaniKlic);
  if (operace === 'minus') assert.equal(vysledek, a - b, uloha.zadaniKlic);
  if (operace === 'pocet') assert.equal(vysledek, a + b, uloha.zadaniKlic);
  if (operace === 'rozklad') assert.equal(p.n, a + b, uloha.zadaniKlic);
  if (operace === 'porovnani') {
    assert.equal(vysledek, uloha.zadaniKlic.endsWith('.mensi')
      ? Math.min(a, b) : Math.max(a, b), uloha.zadaniKlic);
  }
  if (operace === 'krat') assert.equal(vysledek, a * b, uloha.zadaniKlic);
  if (operace === 'deleno') {
    assert.notEqual(b, 0, 'dělení nulou se nikdy negeneruje');
    assert.equal(a, b * vysledek, uloha.zadaniKlic);
  }
  if (operace === 'zbytek') {
    const podil = uloha.zadaniKlic === 'zadani.v4.zbytek.samotny' ? c ?? 0 : vysledek;
    const zbytek = uloha.zadaniKlic === 'zadani.v4.zbytek.samotny' ? vysledek : c ?? 0;
    assert.equal(a, b * podil + zbytek, 'a = b*podíl + zbytek');
    assert.ok(zbytek >= 1 && zbytek < b, 'zbytek menší než dělitel');
    if (spravna.parametry?.podil !== undefined) {
      assert.equal(spravna.parametry.podil, podil);
      assert.equal(spravna.parametry.zbytek, zbytek);
    }
  }
  if (operace === 'zaokrouhleni') {
    if (uloha.zadaniKlic === 'zadani.v4.odhad.soucet') {
      assert.equal(vysledek, a + b);
      assert.equal(a % 1000, 0);
      assert.equal(b % 1000, 0);
    } else if (uloha.zadaniKlic === 'zadani.v4.odhad.soucin') {
      assert.equal(vysledek, a * b);
      assert.equal(a % 100, 0);
    } else if (uloha.zadaniKlic === 'zadani.v4.odhad.podil') {
      assert.ok(Math.abs(a - b * vysledek) <= b * 3, 'odhad podílu je blízko');
      assert.equal(vysledek % 10, 0);
    } else {
      assert.equal(vysledek, Math.round(a / b) * b, uloha.zadaniKlic);
    }
  }
  if (operace === 'zavorky') assert.equal(vysledek, a + b + (c ?? 0), uloha.zadaniKlic);
  // Doplnene mise (17. 12. 2026) maji vlastni semantiku kontrola
  // popsanou u sablon; spravna moznost = vysledek se hlida vyse.
  if (operace === 'logika' && !uloha.zadaniKlic.includes('.doplneni.')) {
    assert.equal(vysledek, (c ?? 0) + b, uloha.zadaniKlic);
  }
  if (operace === 'jednotky') {
    assert.ok(vysledek === a * b || a === vysledek * b,
      `${uloha.zadaniKlic}: převod ${a} <-> ${vysledek} násobkem ${b}`);
  }
  if (operace === 'obvod') {
    assert.equal(vysledek, c !== undefined ? a + b + c : 2 * (a + b), 'obvod');
  }
  if (operace === 'plocha') assert.equal(vysledek, a * b, 'obsah');
  if (operace === 'mince') {
    if (uloha.zadaniKlic.endsWith('.soucet')) assert.equal(vysledek, a);
    else assert.equal(vysledek, b - a, uloha.zadaniKlic);
  }
  if (operace === 'zlomek') {
    if (uloha.zadaniKlic === 'zadani.v4.zlomek.zapis') {
      assert.ok(a >= 1 && a < b, 'čitatel menší než jmenovatel');
      assert.equal(uloha.spravnaId, `zlomek-${a}-${b}`);
    } else if (uloha.zadaniKlic === 'zadani.v4.zlomek.mnozstvi') {
      assert.equal(vysledek, (a / b) * (c ?? 0));
    } else if (uloha.zadaniKlic === 'zadani.v4.zlomek.doplneni'
      || uloha.zadaniKlic === 'zadani.v4.zlomek.doplnCelek') {
      assert.equal(a + vysledek, b, 'doplnění do celku');
    } else if (uloha.zadaniKlic === 'zadani.v4.zlomek.porovnani') {
      const prvniVetsi = p.a * p.d > p.c * p.b;
      assert.equal(vysledek, prvniVetsi ? 1 : 2);
      assert.equal(uloha.spravnaId,
        prvniVetsi ? `zlomek-${p.a}-${p.b}` : `zlomek-${p.c}-${p.d}`);
      assert.ok(p.b === p.d || p.a === p.c,
        'porovnání jen se stejným jmenovatelem nebo čitatelem');
    } else if (uloha.zadaniKlic.startsWith('zadani.v4.zlomek.scitani')) {
      assert.equal(vysledek, a + (c ?? 0), 'sčítání čitatelů');
      assert.equal(uloha.spravnaId, `zlomek-${vysledek}-${b}`);
    }
  }
  if (operace === 'data') {
    const hodnoty = uloha.vizual.typ === 'tabulka' || uloha.vizual.typ === 'graf'
      ? uloha.vizual.hodnoty : [];
    assert.equal(hodnoty.length, 4, 'tabulka/graf má 4 dny');
    assert.deepEqual(hodnoty, [p.a, p.b, p.c, p.d], 'hodnoty = parametry');
    if (uloha.zadaniKlic.endsWith('.cteni')) assert.equal(vysledek, hodnoty[a - 1]);
    if (uloha.zadaniKlic === 'zadani.v4.tabulka.max') {
      assert.equal(vysledek, Math.max(...hodnoty));
    }
    if (uloha.zadaniKlic === 'zadani.v4.tabulka.soucet') {
      assert.equal(vysledek, hodnoty.reduce((s, x) => s + x, 0));
    }
    if (uloha.zadaniKlic === 'zadani.v4.tabulka.rozdil') {
      assert.equal(vysledek, Math.max(...hodnoty) - Math.min(...hodnoty));
    }
    if (uloha.zadaniKlic === 'zadani.v4.graf.maxDen') {
      assert.equal(hodnoty[vysledek - 1], Math.max(...hodnoty));
      assert.equal(hodnoty.filter((h) => h === Math.max(...hodnoty)).length, 1,
        'jednoznačný nejvyšší sloupec');
    }
    if (uloha.zadaniKlic === 'zadani.v4.graf.soucet') assert.equal(vysledek, p.a + p.c);
    if (uloha.zadaniKlic === 'zadani.v4.graf.rozdil') {
      assert.equal(vysledek, Math.abs(p.b - p.d));
    }
  }
  if (operace === 'prumer') {
    assert.equal(a, b * vysledek, 'součet = počet × průměr');
    if (uloha.vizual.typ === 'graf') {
      assert.equal(uloha.vizual.hodnoty.length, b);
      assert.equal(uloha.vizual.hodnoty.reduce((s, x) => s + x, 0), a);
    }
  }
  if (operace === 'rimske') {
    assert.equal(vysledek, a);
    if (uloha.vizual.typ === 'rimske') {
      assert.equal(zRimske(uloha.vizual.zapis), a, 'zápis na kameni');
      assert.equal(uloha.vizual.zapis, naRimske(a));
    }
    if (spravna.popisek) assert.equal(zRimske(spravna.popisek), a, 'odpověď římsky');
  }
  if (operace === 'zaporne') {
    if (uloha.zadaniKlic === 'zadani.v4.teplota.cteni') assert.equal(vysledek, a);
    if (uloha.zadaniKlic === 'zadani.v4.teplota.nizsi') {
      assert.equal(vysledek, Math.min(a, b));
    }
    if (uloha.zadaniKlic === 'zadani.v4.teplota.otepleni'
      || uloha.zadaniKlic === 'zadani.v4.teplota.pocasi') {
      assert.equal(vysledek, a - b);
      assert.ok(b < 0 || uloha.zadaniKlic.endsWith('.pocasi'), 'rozdíl přes nulu');
    }
  }
  if (operace === 'geometrie') {
    if (uloha.zadaniKlic === 'zadani.v4.uhel.druh') {
      const druh = a === 90 ? 'pravy' : a < 90 ? 'ostry' : 'tupy';
      assert.equal(uloha.spravnaId, `uhel-${druh}`);
    }
    if (uloha.zadaniKlic === 'zadani.v4.uhel.vetsi') {
      assert.equal(vysledek, Math.max(a, b));
      assert.equal(uloha.spravnaId, a > b ? 'uhel-prvni' : 'uhel-druhy');
    }
    if (uloha.zadaniKlic === 'zadani.v4.uhel.prave') assert.equal(vysledek, a * 90);
    if (uloha.zadaniKlic === 'zadani.v4.primky.druh') {
      assert.ok(['primky-rovnobezky', 'primky-kolmice', 'primky-ruzne']
        .includes(uloha.spravnaId));
    }
    if (uloha.zadaniKlic.startsWith('zadani.v4.soumernost.')) {
      assert.ok(vysledek === a || vysledek === a * 2);
    }
    if (uloha.zadaniKlic === 'zadani.v4.trojuhelnik.pujde') {
      const strany = [p.a, p.b, p.c].sort((x, y) => x - y);
      const pujde = strany[0] + strany[1] > strany[2];
      assert.equal(vysledek, pujde ? 1 : 0, 'trojúhelníková nerovnost');
      assert.equal(uloha.spravnaId, pujde ? 'trojuhelnik-ano' : 'trojuhelnik-ne');
    }
    if (uloha.zadaniKlic === 'zadani.v4.trojuhelnik.nejdelsi') {
      assert.equal(vysledek, a + b - 1);
    }
  }
  assert.ok(vysledek >= -20 && vysledek <= 1000000,
    `${uloha.zadaniKlic}: výsledek ${vysledek} v oboru do 1 000 000`);

  // Inventura vizuálu: vykreslené kusy přesně odpovídají zadání.
  const v = uloha.vizual;
  if (v.typ === 'velkeCislo') {
    assert.equal(v.hodnota, p.n ?? p.a, 'číslice po řádech = číslo');
  }
  if (v.typ === 'pisemne') {
    assert.equal(v.a, a);
    assert.equal(v.b, b);
    assert.equal(v.operace, operace === 'plus' ? 'plus' : 'minus');
  }
  if (v.typ === 'pisemneNasobeni' || v.typ === 'pisemneDeleni') {
    assert.deepEqual([v.a, v.b], [p.a, p.b], 'písemné počítání = zadání');
  }
  if (v.typ === 'zlomkyDva') {
    assert.deepEqual([v.a, v.b, v.c, v.d], [p.a, p.b, p.c, p.d ?? p.b],
      'zlomkové pruhy = zadání');
    assert.ok(v.a <= v.b && v.c <= v.d, 'čitatel nepřesahuje jmenovatel');
  }
  if (v.typ === 'cast') {
    assert.ok(v.zvyrazneno >= 0 && v.zvyrazneno <= v.celkem);
    if (uloha.zadaniKlic === 'zadani.v4.zlomek.zapis'
      || uloha.zadaniKlic === 'zadani.v4.zlomek.doplneni'
      || uloha.zadaniKlic === 'zadani.v4.zlomek.doplnCelek') {
      assert.deepEqual([v.celkem, v.zvyrazneno], [p.b, p.a]);
    }
    if (uloha.zadaniKlic === 'zadani.v4.zlomek.mnozstvi') {
      assert.deepEqual([v.celkem, v.zvyrazneno], [p.b, p.c]);
    }
  }
  if (v.typ === 'teplomer') {
    assert.ok(v.teplota >= v.min && v.teplota <= v.max);
    assert.ok(v.teplota === p.a || v.teplota === p.b, 'teploměr = zadání');
    assert.ok(v.min < 0 && v.max > 0, 'teploměr přes nulu');
  }
  if (v.typ === 'uhly') {
    assert.ok(v.uhly.every((u) => u > 0 && u < 180));
    if (uloha.zadaniKlic === 'zadani.v4.uhel.vetsi') {
      assert.deepEqual(v.uhly, [p.a, p.b]);
    }
  }
  if (v.typ === 'primky') {
    assert.equal(uloha.spravnaId, `primky-${v.druh}`);
  }
  if (v.typ === 'soumernost') {
    assert.equal(v.bunky.length, p.a, 'počet buněk vlevo = zadání');
    assert.equal(new Set(v.bunky.map(([x, y]) => `${x},${y}`)).size, v.bunky.length);
    for (const [x, y] of v.bunky) {
      assert.ok(x >= 0 && x < v.sirka / 2, 'buňky jen vlevo od osy');
      assert.ok(y >= 0 && y < v.vyska, 'buňky v síti');
    }
  }
  if (v.typ === 'trojuhelnikStrany') {
    assert.deepEqual([...v.strany], [p.a, p.b, p.c ?? p.vysledek]);
  }
  if (v.typ === 'mince') {
    const soucet = v.hodnoty.reduce((s, x) => s + x, 0);
    assert.equal(soucet, vysledek, 'mince = součet');
    for (const h of v.hodnoty) {
      assert.ok([1, 2, 5, 10, 20, 50, 100, 200].includes(h), `mince ${h}`);
    }
  }
  if (v.typ === 'obvod') assert.deepEqual([v.sirka, v.vyska], [p.a, p.b]);
  if (v.typ === 'plocha') {
    if (p.a !== undefined) assert.deepEqual([v.sirka, v.vyska], [p.a, p.b], 'síť obsahu = strany');
    if (operace === 'plocha') assert.equal(v.sirka * v.vyska, vysledek);
  }
  if (v.typ === 'osa') {
    for (const h of v.oznacene) assert.ok(h >= v.min && h <= v.max);
  }

  // Texty CZ i SK existují a parametry se dosadí beze zbytku.
  for (const klic of [uloha.zadaniKlic, ...uloha.napovedyKlice, uloha.vysvetleniKlic]) {
    assert.ok((maTextVypravy(klic) || maTextMise(klic)), `klíč ${klic} v CZ i SK`);
    for (const j of ['cs', 'sk'] as const) {
      const text = textMise(j, klic, uloha.parametry);
      assert.ok(!text.includes('{'), `${j} ${klic}: ${text}`);
      assert.notEqual(text, klic);
    }
  }
  for (const moznost of uloha.moznosti) {
    if (moznost.textKlic) {
      assert.ok((maTextVypravy(moznost.textKlic) || maTextMise(moznost.textKlic)), moznost.textKlic);
      for (const j of ['cs', 'sk'] as const) {
        const text = textMise(j, moznost.textKlic, moznost.parametry);
        assert.ok(!text.includes('{'), `${j} ${moznost.textKlic}: ${text}`);
      }
    }
  }
  assert.equal(uloha.napovedyKlice.length, 3);
}

test('registr výpravy: 37 misí a 32 dovedností v pořadí učiva', () => {
  const mise = miseProSvet('samova-vyprava');
  assert.equal(mise.length, 37);
  assert.deepEqual(mise.map((m) => m.poradi),
    Array.from({ length: 37 }, (_, i) => 301 + i));
  assert.deepEqual(mise.map((m) => m.id), [
    'navrat-do-dilny', 'cisla-do-deseti-tisic', 'pocitani-do-deseti-tisic',
    'nasobeni-a-deleni-nulami', 'pisemne-nasobeni', 'prvni-tabor',
    'pisemne-nasobeni-dvojciferne', 'pisemne-deleni',
    'deleni-se-zbytkem-na-vyprave', 'odhad-a-zaokrouhlovani',
    'cisla-do-milionu', 'porovnavani-velkych-cisel', 'pocitani-do-milionu',
    'penize-na-vyprave', 'druhy-tabor', 'zlomky-na-ceste',
    'porovnavani-zlomku', 'scitani-zlomku', 'procenta-na-vyprave',
    'jednotky-na-vyprave',
    'obvod-zahrady', 'obsah-zahonu', 'tabulky-na-vyprave', 'grafy-pocasi',
    'logicke-vyzvy', 'rimske-cislice', 'nahoda-a-sance', 'geometrie-cest',
    'soumernost-a-trojuhelnik', 'konstrukce-ve-siti',
    'zaporna-cisla-a-teplota', 'prostorova-geometrie', 'rovnice-a-prumer',
    'kombinovane-operace', 'slovni-ulohy-vypravy',
    'velka-vyprava', 'plus-minus-4',
  ]);
  const dovednosti = vsechnyDovednosti().filter((d) => d.rocnik === 4);
  assert.equal(dovednosti.length, 32);
  const dovednostIds = new Set(dovednosti.map((d) => d.id));
  for (const m of mise) {
    assert.ok(m.pocetKroku >= 4 && m.pocetKroku <= 7);
    assert.ok(m.pocetVariaci >= 30, `${m.id} má desítky variací`);
    for (const id of m.dovednostIds) assert.ok(dovednostIds.has(id), id);
    for (const klic of [m.nazevKlic, m.pribehKlic, m.cilKlic]) {
      assert.ok((maTextVypravy(klic) || maTextMise(klic)), klic);
    }
  }
  for (const d of dovednosti) {
    assert.ok(d.nazevKlic in cs && d.nazevKlic in sk, d.nazevKlic);
    assert.equal(d.rocnik, 4);
  }
  assert.match(t('sk', 'dovednostVypravaCislaMilion'), /2\. cyklus/);
  assert.match(t('sk', 'dovednostVypravaPenize'), /eurá a centy/);
  assert.match(t('sk', 'dovednostVypravaSlovni'), /Slovné úlohy/);
});

test('všechny variace CZ i SK (120 seedů × 37 misí) mají ověřenou odpověď a počet', () => {
  for (const mise of miseProSvet('samova-vyprava')) {
    for (const jazyk of ['cs', 'sk'] as const) {
      for (let seed = 0; seed < 120; seed++) {
        const ulohy = mise.generuj(seed, jazyk);
        assert.equal(ulohy.length, mise.pocetKroku);
        assert.equal(new Set(ulohy.map(podpisUlohy)).size, ulohy.length,
          `${mise.id} ${jazyk} seed ${seed}: bez duplicit v misi`);
        for (const uloha of ulohy) overUlohu(uloha);
      }
      for (let seed = 0; seed < 40; seed++) {
        overUlohu(mise.generujUkazku(seed, jazyk));
      }
    }
  }
});

test('generátory jsou deterministické a dávají desítky různých variací', () => {
  for (const mise of miseProSvet('samova-vyprava')) {
    assert.deepEqual(mise.generuj('stejny-seed', 'sk'), mise.generuj('stejny-seed', 'sk'));
    const podpisy = new Set<string>();
    for (let seed = 0; seed < 300; seed++) {
      for (const uloha of mise.generuj(seed)) podpisy.add(podpisUlohy(uloha));
    }
    assert.ok(podpisy.size >= 60, `${mise.id}: ${podpisy.size} variací`);
  }
});

test('velká čísla ve dvou krocích, písemné násobení a dělení, zlomky', () => {
  const mise = miseProSvet('samova-vyprava');
  const maxParametru = (id: string) => {
    let max = 0;
    const m = mise.find((x) => x.id === id)!;
    for (let seed = 0; seed < 200; seed++) {
      for (const u of m.generuj(seed)) {
        max = Math.max(max, Number(u.parametry.n ?? 0), Number(u.parametry.a ?? 0));
      }
    }
    return max;
  };
  assert.ok(maxParametru('cisla-do-deseti-tisic') <= 10000, '1. díl do 10 000');
  assert.ok(maxParametru('cisla-do-milionu') > 100000, '2. díl nad 100 000');
  assert.ok(maxParametru('cisla-do-milionu') <= 1000000, 'do 1 000 000');

  for (const id of ['pisemne-nasobeni', 'pisemne-nasobeni-dvojciferne']) {
    const m = mise.find((x) => x.id === id)!;
    assert.ok(m.generuj(3).some((u) => u.vizual.typ === 'pisemneNasobeni'), id);
  }
  const deleni = mise.find((m) => m.id === 'pisemne-deleni')!;
  assert.ok(deleni.generuj(3).some((u) => u.vizual.typ === 'pisemneDeleni'));
  const zbytek = mise.find((m) => m.id === 'deleni-se-zbytkem-na-vyprave')!;
  for (let seed = 0; seed < 100; seed++) {
    for (const u of zbytek.generuj(seed)) {
      if (u.kontrola.operace === 'zbytek') {
        assert.ok(Number(u.parametry.zbytek) >= 1
          && Number(u.parametry.zbytek) < u.kontrola.b);
      }
    }
  }
  // Zlomky: porovnání i sčítání se stejným jmenovatelem propedeuticky.
  const porovnani = mise.find((m) => m.id === 'porovnavani-zlomku')!;
  let stejnyJmenovatel = 0;
  let stejnyCitatel = 0;
  for (let seed = 0; seed < 200; seed++) {
    for (const u of porovnani.generuj(seed)) {
      if (u.zadaniKlic === 'zadani.v4.zlomek.porovnani') {
        if (u.parametry.b === u.parametry.d) stejnyJmenovatel += 1;
        if (u.parametry.a === u.parametry.c) stejnyCitatel += 1;
      }
    }
  }
  assert.ok(stejnyJmenovatel > 50 && stejnyCitatel > 50,
    `porovnání zlomků: ${stejnyJmenovatel}/${stejnyCitatel}`);
});

test('počasí z Open-Meteo modulu: vzorová data i tvar živých dat', () => {
  const zVzorovych = ulohyZPocasi(VZOROVE_POCASI);
  assert.equal(zVzorovych.length, VZOROVE_POCASI.dny.length);
  for (const den of zVzorovych) assert.equal(den.rozdil, den.max - den.min);
  assert.ok(zVzorovych.some((d) => d.min < 0), 'záporné teploty ve vzorových datech');

  const zive = parsujPocasi({
    current: { temperature_2m: -3 },
    daily: {
      time: ['2026-01-05', '2026-01-06'],
      temperature_2m_max: [2, 5],
      temperature_2m_min: [-6, -1],
    },
  });
  assert.ok(zive);
  assert.deepEqual(ulohyZPocasi(zive), [
    { min: -6, max: 2, rozdil: 8 },
    { min: -1, max: 5, rozdil: 6 },
  ]);

  // Mise o teplotě používá dny z modulu počasí.
  const mise = miseProSvet('samova-vyprava')
    .find((m) => m.id === 'zaporna-cisla-a-teplota')!;
  let pocasiUloh = 0;
  for (let seed = 0; seed < 100; seed++) {
    for (const u of mise.generuj(seed)) {
      if (u.zadaniKlic === 'zadani.v4.teplota.pocasi') {
        pocasiUloh += 1;
        assert.ok(VZOROVE_POCASI.dny.some(
          (d) => d.min === u.parametry.a && d.max === u.parametry.b));
      }
    }
  }
  assert.ok(pocasiUloh > 50, `úloh z počasí: ${pocasiUloh}`);
});

test('lokalizace výpravy: shoda klíčů CZ/SK, měna a terminologie', () => {
  assert.deepEqual(Object.keys(textyVypravaSk).sort(),
    Object.keys(textyVypravaCs).sort());
  const skTexty = Object.values(textyVypravaSk).join(' ');
  assert.match(skTexty, /sčítanie/i);
  assert.match(skTexty, /odčítanie/i);
  assert.match(skTexty, /slovné úlohy/);
  assert.match(skTexty, /štvorcovej sieti/);
  assert.match(skTexty, /Prirodzené čísla/);
  assert.match(skTexty, /čitateľ/);
  assert.match(skTexty, /menovateľ/);
  assert.match(skTexty, /rovnobežky/);
  assert.match(skTexty, /osová súmernosť|Osová súmernosť|súmerný/);
  assert.match(skTexty, /centov/);
  assert.match(skTexty, /eur/);
  const csTexty = Object.values(textyVypravaCs).join(' ');
  assert.match(csTexty, /Kč/);
  assert.doesNotMatch(csTexty, /centov/);
  // Placeholdery se mezi CZ a SK shodují klíč po klíči.
  for (const klic of Object.keys(textyVypravaCs) as Array<keyof typeof textyVypravaCs>) {
    const placeholdery = (s: string) => [...s.matchAll(/\{(\w+)[|#}]/g)]
      .map((m) => m[1]).filter((v, i, a) => a.indexOf(v) === i).sort();
    assert.deepEqual(placeholdery(textyVypravaSk[klic]),
      placeholdery(textyVypravaCs[klic]), klic);
  }
});

test('adaptace: doporučená mise výpravy začíná opakováním', () => {
  assert.equal(doporucenaMise('samova-vyprava', {})?.id, 'navrat-do-dilny');
});
