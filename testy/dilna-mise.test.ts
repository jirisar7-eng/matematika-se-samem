import { maTextMise, textMise } from '../src/svety/texty.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cs, sk, t } from '../src/lokalizace/index.ts';
import {
  doporucenaMise, miseProSvet, vsechnyDovednosti, type Uloha,
} from '../src/mise/index.ts';
import { podpisUlohy } from '../src/svety/03-samova-dilna/pomocnici.ts';
import {
  maTextDilny, textDilny, textyDilnaCs, textyDilnaSk,
} from '../src/svety/03-samova-dilna/texty.ts';

// Nezávislé přepočítání úloh světa 3 z kontrolních dat a inventura
// vizuálu (počet kusů přesně podle zadání), stejně jako u lesa
// a městečka. SK generování rozšiřuje obor do 10 000 (1. cyklus).
function overUlohu(uloha: Uloha, jazyk: 'cs' | 'sk'): void {
  const { operace, a, b, c, vysledek } = uloha.kontrola;
  assert.ok(uloha.moznosti.length >= 2 && uloha.moznosti.length <= 4,
    `${uloha.zadaniKlic}: počet možností ${uloha.moznosti.length}`);
  assert.equal(new Set(uloha.moznosti.map((m) => m.id)).size, uloha.moznosti.length,
    `${uloha.zadaniKlic}: duplicitní možnosti`);
  for (const moznost of uloha.moznosti) {
    if (moznost.hodnota !== undefined) {
      assert.ok(Number.isInteger(moznost.hodnota),
        `${uloha.zadaniKlic}: možnost ${moznost.hodnota} není celé číslo`);
    }
  }
  const spravna = uloha.moznosti.find((m) => m.id === uloha.spravnaId);
  assert.ok(spravna, `${uloha.zadaniKlic}: správná možnost existuje`);
  if (spravna.hodnota !== undefined) assert.equal(spravna.hodnota, vysledek);
  if (spravna.parametry?.podil !== undefined) {
    assert.equal(spravna.parametry.podil, vysledek, 'podíl = výsledek');
    assert.equal(spravna.parametry.zbytek, c, 'zbytek v možnosti');
  }
  if (spravna.teleso !== undefined) assert.equal(spravna.teleso, uloha.kontrola.teleso);

  // Přepočet podle operace.
  if (operace === 'plus') assert.equal(vysledek, a + b, uloha.zadaniKlic);
  if (operace === 'minus') assert.equal(vysledek, a - b, uloha.zadaniKlic);
  if (operace === 'pocet') assert.equal(vysledek, a + b, uloha.zadaniKlic);
  if (operace === 'rozklad') assert.equal(uloha.parametry.n, a + b);
  if (operace === 'porovnani') assert.equal(vysledek, Math.max(a, b));
  if (operace === 'krat') assert.equal(vysledek, a * b, uloha.zadaniKlic);
  if (operace === 'deleno') {
    assert.notEqual(b, 0, 'dělení nulou se nikdy negeneruje');
    assert.equal(a, b * vysledek, uloha.zadaniKlic);
  }
  if (operace === 'cast') {
    if (uloha.zadaniKlic === 'zadani.zlomek.zapis') {
      assert.ok(a >= 1 && a < b, 'čitatel menší než jmenovatel');
      assert.equal(uloha.spravnaId, `zlomek-${a}-${b}`);
    } else {
      assert.equal(a, b * vysledek, uloha.zadaniKlic);
    }
  }
  if (operace === 'zbytek') {
    const podil = uloha.zadaniKlic === 'zadani.zbytek.samotny' ? c ?? 0 : vysledek;
    const zbytek = uloha.zadaniKlic === 'zadani.zbytek.samotny' ? vysledek : c ?? 0;
    assert.equal(a, b * podil + zbytek, 'a = b*podíl + zbytek');
    assert.ok(zbytek >= 1 && zbytek < b, 'zbytek menší než dělitel');
  }
  if (operace === 'zaokrouhleni') assert.equal(vysledek, Math.round(a / b) * b);
  if (operace === 'zavorky') assert.equal(vysledek, a + b + (c ?? 0), uloha.zadaniKlic);
  if (operace === 'jednotky') {
    assert.ok(vysledek === a * b || a === vysledek * b,
      `${uloha.zadaniKlic}: převod ${a} <-> ${vysledek} násobkem ${b}`);
  }
  if (operace === 'obvod') {
    assert.equal(vysledek, a === b ? 4 * a : 2 * (a + b), 'obvod');
  }
  if (operace === 'plocha') assert.equal(vysledek, a * b, 'plocha');
  if (operace === 'cas' && uloha.zadaniKlic !== 'zadani.casDilna.hodiny') {
    assert.equal(vysledek, a * b, uloha.zadaniKlic);
  }
  if (operace === 'mince') {
    if (uloha.zadaniKlic === 'zadani.penize.soucet') assert.equal(vysledek, a);
    if (uloha.zadaniKlic === 'zadani.penize.vraceni') assert.equal(vysledek, b - a);
    if (uloha.zadaniKlic === 'zadani.penize.chybi') assert.equal(vysledek, b - a);
  }
  if (operace === 'logika' && uloha.zadaniKlic === 'zadani.tisic.rada') {
    assert.equal(vysledek, (c ?? 0) + b);
  }
  if (operace === 'logika' && uloha.zadaniKlic === 'zadani.tisic.sudaLicha') {
    assert.equal(vysledek, a % 2);
    assert.equal(uloha.spravnaId, a % 2 === 0 ? 'sude' : 'liche');
  }
  assert.ok(vysledek >= 0 && vysledek <= 10000, `výsledek ${vysledek} v oboru`);
  if (jazyk === 'cs' && (uloha.zadaniKlic.startsWith('zadani.tisic.')
    || uloha.zadaniKlic.startsWith('zadani.zaokr.'))) {
    assert.ok(a <= 1000 && vysledek <= 1000,
      `${uloha.zadaniKlic}: český obor do 1 000 (${a}, ${vysledek})`);
  }

  // Inventura vizuálu: vykreslené kusy přesně odpovídají zadání.
  const v = uloha.vizual;
  if (v.typ === 'skupiny') {
    const celkem = v.skupiny.reduce((s, g) => s + g.pocet, 0);
    if (operace === 'krat' && uloha.zadaniKlic.includes('rady')) {
      assert.equal(v.skupiny.length, a, 'počet řad = první činitel');
      for (const g of v.skupiny) assert.equal(g.pocet, b);
      assert.equal(celkem, vysledek);
    }
    if (operace === 'deleno' && uloha.zadaniKlic.includes('rozdel')) {
      assert.equal(v.skupiny.length, b, 'počet krabic = dělitel');
      for (const g of v.skupiny) assert.equal(g.pocet, vysledek);
      assert.equal(celkem, a);
    }
    if (operace === 'zbytek') assert.equal(celkem, a, 'krabice + zbytek = celek');
    if (uloha.zadaniKlic === 'zadani.slovni.krabice') {
      assert.equal(celkem, vysledek, 'krabice i volné kusy na obrázku');
    }
    if (uloha.zadaniKlic === 'zadani.slovni.rozdel') assert.equal(celkem, uloha.parametry.a);
  }
  if (v.typ === 'stovky') {
    const cislo = (v.tisice ?? 0) * 1000 + v.stovky * 100 + v.desitky * 10 + v.jednotky;
    assert.equal(cislo, uloha.parametry.n, 'desky a svazky = číslo');
    assert.ok(v.stovky <= 9 && v.desitky <= 9 && v.jednotky <= 9);
    if (jazyk === 'cs') assert.equal(v.tisice ?? 0, 0, 'CZ bez tisíců');
  }
  if (v.typ === 'pisemne') {
    assert.equal(v.a, a);
    assert.equal(v.b, b);
    assert.equal(v.operace, operace === 'plus' ? 'plus' : 'minus');
  }
  if (v.typ === 'obvod') {
    assert.deepEqual([v.sirka, v.vyska], [a, b], 'strany obdélníku');
  }
  if (v.typ === 'plocha') {
    assert.deepEqual([v.sirka, v.vyska], [a, b], 'síť plochy');
  }
  if (v.typ === 'kalendar') {
    assert.ok(v.zvyrazneno >= 0 && v.zvyrazneno <= v.celkem);
    if (uloha.zadaniKlic === 'zadani.casDilna.kalendar') {
      assert.equal(v.celkem, a);
      assert.equal(v.zvyrazneno, b);
    }
  }
  if (v.typ === 'mince') {
    const soucet = v.hodnoty.reduce((s, x) => s + x, 0);
    if (uloha.zadaniKlic === 'zadani.penize.soucet') assert.equal(soucet, vysledek);
    if (uloha.zadaniKlic === 'zadani.penize.vraceni') assert.deepEqual(v.hodnoty, [b]);
    if (uloha.zadaniKlic === 'zadani.penize.chybi') assert.equal(soucet, a);
    for (const h of v.hodnoty) assert.ok([1, 2, 5, 10, 20, 50, 100, 200].includes(h));
  }
  if (v.typ === 'cast') {
    if (uloha.zadaniKlic === 'zadani.zlomek.mnozstvi') {
      assert.equal(v.celkem, uloha.parametry.a);
      assert.equal(v.zvyrazneno, vysledek);
    } else if (uloha.zadaniKlic === 'zadani.castDilna.pocet') {
      assert.equal(v.celkem, a);
      assert.equal(v.zvyrazneno, vysledek);
    } else if (uloha.zadaniKlic === 'zadani.zlomek.doplneni') {
      assert.equal(v.celkem, a);
      assert.equal(v.zvyrazneno, b);
    } else {
      assert.equal(v.celkem, b);
      assert.equal(v.zvyrazneno, a === b ? 1 : a);
    }
  }
  if (v.typ === 'hodiny') {
    assert.equal(v.hodina, uloha.parametry.hodina);
    assert.equal(v.minuta, uloha.parametry.minuta);
    assert.ok([0, 15, 30, 45].includes(v.minuta));
  }
  if (v.typ === 'stavba') {
    assert.equal(v.sloupce.reduce((s, x) => s + x, 0), vysledek);
  }
  if (v.typ === 'telesa') {
    assert.equal(v.telesa.filter((x) => x === uloha.kontrola.teleso).length, a);
  }
  if (v.typ === 'sit') {
    assert.equal(v.kroky.length, a);
    let [x, y] = v.start;
    const navstivena = new Set([`${x},${y}`]);
    for (const krok of v.kroky) {
      if (krok === 'R') x += 1;
      if (krok === 'L') x -= 1;
      if (krok === 'D') y += 1;
      if (krok === 'U') y -= 1;
      assert.ok(x >= 0 && x < v.sirka && y >= 0 && y < v.vyska, 'cesta v síti');
      assert.ok(!navstivena.has(`${x},${y}`), 'cesta bez opakování');
      navstivena.add(`${x},${y}`);
    }
  }
  if (v.typ === 'osa') {
    for (const h of v.oznacene) assert.ok(h >= v.min && h <= v.max);
  }

  // Texty CZ i SK existují a parametry se dosadí beze zbytku.
  for (const klic of [uloha.zadaniKlic, ...uloha.napovedyKlice, uloha.vysvetleniKlic]) {
    assert.ok((maTextDilny(klic) || maTextMise(klic)), `klíč ${klic} v CZ i SK`);
    for (const j of ['cs', 'sk'] as const) {
      const text = textMise(j, klic, uloha.parametry);
      assert.ok(!text.includes('{'), `${j} ${klic}: ${text}`);
      assert.notEqual(text, klic);
    }
  }
  for (const moznost of uloha.moznosti) {
    if (moznost.textKlic) {
      assert.ok((maTextDilny(moznost.textKlic) || maTextMise(moznost.textKlic)), moznost.textKlic);
      for (const j of ['cs', 'sk'] as const) {
        const text = textMise(j, moznost.textKlic, moznost.parametry);
        assert.ok(!text.includes('{'), `${j} ${moznost.textKlic}: ${text}`);
      }
    }
  }
  assert.equal(uloha.napovedyKlice.length, 3);
}

