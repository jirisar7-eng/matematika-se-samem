import { maTextMise, textMise } from '../src/svety/texty.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cs, sk, t } from '../src/lokalizace/index.ts';
import {
  doporucenaMise, miseProSvet, vsechnyDovednosti, type Uloha,
} from '../src/mise/index.ts';
import { podpisUlohy } from '../src/svety/02-mestecko-a-obchod/pomocnici.ts';
import {
  maTextMestecka, textMestecka, textyMesteckoCs, textyMesteckoSk,
} from '../src/svety/02-mestecko-a-obchod/texty.ts';

// Nezávislé přepočítání úlohy světa 2 z kontrolních dat a inventura
// vizuálu (počet kusů přesně podle zadání), stejně jako u Samova lesa.
function overUlohu(uloha: Uloha): void {
  const { operace, a, b, c, vysledek } = uloha.kontrola;
  assert.ok(uloha.moznosti.length >= 2 && uloha.moznosti.length <= 4,
    `${uloha.zadaniKlic}: počet možností ${uloha.moznosti.length}`);
  assert.equal(new Set(uloha.moznosti.map((m) => m.id)).size, uloha.moznosti.length,
    `${uloha.zadaniKlic}: duplicitní možnosti`);
  const spravna = uloha.moznosti.find((m) => m.id === uloha.spravnaId);
  assert.ok(spravna, `${uloha.zadaniKlic}: správná možnost existuje`);
  if (spravna.hodnota !== undefined) assert.equal(spravna.hodnota, vysledek);
  if (spravna.parametry?.castka !== undefined) {
    assert.equal(spravna.parametry.castka, vysledek, 'částka = výsledek');
  }
  if (spravna.parametry?.hodina !== undefined) {
    assert.equal(spravna.parametry.hodina, vysledek, 'hodina = výsledek');
  }
  if (spravna.cara !== undefined) assert.equal(spravna.cara, uloha.kontrola.cara);
  if (spravna.teleso !== undefined) assert.equal(spravna.teleso, uloha.kontrola.teleso);
  if (spravna.tvar !== undefined) assert.equal(spravna.tvar, uloha.kontrola.tvar);

  // Přepočet podle operace.
  if (operace === 'pocet' || operace === 'plus') assert.equal(vysledek, a + b);
  if (operace === 'minus') assert.equal(vysledek, a - b);
  if (operace === 'rozklad') assert.equal(uloha.parametry.n, a + b);
  if (operace === 'porovnani') assert.equal(vysledek, Math.max(a, b));
  if (operace === 'krat') assert.equal(vysledek, a * b);
  if (operace === 'deleno') {
    assert.notEqual(b, 0, 'dělení nulou se nikdy negeneruje');
    assert.equal(a, b * vysledek);
  }
  if (operace === 'cast') assert.equal(a, b * vysledek);
  if (operace === 'zaokrouhleni') assert.equal(vysledek, Math.round(a / 10) * 10);
  if (operace === 'zavorky') assert.equal(vysledek, a + b + (c ?? 0));
  if (operace === 'mince') {
    if (uloha.zadaniKlic === 'zadani.mince.soucet') assert.equal(vysledek, a);
    if (uloha.zadaniKlic === 'zadani.mince.zaplat') assert.equal(vysledek, b - a);
    if (uloha.zadaniKlic === 'zadani.mince.chybi') assert.equal(vysledek, b - a);
  }
  if (operace === 'cas' && uloha.zadaniKlic.startsWith('zadani.cas.')
    && (uloha.zadaniKlic.includes('NaMinuty') || uloha.zadaniKlic.includes('NaDny'))) {
    assert.equal(vysledek, a * b);
  }
  if (operace === 'delka' && uloha.zadaniKlic === 'zadani.usecka.oKolik') {
    assert.equal(vysledek, a - b);
  }
  if (operace === 'logika' && uloha.zadaniKlic === 'zadani.zebra.radaCisel') {
    assert.equal(vysledek, (c ?? 0) + b);
  }
  if (operace === 'logika' && uloha.zadaniKlic === 'zadani.zebra.sudaLicha') {
    assert.equal(vysledek, a % 2);
    assert.equal(uloha.spravnaId, a % 2 === 0 ? 'sude' : 'liche');
  }
  if (operace === 'logika' && uloha.zadaniKlic === 'zadani.zebra.vetrelec') {
    assert.notEqual(vysledek % 10, 0);
    for (const m of uloha.moznosti) {
      if (m.hodnota !== vysledek) assert.equal((m.hodnota ?? 0) % 10, 0);
    }
  }
  assert.ok(vysledek >= 0 && vysledek <= 180, `výsledek ${vysledek} v oboru`);

  // Inventura vizuálu: vykreslené kusy přesně odpovídají zadání.
  const v = uloha.vizual;
  if (v.typ === 'skupiny') {
    const celkem = v.skupiny.reduce((s, g) => s + g.pocet, 0);
    const preskrtnuto = v.skupiny.reduce((s, g) => s + (g.preskrtnuto ?? 0), 0);
    if (operace === 'plus') assert.equal(celkem, vysledek);
    if (operace === 'minus') {
      assert.equal(celkem, a);
      assert.equal(celkem - preskrtnuto, vysledek);
    }
    if (operace === 'porovnani') assert.deepEqual(v.skupiny.map((g) => g.pocet), [a, b]);
    if (operace === 'krat') {
      assert.equal(v.skupiny.length, a, 'počet řad = první činitel');
      for (const g of v.skupiny) assert.equal(g.pocet, b, 'kusů v řadě = druhý činitel');
      assert.equal(celkem, vysledek);
    }
    if (operace === 'deleno' && a > 0) {
      assert.equal(v.skupiny.length, b, 'počet krabic = dělitel');
      for (const g of v.skupiny) assert.equal(g.pocet, vysledek);
      assert.equal(celkem, a);
    }
  }
  if (v.typ === 'desitky') {
    assert.ok(v.jednotky >= 0 && v.jednotky <= 9);
    assert.ok(v.desitky >= 0 && v.desitky <= 10);
  }
  if (v.typ === 'stavba') {
    const soucet = v.sloupce.reduce((s, x) => s + x, 0);
    if (uloha.zadaniKlic === 'zadani.stavba.pocet') assert.equal(soucet, vysledek);
    if (uloha.zadaniKlic === 'zadani.stavba.vyssi') assert.deepEqual(v.sloupce, [a, b]);
    if (uloha.zadaniKlic === 'zadani.stavba.chybi') assert.equal(soucet, a);
  }
  if (v.typ === 'mince') {
    const soucet = v.hodnoty.reduce((s, x) => s + x, 0);
    if (uloha.zadaniKlic === 'zadani.mince.soucet') assert.equal(soucet, vysledek);
    if (uloha.zadaniKlic === 'zadani.mince.zaplat') assert.deepEqual(v.hodnoty, [b]);
    if (uloha.zadaniKlic === 'zadani.mince.chybi') assert.equal(soucet, a);
    for (const h of v.hodnoty) assert.ok([1, 2, 5, 10, 20, 50, 100].includes(h));
  }
  if (v.typ === 'cast') {
    assert.equal(v.celkem, a);
    assert.equal(v.zvyrazneno, vysledek);
  }
  if (v.typ === 'hodiny') {
    assert.equal(v.hodina, uloha.parametry.hodina ?? a);
    assert.ok(v.minuta === 0 || v.minuta === 30);
  }
  if (v.typ === 'usecky' && uloha.zadaniKlic === 'zadani.usecka.delsi') {
    assert.deepEqual(v.delky, [a, b]);
    assert.equal(uloha.spravnaId, a > b ? 'nahore' : 'dole');
  }
  if (v.typ === 'sit') {
    assert.equal(v.kroky.length, a, 'počet kroků = délka cesty');
    assert.equal([...v.kroky].filter((k) => k === 'R').length, b);
    const smery = ['R', 'L', 'D', 'U'];
    assert.equal(smery[c ?? 0], v.kroky[0], 'první směr sedí s cestou');
    // Cesta zůstává v síti a neopakuje políčka.
    let [x, y] = v.start;
    const navstivena = new Set([`${x},${y}`]);
    for (const krok of v.kroky) {
      if (krok === 'R') x += 1;
      if (krok === 'L') x -= 1;
      if (krok === 'D') y += 1;
      if (krok === 'U') y -= 1;
      assert.ok(x >= 0 && x < v.sirka && y >= 0 && y < v.vyska, 'cesta v síti');
      assert.ok(!navstivena.has(`${x},${y}`), 'cesta bez opakování políček');
      navstivena.add(`${x},${y}`);
    }
  }
  if (v.typ === 'telesa') {
    assert.equal(v.telesa.filter((t) => t === uloha.kontrola.teleso).length, a);
  }
  if (v.typ === 'tvary' && uloha.zadaniKlic === 'zadani.zebra.radaTvaru') {
    assert.equal(v.tvary.length, 5);
    assert.equal(v.tvary[0], v.tvary[2]);
    assert.equal(v.tvary[1], v.tvary[3]);
    assert.equal(uloha.kontrola.tvar, v.tvary[1]);
  }
  if (v.typ === 'osa') {
    for (const h of v.oznacene) assert.ok(h >= v.min && h <= v.max);
  }

  // Texty CZ i SK existují a parametry se dosadí beze zbytku.
  for (const klic of [uloha.zadaniKlic, ...uloha.napovedyKlice, uloha.vysvetleniKlic]) {
    assert.ok((maTextMestecka(klic) || maTextMise(klic)), `klíč ${klic} v CZ i SK`);
    for (const jazyk of ['cs', 'sk'] as const) {
      const text = textMise(jazyk, klic, uloha.parametry);
      assert.ok(!text.includes('{'), `${jazyk} ${klic}: ${text}`);
      assert.notEqual(text, klic);
    }
  }
  for (const moznost of uloha.moznosti) {
    if (moznost.textKlic) {
      assert.ok((maTextMestecka(moznost.textKlic) || maTextMise(moznost.textKlic)), moznost.textKlic);
      for (const jazyk of ['cs', 'sk'] as const) {
        const text = textMise(jazyk, moznost.textKlic, moznost.parametry);
        assert.ok(!text.includes('{'), `${jazyk} ${moznost.textKlic}: ${text}`);
      }
    }
  }
  assert.equal(uloha.napovedyKlice.length, 3);
}

