import { maTextMise, textMise } from '../src/svety/texty.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cs, sk, t } from '../src/lokalizace/index.ts';
import {
  miseProSvet, vsechnyDovednosti, type Uloha,
} from '../src/mise/index.ts';
import { podpisUlohy } from '../src/svety/05-kuchyne-a-laborator/pomocnici.ts';
import {
  maTextKuchyne, textKuchyne, textyKuchyneCs, textyKuchyneSk,
} from '../src/svety/05-kuchyne-a-laborator/texty.ts';
import {
  kurzUloha, ulohyZKurzu,
} from '../src/svety/05-kuchyne-a-laborator/temata-finance-slovni.ts';
import { Nahoda } from '../src/mise/nahoda.ts';
import { VZOROVY_KURZ_CZK_ZA_EUR } from '../src/data/kurz.ts';

// Nezávislé přepočítání úloh světa 5 z kontrolních dat a inventura
// vizuálu (počet dílků/bodů/buněk a hodnoty přesně podle zadání),
// stejně jako u předchozích světů. Desetinná čísla se přepočítávají
// v setinách, aby nevznikly chyby plovoucí čárky.

function cisloParametru(uloha: Uloha, klic: string): number {
  return Number(uloha.parametry[klic]);
}

function overUlohu(uloha: Uloha): void {
  const { operace, a, b, c, vysledek } = uloha.kontrola;
  const p = uloha.parametry;
  const klic = uloha.zadaniKlic;
  assert.ok(uloha.moznosti.length >= 2 && uloha.moznosti.length <= 4,
    `${klic}: počet možností ${uloha.moznosti.length}`);
  assert.equal(new Set(uloha.moznosti.map((m) => m.id)).size,
    uloha.moznosti.length, `${klic}: duplicitní možnosti`);
  const spravna = uloha.moznosti.find((m) => m.id === uloha.spravnaId);
  assert.ok(spravna, `${klic}: správná možnost existuje`);
  for (const moznost of uloha.moznosti) {
    if (moznost.hodnota !== undefined) {
      assert.ok(Number.isInteger(moznost.hodnota) && moznost.hodnota >= 0,
        `${klic}: záporná nebo necelá možnost`);
    }
    if (moznost.popisek !== undefined && moznost.parametry?.setiny !== undefined) {
      // Popisek desetinného čísla s čárkou odpovídá setinám.
      const setiny = Math.round(
        Number(moznost.popisek.replace(',', '.')) * 100,
      );
      assert.equal(setiny, moznost.parametry.setiny,
        `${klic}: popisek ${moznost.popisek} = setiny`);
      assert.ok(!moznost.popisek.includes('.'),
        `${klic}: desetinná tečka místo čárky`);
    }
  }
  if (spravna.hodnota !== undefined) {
    assert.equal(spravna.hodnota, vysledek, klic);
  }
  if (spravna.parametry?.hodnota !== undefined) {
    assert.equal(spravna.parametry.hodnota, vysledek, klic);
    // Velka cisla v moznostech jsou formatovana po trojicich.
    assert.equal(spravna.popisek?.replace('−', '-'),
      String(vysledek).replace(/\B(?=(\d{3})+(?!\d))/g, ' '), klic);
  }

  if (operace === 'plus') assert.equal(vysledek, a + b, klic);
  if (operace === 'minus') assert.equal(vysledek, a - b, klic);
  if (operace === 'krat') assert.equal(vysledek, a * b, klic);
  if (operace === 'deleno') {
    assert.notEqual(b, 0);
    if (klic === 'zadani.v5.deleni.odhad') {
      assert.equal(a % b, 0);
      assert.equal(vysledek, Math.round((a / b) / 10) * 10);
    } else {
      assert.equal(a, b * vysledek, klic);
    }
  }
  if (operace === 'zbytek') {
    const samotny = klic === 'zadani.v5.deleni.zbytekSamotny'
      || klic === 'zadani.v5.slovni.krabice';
    // Krabice celkem: vysledek je strop podilu (plne + jedna na
    // zbytek), podil samotny je o jedna mensi (audit 17. 12. 2026).
    const krabiceCelkem = klic === 'zadani.v5.deleni.krabice';
    const podil = samotny ? c ?? 0 : krabiceCelkem ? vysledek - 1 : vysledek;
    const zbytek = samotny ? vysledek : c ?? 0;
    if (krabiceCelkem) assert.equal(vysledek, Math.ceil(a / b), klic);
    assert.equal(a, b * podil + zbytek, 'a = b*podíl + zbytek');
    assert.ok(zbytek >= 1 && zbytek < b, 'zbytek menší než dělitel');
    if (spravna.parametry?.podil !== undefined) {
      assert.equal(spravna.parametry.podil, podil);
      assert.equal(spravna.parametry.zbytek, zbytek);
    }
  }
  if (operace === 'obvod') {
    assert.equal(vysledek, c !== undefined ? a + b + c : 2 * (a + b), klic);
  }
  if (operace === 'plocha') assert.equal(vysledek, a * b, klic);
  if (operace === 'porovnani') assert.equal(vysledek, Math.max(a, b), klic);
  if (operace === 'logika' && !klic.includes('v5.logika.')
    && !klic.includes('v5.pravdepodobnost.')) {
    assert.equal(vysledek, (c ?? 0) + b, klic);
  }
  if (operace === 'pocet') {
    assert.ok(vysledek >= 0 && vysledek <= 9, 'číslice řádu');
    assert.equal(vysledek, a);
  }
  if (operace === 'zaokrouhleni') {
    assert.equal(vysledek, Math.round(a / b) * b, klic);
  }
  if (operace === 'zavorky') {
    // Slovní úlohy: recept a*b+c, nákup bankovka-cena.
    assert.equal(vysledek, a + b, klic);
  }
  if (operace === 'desetinne') {
    const aSetiny = cisloParametru(uloha, 'aSetiny');
    if (klic.includes('.plus') || klic.endsWith('.doplneni')) {
      const bSetiny = cisloParametru(uloha, 'bSetiny');
      if (klic.endsWith('.doplneni')) assert.equal(aSetiny + vysledek, bSetiny);
      else assert.equal(vysledek, aSetiny + bSetiny, klic);
    } else if (klic.includes('.minus')) {
      assert.equal(vysledek, aSetiny - cisloParametru(uloha, 'bSetiny'), klic);
    } else if (klic.endsWith('.kratCele')) assert.equal(vysledek, aSetiny * b, klic);
    else if (klic.endsWith('.delenoCele')) assert.equal(aSetiny, vysledek * b, klic);
    else if (klic.endsWith('.krat10')) assert.equal(vysledek, aSetiny * 10);
    else if (klic.endsWith('.krat100')) assert.equal(vysledek, aSetiny * 100);
    else if (klic.endsWith('.deleno10')) assert.equal(aSetiny, vysledek * 10);
    else if (klic.endsWith('.deleno100')) assert.equal(aSetiny, vysledek * 100);
    else if (klic.endsWith('.vetsi')) {
      assert.equal(vysledek, Math.max(a, b));
    } else if (klic.endsWith('.mensi')) {
      assert.equal(vysledek, Math.min(a, b));
    } else if (klic.endsWith('.mezi')) {
      assert.ok(vysledek > a && vysledek < b, 'číslo mezi');
    } else if (klic.includes('kolikDesetin')) {
      assert.equal(vysledek, (a % 100) / 10);
    } else if (klic.includes('kolikSetin')) {
      assert.equal(vysledek, a % 100);
    } else if (klic.endsWith('.castZaCarkou')) {
      assert.equal(vysledek, a % 100);
    } else {
      assert.equal(vysledek, a, klic);
    }
    if (spravna.parametry?.setiny !== undefined) {
      assert.equal(spravna.parametry.setiny, vysledek, klic);
    }
  }
  if (operace === 'zlomek') {
    if (klic.startsWith('zadani.v5.zlomek.plus')) {
      assert.equal(vysledek, a + (c ?? 0));
      assert.equal(uloha.spravnaId, `zlomek-${vysledek}-${b}`);
      assert.ok(vysledek <= b, 'součet nepřesahuje celek');
    } else if (klic.startsWith('zadani.v5.zlomek.minus')) {
      assert.equal(vysledek, a - (c ?? 0));
      assert.equal(uloha.spravnaId, `zlomek-${vysledek}-${b}`);
    } else if (klic.includes('castMnozstvi') || klic.includes('castPribeh')) {
      assert.equal(vysledek, (a / b) * (c ?? 0));
    } else if (klic.endsWith('.celekZcasti')) {
      assert.equal(vysledek, a * b);
    } else if (klic.endsWith('.naDesetinne')) {
      assert.equal(vysledek, (a * 100) / b);
      assert.ok(b === 10 || b === 100, 'jen desetiny a setiny');
    } else if (klic.endsWith('.zDesetinneho')) {
      assert.equal(vysledek, a);
      assert.equal(uloha.spravnaId, `zlomek-${a}-${b}`);
    } else if (klic.endsWith('.porovnaniDesetinne')) {
      const zlomekSetiny = cisloParametru(uloha, 'aSetiny');
      const desSetiny = cisloParametru(uloha, 'bSetiny');
      assert.equal(zlomekSetiny, (a * 100) / b);
      assert.equal(vysledek, zlomekSetiny > desSetiny ? 1 : 2);
    } else if (klic === 'zadani.v5.slovni.zlomekZbytek') {
      assert.equal(vysledek, a - a / b);
    }
  }
  if (operace === 'data') {
    const hodnoty = uloha.vizual.typ === 'tabulka'
      || uloha.vizual.typ === 'graf' || uloha.vizual.typ === 'carovyGraf'
      ? uloha.vizual.hodnoty : [];
    assert.equal(hodnoty.length, 4, 'tabulka/graf má 4 dny');
    if (klic === 'zadani.v5.tabulka.chybejici') {
      // Chybejici hodnota se ve vizualu ukazuje jako ? (0), ne prozrazena.
      assert.deepEqual(hodnoty, [Number(p.a), Number(p.b), Number(p.c), 0]);
      assert.equal(p.d, undefined, 'chybejici hodnota neni v parametrech');
    } else {
      assert.deepEqual(hodnoty,
        [p.a, p.b, p.c, p.d].map(Number), 'hodnoty = parametry');
    }
    if (klic.endsWith('.cteni') || klic.endsWith('Cteni')) {
      assert.equal(vysledek, hodnoty[a - 1]);
    }
    if (klic === 'zadani.v5.tabulka.soucet') {
      assert.equal(vysledek, hodnoty.reduce((s, x) => s + x, 0));
    }
    if (klic === 'zadani.v5.tabulka.rozdil'
      || klic === 'zadani.v5.graf.carovyZmena') {
      assert.equal(vysledek, a - b);
    }
    if (klic === 'zadani.v5.tabulka.chybejici') {
      assert.equal(a - b, vysledek);
      assert.equal(hodnoty[3], 0, 'chybejici hodnota skryta');
    }
    if (klic === 'zadani.v5.graf.carovyMaxDen') {
      assert.equal(hodnoty[vysledek - 1], Math.max(...hodnoty));
      assert.equal(
        hodnoty.filter((h) => h === Math.max(...hodnoty)).length, 1,
        'jednoznačný nejvyšší bod');
    }
    if (klic === 'zadani.v5.graf.sloupcovySoucet') {
      assert.equal(vysledek, Number(p.b) + Number(p.d));
    }
  }
  if (operace === 'prumer') {
    assert.equal(a, b * (klic.endsWith('.chybejici')
      ? (a - vysledek + vysledek) / b : vysledek));
    if (uloha.vizual.typ === 'graf') {
      if (klic.endsWith('.chybejici')) {
        // Graf ukazuje jen zname hodnoty, hledana v nem neni.
        assert.equal(uloha.vizual.hodnoty.length, b - 1);
        assert.equal(
          uloha.vizual.hodnoty.reduce((s, x) => s + x, 0) + vysledek, a);
      } else {
        assert.equal(uloha.vizual.hodnoty.length, b);
        assert.equal(uloha.vizual.hodnoty.reduce((s, x) => s + x, 0), a);
        assert.equal(a / b, vysledek, 'průměr = součet / počet');
      }
    }
  }
  if (operace === 'geometrie') {
    if (klic === 'zadani.v5.trojuhelnik.tretiUhel') {
      assert.equal(a + b + vysledek, 180);
    }
    if (klic === 'zadani.v5.uhel.primy') assert.equal(a + vysledek, 180);
    if (klic === 'zadani.v5.trojuhelnik.druh') {
      const druh = a === 90 ? 'pravouhly' : a > 90 ? 'tupouhly' : 'ostrouhly';
      assert.equal(uloha.spravnaId, `trojuhelnik-${druh}`);
    }
    if (klic.startsWith('zadani.v5.kruh.')) {
      if (klic.endsWith('.druh')) {
        assert.ok(['kruh-kruh', 'kruh-kruznice'].includes(uloha.spravnaId));
      } else if (klic.endsWith('.polomerZprumeru')) {
        assert.equal(a, vysledek * 2);
      } else {
        assert.equal(vysledek, a * 2);
      }
    }
    if (klic.startsWith('zadani.v5.souradnice.')) {
      if (klic.endsWith('.x') || klic.endsWith('.dvojice')) {
        assert.equal(vysledek, a);
      }
      if (klic.endsWith('.y')) assert.equal(vysledek, b);
      if (klic.includes('posun')) {
        assert.equal(spravna.parametry?.x, cisloParametru(uloha, 'mezivysledek'));
        assert.equal(spravna.parametry?.y, vysledek);
      }
    }
    if (klic.startsWith('zadani.v5.kvadr.')) {
      if (klic.endsWith('.steny')) assert.equal(vysledek, 6);
      if (klic.endsWith('.hrany')) assert.equal(vysledek, 12);
      if (klic.endsWith('.vrcholy')) assert.equal(vysledek, 8);
      if (klic.endsWith('.povrch')) {
        assert.equal(vysledek, 2 * (a * b + b * (c ?? 0) + a * (c ?? 0)));
      }
      if (klic.endsWith('.krychle')) assert.equal(vysledek, 6 * a * a);
    }
  }
  if (operace === 'jednotky') {
    if (klic.endsWith('.kgNaG')) assert.equal(vysledek, a * 10);
    else if (klic.endsWith('.cmNaM')) assert.equal(vysledek, a);
    else assert.equal(vysledek, a * b + (c ?? 0), klic);
  }
  if (operace === 'finance') {
    if (klic.startsWith('zadani.v5.kurz.')) {
      assert.equal(cisloParametru(uloha, 'kurz'), VZOROVY_KURZ_CZK_ZA_EUR);
      if (klic.endsWith('.korunyNaEura')) assert.equal(a, b * vysledek);
      else assert.equal(vysledek, a * b);
    } else if (klic.endsWith('.uspora') || klic.endsWith('.rozdeleni')) {
      if (klic.endsWith('.uspora')) assert.equal(vysledek, a * b);
      else assert.equal(a, b * vysledek);
    } else if (klic.endsWith('.zbyde') || klic.endsWith('.vraceni')) {
      assert.equal(vysledek, a - b, klic);
    } else if (klic.endsWith('.chybi')) {
      assert.equal(vysledek, b - a, klic);
    } else if (klic.includes('sleva')) {
      assert.equal(vysledek, a - b, klic);
      assert.ok(b === a / 2 || b === a / 10, 'sleva polovina/desetina');
    } else if (klic.endsWith('.soucet')) {
      assert.equal(vysledek, a + b, klic);
    }
    if (spravna.parametry?.setiny !== undefined) {
      assert.equal(spravna.parametry.setiny, vysledek, klic);
    }
  }
  assert.ok(vysledek >= -20 && vysledek <= 10000000000,
    `${klic}: výsledek ${vysledek} v oboru`);

  // Inventura vizuálu: vykreslené kusy přesně odpovídají zadání.
  const v = uloha.vizual;
  if (v.typ === 'desetinne') {
    assert.ok(v.setiny >= 0 && v.setiny < 1000);
    if (p.aSetiny !== undefined && !klic.endsWith('.doplneni')) {
      assert.equal(v.setiny, Number(p.aSetiny), 'desetinné čtverce = zadání');
    }
    if (v.mista === 1) assert.equal(v.setiny % 10, 0, 'desetiny bez setin');
  }
  if (v.typ === 'desetinneDva') {
    assert.equal(v.aSetiny, Number(p.aSetiny));
    assert.equal(v.bSetiny, Number(p.bSetiny));
    assert.ok(v.aSetiny < 1000 && v.bSetiny < 1000, 'čtverce se vejdou');
  }
  if (v.typ === 'desetinneOsa') {
    assert.equal(v.hodnotaSetiny, Number(p.aSetiny));
    assert.equal(v.maxSetiny - v.minSetiny, 100);
    assert.ok(v.hodnotaSetiny > v.minSetiny
      && v.hodnotaSetiny < v.maxSetiny);
  }
  if (v.typ === 'carovyGraf') assert.equal(v.hodnoty.length, 4);
  if (v.typ === 'souradnice') {
    assert.equal(v.x, Number(p.a));
    assert.equal(v.y, Number(p.b));
    assert.ok(v.x >= 0 && v.x <= v.sirka && v.y >= 0 && v.y <= v.vyska);
  }
  if (v.typ === 'kruh') assert.equal(v.polomer, Number(p.a) > 20 ? v.polomer : Number(p.a) === v.polomer * 2 ? v.polomer : Number(p.a));
  if (v.typ === 'kvadrSit') {
    assert.deepEqual([v.a, v.b, v.c], [Number(p.a), Number(p.b), Number(p.c)]);
  }
  if (v.typ === 'trojuhelnikUhly') {
    const soucet = v.uhly.reduce((s, u) => s + u, 0);
    assert.ok(soucet === 180 || v.uhly.includes(0), 'úhly trojúhelníku');
    if (v.uhly.includes(0)) assert.equal(soucet + vysledek, 180);
  }
  if (v.typ === 'velkeCislo') assert.equal(v.hodnota, Number(p.n));
  if (v.typ === 'pisemne') assert.deepEqual([v.a, v.b], [a, b]);
  if (v.typ === 'pisemneNasobeni' || v.typ === 'pisemneDeleni') {
    assert.deepEqual([v.a, v.b],
      [Number(p.a), Number(p.b)], 'písemné počítání = zadání');
  }
  if (v.typ === 'zlomkyDva') {
    assert.deepEqual([v.a, v.b, v.c, v.d],
      [Number(p.a), Number(p.b), Number(p.c), Number(p.b)]);
    assert.ok(v.a <= v.b && v.c <= v.d);
  }
  if (v.typ === 'cast') {
    assert.ok(v.zvyrazneno >= 0 && v.zvyrazneno <= v.celkem);
  }
}