test('registr dílny: 34 misí a 29 dovedností v pořadí učiva', () => {
  const mise = miseProSvet('samova-dilna');
  assert.equal(mise.length, 34);
  assert.deepEqual(mise.map((m) => m.poradi),
    Array.from({ length: 34 }, (_, i) => 201 + i));
  assert.deepEqual(mise.map((m) => m.id), [
    'navrat-do-mestecka', 'pocitani-do-sta', 'penize-v-dilne',
    'pisemne-scitani', 'pisemne-odcitani', 'prvni-police',
    'nasobilka-dvojky-trojky', 'nula-jedna-desitka', 'ctyrky-a-petky',
    'sestky-a-sedmicky', 'osmicky-a-devitky', 'cela-nasobilka',
    'zavorky-a-poradi', 'hodiny-a-kalendar', 'zkouska-spravnosti',
    'cisla-do-tisice', 'vice-cisel-do-tisice', 'porovnavani-a-rady', 'zaokrouhlovani-v-dilne',
    'pocitani-do-tisice', 'pisemne-do-tisice', 'druha-police',
    'nasobeni-rozkladem', 'pisemne-nasobeni-v-dilne', 'deleni-rozkladem', 'deleni-se-zbytkem',
    'jednotky-delky', 'vazeni-a-prelevani', 'zlomky-v-dilne',
    'obvod-a-plocha', 'telesa-a-sit', 'geometrie-dilny', 'velka-zakazka', 'plus-minus-3',
  ]);
  const dovednosti = vsechnyDovednosti().filter((d) => d.rocnik === 3);
  assert.equal(dovednosti.length, 29);
  const dovednostIds = new Set(dovednosti.map((d) => d.id));
  for (const m of mise) {
    assert.ok(m.pocetKroku >= 4 && m.pocetKroku <= 7);
    assert.ok(m.pocetVariaci >= 30, `${m.id} má desítky variací`);
    for (const id of m.dovednostIds) assert.ok(dovednostIds.has(id), id);
    for (const klic of [m.nazevKlic, m.pribehKlic, m.cilKlic]) {
      assert.ok((maTextDilny(klic) || maTextMise(klic)), klic);
    }
  }
  for (const d of dovednosti) {
    assert.ok(d.nazevKlic in cs && d.nazevKlic in sk, d.nazevKlic);
    assert.equal(d.rocnik, 3);
  }
  assert.match(t('sk', 'dovednostDilnaCisla1000'), /10 000/);
  assert.match(t('sk', 'dovednostDilnaPenize'), /eurá a centy/);
  assert.match(t('sk', 'dovednostDilnaSlovni'), /Slovné úlohy/);
});