test('registr městečka: 31 misí a 23 dovedností v pořadí učiva', () => {
  const mise = miseProSvet('mestecko-obchod');
  assert.equal(mise.length, 31);
  assert.deepEqual(mise.map((m) => m.poradi),
    Array.from({ length: 31 }, (_, i) => 101 + i));
  assert.deepEqual(mise.map((m) => m.id), [
    'navrat-do-lesa', 'pres-desitku-tam', 'pres-desitku-zpet',
    'stavby-z-krychli', 'zavorky-v-obchode', 'samuv-den-v-mestecku',
    'cary-primka-a-bod', 'ulice-sta-cisel', 'zaokrouhlovani-na-desitky',
    'desitky-v-obchode', 'trh-v-mestecku', 'hodiny-na-vezi',
    'usecky-a-mereni', 'cesta-ctvercovou-siti', 'den-v-mestecku',
    'do-sta-bez-prechodu', 'dvojciferna-cisla', 'pres-desitku-do-sta-tam',
    'pres-desitku-do-sta-zpet', 'pisemne-pod-sebou', 'mince-v-obchode',
    'nakupni-den', 'jehlan-a-kuzel', 'matematicke-zebry',
    'oslava-mestecka', 'rady-dvojky-a-trojky', 'jedna-a-nula',
    'ctyrky-petky-desitky', 'velke-rady', 'samuv-obchod', 'plus-minus-2',
  ]);
  const dovednosti = vsechnyDovednosti()
    .filter((d) => d.rocnik === 2);
  assert.equal(dovednosti.length, 23);
  const dovednostIds = new Set(dovednosti.map((d) => d.id));
  for (const m of mise) {
    assert.ok(m.pocetKroku >= 4 && m.pocetKroku <= 7);
    assert.ok(m.pocetVariaci >= 30, `${m.id} má desítky variací`);
    for (const id of m.dovednostIds) assert.ok(dovednostIds.has(id), id);
    for (const klic of [m.nazevKlic, m.pribehKlic, m.cilKlic]) {
      assert.ok((maTextMestecka(klic) || maTextMise(klic)), klic);
    }
  }
  for (const d of dovednosti) {
    assert.ok(d.nazevKlic in cs && d.nazevKlic in sk, d.nazevKlic);
    assert.equal(d.rocnik, 2);
  }
  assert.match(t('sk', 'dovednostPrechodDesitky'), /Sčítanie a odčítanie/);
  assert.match(t('sk', 'dovednostCtvercovaSit'), /štvorcovej sieti/);
  assert.match(t('sk', 'dovednostNasobeni23'), /Násobilka/);
  assert.match(t('sk', 'dovednostMince'), /eurá a centy/);
});