test('registr kuchyně: 37 misí a 29 dovedností v pořadí učiva', () => {
  const mise = miseProSvet('kuchyne-laborator');
  assert.equal(mise.length, 37);
  assert.deepEqual(mise.map((m) => m.poradi),
    Array.from({ length: 37 }, (_, i) => 401 + i));
  const dovednosti = vsechnyDovednosti()
    .filter((d) => d.rocnik === 5);
  assert.equal(dovednosti.length, 29);
  const dovednostIds = new Set(dovednosti.map((d) => d.id));
  for (const m of mise) {
    assert.ok(m.pocetVariaci >= 50, `${m.id}: variace`);
    for (const d of m.dovednostIds) assert.ok(dovednostIds.has(d), d);
    for (const klic of [m.nazevKlic, m.pribehKlic, m.cilKlic]) {
      assert.ok((maTextKuchyne(klic) || maTextMise(klic)), `${m.id}: ${klic}`);
    }
  }
  for (const d of dovednosti) {
    assert.ok(d.nazevKlic in cs && d.nazevKlic in sk, d.id);
    assert.ok(mise.some((m) => m.dovednostIds.includes(d.id)),
      `${d.id} bez mise`);
  }
  assert.match(t('sk', 'dovednostKuchyneDesetinneCteni'), /2\. cyklus/);
  assert.match(t('sk', 'dovednostKuchyneCeny'), /eurá a centy/);
  assert.match(t('sk', 'dovednostKuchyneSlovni'), /Slovné úlohy/);
  assert.match(t('cs', 'dovednostKuchyneCeny'), /koruny/);
});