test('všechny variace CZ i SK (120 seedů × 34 misí) mají ověřenou odpověď a počet', () => {
  for (const mise of miseProSvet('samova-dilna')) {
    for (const jazyk of ['cs', 'sk'] as const) {
      for (let seed = 0; seed < 120; seed++) {
        const ulohy = mise.generuj(seed, jazyk);
        assert.equal(ulohy.length, mise.pocetKroku);
        assert.equal(new Set(ulohy.map(podpisUlohy)).size, ulohy.length,
          `${mise.id} ${jazyk} seed ${seed}: bez duplicit v misi`);
        for (const uloha of ulohy) overUlohu(uloha, jazyk);
      }
      for (let seed = 0; seed < 40; seed++) {
        overUlohu(mise.generujUkazku(seed, jazyk), jazyk);
      }
    }
  }
});

test('generátory jsou deterministické a dávají desítky různých variací', () => {
  for (const mise of miseProSvet('samova-dilna')) {
    assert.deepEqual(mise.generuj('stejny-seed', 'sk'), mise.generuj('stejny-seed', 'sk'));
    const podpisy = new Set<string>();
    for (let seed = 0; seed < 300; seed++) {
      for (const uloha of mise.generuj(seed)) podpisy.add(podpisUlohy(uloha));
    }
    assert.ok(podpisy.size >= 50, `${mise.id}: ${podpisy.size} variací`);
  }
});