test('všechny variace (200 seedů × 31 misí) mají ověřenou odpověď a počet', () => {
  for (const mise of miseProSvet('mestecko-obchod')) {
    for (let seed = 0; seed < 200; seed++) {
      const ulohy = mise.generuj(seed);
      assert.equal(ulohy.length, mise.pocetKroku);
      assert.equal(new Set(ulohy.map(podpisUlohy)).size, ulohy.length,
        `${mise.id} seed ${seed}: bez duplicit v misi`);
      for (const uloha of ulohy) overUlohu(uloha);
    }
    for (let seed = 0; seed < 50; seed++) {
      overUlohu(mise.generujUkazku(seed));
    }
  }
});

test('generátory jsou deterministické a dávají desítky různých variací', () => {
  for (const mise of miseProSvet('mestecko-obchod')) {
    assert.deepEqual(mise.generuj('stejny-seed'), mise.generuj('stejny-seed'));
    const podpisy = new Set<string>();
    for (let seed = 0; seed < 300; seed++) {
      for (const uloha of mise.generuj(seed)) podpisy.add(podpisUlohy(uloha));
    }
    assert.ok(podpisy.size >= 30, `${mise.id}: ${podpisy.size} variací`);
  }
});

test('přechod přes desítku je skutečný a bez přechodu se desítky nemění', () => {
  const plus = miseProSvet('mestecko-obchod').find((m) => m.id === 'pres-desitku-tam')!;
  const minus = miseProSvet('mestecko-obchod').find((m) => m.id === 'pres-desitku-zpet')!;
  const doSta = miseProSvet('mestecko-obchod').find((m) => m.id === 'do-sta-bez-prechodu')!;
  const dvoj = miseProSvet('mestecko-obchod').find((m) => m.id === 'dvojciferna-cisla')!;
  for (let seed = 0; seed < 100; seed++) {
    for (const u of plus.generuj(seed)) {
      assert.ok(u.kontrola.a < 10 && u.kontrola.vysledek > 10 && u.kontrola.vysledek <= 20);
    }
    for (const u of minus.generuj(seed)) {
      assert.ok(u.kontrola.a > 10 && u.kontrola.vysledek < 10);
    }
    for (const u of [...doSta.generuj(seed), ...dvoj.generuj(seed)]) {
      const { a, b, vysledek } = u.kontrola;
      assert.equal(Math.floor(vysledek / 10),
        Math.floor(a / 10) + (u.kontrola.operace === 'plus'
          ? Math.floor(b / 10) : -Math.floor(b / 10)),
        `${a} ${u.kontrola.operace} ${b} bez přechodu desítky`);
      assert.ok(vysledek <= 100);
    }
  }
});