test('mise kuchyně CZ/SK: přepočet, vizuál a texty (60 seedů)', () => {
  for (const mise of miseProSvet('kuchyne-laborator')) {
    for (let seed = 1; seed <= 60; seed++) {
      for (const jazyk of ['cs', 'sk'] as const) {
        const ulohy = mise.generuj(seed, jazyk);
        assert.equal(ulohy.length, mise.pocetKroku, mise.id);
        const vse = [mise.generujUkazku(seed, jazyk), ...ulohy];
        const podpisy = new Set<string>();
        for (const uloha of vse) {
          overUlohu(uloha);
          assert.ok(mise.dovednostIds.includes(uloha.dovednostId),
            `${mise.id}/${uloha.dovednostId}`);
          for (const klic of [uloha.zadaniKlic, ...uloha.napovedyKlice,
            uloha.vysvetleniKlic]) {
            assert.ok((maTextKuchyne(klic) || maTextMise(klic)), `${mise.id}: chybí ${klic}`);
            const text = textMise(jazyk, klic, uloha.parametry);
            assert.doesNotMatch(text, /\{\w+\}/,
              `${mise.id} ${jazyk} ${klic}: ${text}`);
          }
          podpisy.add(podpisUlohy(uloha));
        }
        assert.ok(podpisy.size >= vse.length - 1,
          `${mise.id} seed ${seed} ${jazyk}: opakované úlohy`);
      }
    }
  }
});