test('násobilka po dvojicích a celá, dělení se zbytkem, písemné pod sebou', () => {
  const mise = miseProSvet('samova-dilna');
  const cinitele = (id: string) => {
    const s = new Set<number>();
    const m = mise.find((x) => x.id === id)!;
    for (let seed = 0; seed < 200; seed++) {
      for (const u of m.generuj(seed)) {
        if (u.kontrola.operace === 'krat') s.add(u.kontrola.b);
        if (u.kontrola.operace === 'deleno') s.add(u.kontrola.b);
      }
    }
    return [...s].sort((x, y) => x - y);
  };
  assert.deepEqual(cinitele('nasobilka-dvojky-trojky'), [2, 3]);
  assert.deepEqual(cinitele('nula-jedna-desitka'), [0, 1, 10]);
  assert.deepEqual(cinitele('ctyrky-a-petky'), [4, 5]);
  assert.deepEqual(cinitele('sestky-a-sedmicky'), [6, 7]);
  assert.deepEqual(cinitele('osmicky-a-devitky'), [8, 9]);
  assert.deepEqual(cinitele('cela-nasobilka'), [2, 3, 4, 5, 6, 7, 8, 9]);

  const zbytek = mise.find((m) => m.id === 'deleni-se-zbytkem')!;
  for (let seed = 0; seed < 100; seed++) {
    for (const u of zbytek.generuj(seed)) {
      assert.equal(u.kontrola.operace, 'zbytek');
      assert.ok(Number(u.parametry.zbytek) >= 1 && Number(u.parametry.zbytek) < u.kontrola.b);
    }
  }
  for (const id of ['pisemne-scitani', 'pisemne-odcitani', 'pisemne-do-tisice']) {
    const m = mise.find((x) => x.id === id)!;
    assert.ok(m.generuj(3).some((u) => u.vizual.typ === 'pisemne'), id);
  }
});