test('násobení a dělení v pořadí 2, 3, 1, 0, 4, 5, 10, 6–9 i část celku', () => {
  const mise = miseProSvet('mestecko-obchod');
  const cinitele = (id: string) => {
    const s = new Set<number>();
    const m = mise.find((x) => x.id === id)!;
    for (let seed = 0; seed < 200; seed++) {
      for (const u of m.generuj(seed)) {
        if (u.kontrola.operace === 'krat') s.add(u.kontrola.b);
        if (u.kontrola.operace === 'deleno' && u.kontrola.a > 0) s.add(u.kontrola.b);
      }
    }
    return [...s].sort((x, y) => x - y);
  };
  assert.deepEqual(cinitele('rady-dvojky-a-trojky'), [2, 3]);
  assert.deepEqual(cinitele('jedna-a-nula'), [0, 1]);
  assert.deepEqual(cinitele('ctyrky-petky-desitky'), [4, 5, 10]);
  assert.deepEqual(cinitele('velke-rady'), [6, 7, 8, 9]);
  // Část celku je v každé násobilkové misi.
  for (const id of ['rady-dvojky-a-trojky', 'jedna-a-nula',
    'ctyrky-petky-desitky', 'velke-rady', 'samuv-obchod']) {
    const m = mise.find((x) => x.id === id)!;
    assert.ok(m.generuj(7).some((u) => u.dovednostId === 'mestecko-cast-celku'),
      `${id} má část celku`);
  }
});