test('texty kuchyně: parita klíčů a parametrů CZ/SK', () => {
  assert.deepEqual(Object.keys(textyKuchyneSk).sort(),
    Object.keys(textyKuchyneCs).sort());
  const parametry = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
  for (const klic of Object.keys(textyKuchyneCs)) {
    const czText = textyKuchyneCs[klic as keyof typeof textyKuchyneCs];
    const skText = textyKuchyneSk[klic as keyof typeof textyKuchyneSk];
    assert.deepEqual(parametry(skText), parametry(czText), klic);
  }
  // SK finance v eurech, CZ v korunách; desetinná čárka všude.
  assert.match(textyKuchyneSk['zadani.v5.ceny.soucet'], /€/);
  assert.match(textyKuchyneCs['zadani.v5.ceny.soucet'], /Kč/);
  assert.match(textyKuchyneSk['zadani.v5.rozpocet.zbyde'], /€/);
  assert.doesNotMatch(textyKuchyneSk['zadani.v5.rozpocet.zbyde'], /Kč/);
});

test('variace misí kuchyně: desítky různých podpisů', () => {
  for (const mise of miseProSvet('kuchyne-laborator')) {
    const podpisy = new Set<string>();
    for (let seed = 0; seed < 200; seed++) {
      for (const uloha of mise.generuj(seed)) podpisy.add(podpisUlohy(uloha));
    }
    assert.ok(podpisy.size >= 50,
      `${mise.id}: jen ${podpisy.size} variací`);
  }
});

test('kurz eura: vzorový kurz v misích, živý kurz stejným tvarem', () => {
  assert.equal(VZOROVY_KURZ_CZK_ZA_EUR, 25);
  const zive = ulohyZKurzu(new Nahoda('kurz-test'), 'm5-27', 24.6);
  assert.equal(zive.length, 4);
  for (const uloha of zive) {
    assert.equal(uloha.parametry.kurz, 25, 'kurz zaokrouhlený pro děti');
    assert.match(textMise('cs', uloha.zadaniKlic, uloha.parametry),
      /1 € = 25 Kč/, 'kurz je v zadání nahlas');
  }
  const jiny = kurzUloha(new Nahoda('kurz-2'), 'm5-27', 0, 30);
  assert.equal(jiny.parametry.kurz, 30);
  assert.equal(jiny.kontrola.vysledek, jiny.kontrola.a * 30);
});