test('slovenské rozšíření do 10 000, český obor do 1 000', () => {
  const mise = miseProSvet('samova-dilna');
  let skNad1000 = 0;
  for (const id of ['cisla-do-tisice', 'vice-cisel-do-tisice', 'porovnavani-a-rady', 'zaokrouhlovani-v-dilne']) {
    const m = mise.find((x) => x.id === id)!;
    for (let seed = 0; seed < 200; seed++) {
      for (const u of m.generuj(seed, 'sk')) {
        if (Math.max(u.kontrola.a, u.kontrola.vysledek) > 1000) skNad1000 += 1;
      }
      for (const u of m.generuj(seed, 'cs')) {
        assert.ok(u.kontrola.a <= 1000 && u.kontrola.vysledek <= 1000,
          `${id} CZ nad 1000`);
      }
    }
  }
  assert.ok(skNad1000 > 100, `SK variant nad 1000: ${skNad1000}`);
});

test('lokalizace dílny: shoda klíčů CZ/SK, měna a terminologie', () => {
  assert.deepEqual(Object.keys(textyDilnaSk).sort(),
    Object.keys(textyDilnaCs).sort());
  const skTexty = Object.values(textyDilnaSk).join(' ');
  assert.match(skTexty, /sčítanie/i);
  assert.match(skTexty, /odčítanie/i);
  assert.match(skTexty, /Násobilka/);
  assert.match(skTexty, /slovné úlohy/);
  assert.match(skTexty, /štvorcovej sieti/);
  assert.match(skTexty, /Prirodzené čísla/);
  assert.match(skTexty, /centov/);
  assert.match(skTexty, /eur/);
  const csTexty = Object.values(textyDilnaCs).join(' ');
  assert.match(csTexty, /Kč/);
  assert.doesNotMatch(csTexty, /centov/);
});

test('adaptace: doporučená mise dílny začíná opakováním', () => {
  assert.equal(doporucenaMise('samova-dilna', {})?.id, 'navrat-do-mestecka');
});