test('lokalizace městečka: shoda klíčů CZ/SK, měna a terminologie', () => {
  assert.deepEqual(Object.keys(textyMesteckoSk).sort(),
    Object.keys(textyMesteckoCs).sort());
  const skTexty = Object.values(textyMesteckoSk).join(' ');
  assert.match(skTexty, /Sčítanie/);
  assert.match(skTexty, /Odčítanie/);
  assert.match(skTexty, /Násobilka/);
  assert.match(skTexty, /slovné úlohy/);
  assert.match(skTexty, /štvorcovou sieťou|štvorcovej sieti/);
  assert.match(skTexty, /Prirodzené čísla/);
  assert.match(skTexty, /centov/);
  assert.match(skTexty, /euro/);
  const csTexty = Object.values(textyMesteckoCs).join(' ');
  assert.match(csTexty, /Kč/);
  assert.doesNotMatch(csTexty, /centov/);
  assert.equal(textMise('cs', 'moznost.castka', { castka: 50 }), '50 Kč');
  assert.equal(textMise('sk', 'moznost.castka', { castka: 50 }), '50 centov');
});

test('adaptace: doporučená mise městečka začíná opakováním', () => {
  assert.equal(doporucenaMise('mestecko-obchod', {})?.id, 'navrat-do-lesa');
});

test('nápověda u mincí nevyjmenovává hodnoty, které v úloze nemusí být', () => {
  // Oprava 16. 12. 2026 (Jiří): mince 10, 5, 1, 2, 1, ale nápověda
  // tvrdila „padesát, dvacet, deset“. Nápověda smí popisovat jen
  // postup, ne hodnoty mincí konkrétní varianty.
  for (const jazyk of ['cs', 'sk'] as const) {
    for (const klic of ['napoveda.mince.1', 'napoveda.mince.2'] as const) {
      assert.doesNotMatch(textMise(jazyk, klic),
        /padesát|dvacet|deset|päťdesiat|dvadsať|desať/);
    }
  }
});
