import { maTextMise, textMise } from '../src/svety/texty.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { novyZaznam } from '../src/jadro/dovednosti.ts';
import { cs, sk, t } from '../src/lokalizace/index.ts';
import {
  doporucenaMise, miseProSvet, pocetRegistrovanychMisi,
  podporaProMisi, vsechnyDovednosti, vsechnyMise, type Uloha,
} from '../src/mise/index.ts';
import { podpisUlohy } from '../src/svety/01-samuv-les/pomocnici.ts';
import { maTextLesa, textLesa, textyLesCs, textyLesSk } from '../src/svety/01-samuv-les/texty.ts';

// Nezávislé přepočítání úlohy z kontrolních dat (ne z generátoru).
function overUlohu(uloha: Uloha, maxOboru: number, miseId = ''): void {
  const { operace, a, b, vysledek } = uloha.kontrola;
  assert.ok(uloha.moznosti.length >= 3 && uloha.moznosti.length <= 4,
    `počet možností ${uloha.moznosti.length}`);
  assert.equal(new Set(uloha.moznosti.map((m) => m.id)).size, uloha.moznosti.length);
  const spravna = uloha.moznosti.find((m) => m.id === uloha.spravnaId);
  assert.ok(spravna, 'správná možnost existuje');

  if (operace === 'pocet' || operace === 'plus') assert.equal(vysledek, a + b);
  if (operace === 'minus') assert.equal(vysledek, a - b);
  if (operace === 'rozklad') {
    assert.equal(uloha.parametry.n, a + b);
    assert.equal(vysledek, b);
  }
  if (operace === 'porovnani') assert.equal(vysledek, Math.max(a, b));
  if (operace === 'tvar') assert.equal(vysledek, a);
  assert.ok(vysledek >= 0 && vysledek <= maxOboru, `výsledek ${vysledek} v oboru`);

  if (spravna.hodnota !== undefined) assert.equal(spravna.hodnota, vysledek);
  if (spravna.tvar !== undefined) assert.equal(spravna.tvar, uloha.kontrola.tvar);
  if (spravna.textKlic !== undefined
    && ['vlevo', 'vpravo', 'stejne'].includes(uloha.spravnaId)) {
    assert.equal(uloha.spravnaId, a > b ? 'vlevo' : b > a ? 'vpravo' : 'stejne');
  }
  for (const moznost of uloha.moznosti) {
    if (moznost.hodnota !== undefined) {
      assert.ok(moznost.hodnota >= 0 && moznost.hodnota <= maxOboru + 5,
        `distraktor ${moznost.hodnota} v oboru 0..${maxOboru + 5}`);
    }
  }

  // Inventura počtu: vykreslené kusy přesně odpovídají zadání.
  // Inventura skupin plati pro puvodni mise; doplnene mise pouzivaji
  // skupiny i pro mince/vzory, kde pocet kusu neni a+b.
  if (uloha.vizual.typ === 'skupiny'
    && !['kudy-lesem', 'kaminky-na-ceste', 'znamenka-na-mytine',
      'chybejici-kaminek', 'lesni-oslava-do-deseti', 'samova-pokladnicka',
      'samuv-den-v-lese', 'merime-a-tridime', 'telesa-a-vzory-v-lese']
      .includes(miseId)) {
    const skupiny = uloha.vizual.skupiny;
    const celkem = skupiny.reduce((s, g) => s + g.pocet, 0);
    const preskrtnuto = skupiny.reduce((s, g) => s + (g.preskrtnuto ?? 0), 0);
    if (operace === 'pocet' || operace === 'plus' || operace === 'rozklad') {
      assert.equal(celkem, a + b, 'počet předmětů = zadání');
      assert.deepEqual(skupiny.map((g) => g.pocet), b === 0 ? [a] : [a, b]);
    }
    if (operace === 'minus') {
      assert.equal(celkem, a);
      assert.equal(preskrtnuto, b);
      assert.equal(celkem - preskrtnuto, vysledek);
    }
    if (operace === 'porovnani') assert.deepEqual(skupiny.map((g) => g.pocet), [a, b]);
  }
  if (uloha.vizual.typ === 'tvary' && operace === 'tvar') {
    assert.equal(
      uloha.vizual.tvary.filter((tvar) => tvar === uloha.kontrola.tvar).length, a,
      'počet hledaných tvarů = zadání',
    );
  }

  // Bez přechodu přes desítku u čísel do 20.
  if (uloha.dovednostId === 'les-cisla-do-20' && operace === 'plus') {
    assert.ok(a > 10 && (a - 10) + b <= 9, `${a} + ${b} bez přechodu`);
  }
  if (uloha.dovednostId === 'les-cisla-do-20' && operace === 'minus') {
    assert.ok(a > 10 && b <= a - 10, `${a} - ${b} bez přechodu`);
  }

  // Texty CZ i SK existují a parametry se dosadí beze zbytku.
  for (const klic of [uloha.zadaniKlic, ...uloha.napovedyKlice, uloha.vysvetleniKlic]) {
    assert.ok((maTextLesa(klic) || maTextMise(klic)), `klíč ${klic} v CZ i SK`);
    for (const jazyk of ['cs', 'sk'] as const) {
      const text = textMise(jazyk, klic, uloha.parametry);
      assert.ok(!text.includes('{'), `${jazyk} ${klic}: ${text}`);
      assert.notEqual(text, klic);
    }
  }
  assert.equal(uloha.napovedyKlice.length, 3);
}

const MAX_OBORU: Record<string, number> = {
  'jablka-do-pet': 5,
  'kosik-do-deseti': 10,
  'ktera-hromadka-vetsi': 10,
  'rozdelime-jablka': 10,
  'pridavame-v-lese': 10,
  'ubirame-v-lese': 10,
  'cesta-k-dvaceti': 20,
  'tvary-v-lese': 9,
  'samuv-pribeh': 20,
  'kudy-lesem': 60, 'kaminky-na-ceste': 60, 'znamenka-na-mytine': 60,
  'chybejici-kaminek': 60, 'lesni-oslava-do-deseti': 10,
  'samova-pokladnicka': 60, 'samuv-den-v-lese': 60,
  'merime-a-tridime': 60, 'telesa-a-vzory-v-lese': 60, 'plus-minus-1': 20,
};

test('registr Samova lesa: 19 misí a 16 dovedností v pořadí učiva', () => {
  assert.equal(pocetRegistrovanychMisi(), 173); // 19+31+34+37+37 svetu 1-5
  const mise = miseProSvet('samuv-les');
  assert.deepEqual(mise.map((m) => m.poradi), Array.from({ length: 19 }, (_, i) => i + 1));
  assert.equal(vsechnyDovednosti().filter((d) => d.rocnik === 1).length, 16);
  const dovednostIds = new Set(vsechnyDovednosti().map((d) => d.id));
  for (const m of mise) {
    assert.ok(m.pocetKroku >= 4 && m.pocetKroku <= 7);
    assert.ok(m.pocetVariaci >= 30, `${m.id} má desítky variací`);
    for (const id of m.dovednostIds) assert.ok(dovednostIds.has(id), id);
    for (const klic of [m.nazevKlic, m.pribehKlic, m.cilKlic]) {
      assert.ok((maTextLesa(klic) || maTextMise(klic)), klic);
    }
  }
  // V6: názvy dovedností jsou lokalizované klíče v CZ i SK.
  for (const d of vsechnyDovednosti()) {
    assert.ok(d.nazevKlic in cs && d.nazevKlic in sk, d.nazevKlic);
  }
  assert.equal(t('cs', 'dovednostScitaniDo10'), 'Sčítání do 10');
  assert.equal(t('sk', 'dovednostScitaniDo10'), 'Sčítanie do 10');
  assert.equal(t('sk', 'dovednostOdcitaniDo10'), 'Odčítanie do 10');
  assert.match(t('sk', 'dovednostCislaDo20'), /Prirodzené čísla/);
});

test('všechny variace (200 seedů × 19 misí) mají ověřenou odpověď a počet', () => {
  for (const mise of miseProSvet('samuv-les')) {
    for (let seed = 0; seed < 200; seed++) {
      const ulohy = mise.generuj(seed);
      assert.equal(ulohy.length, mise.pocetKroku);
      assert.equal(new Set(ulohy.map(podpisUlohy)).size, ulohy.length,
        `${mise.id} seed ${seed}: bez duplicit v misi`);
      for (const uloha of ulohy) overUlohu(uloha, MAX_OBORU[mise.id], mise.id);
    }
    for (let seed = 0; seed < 50; seed++) {
      overUlohu(mise.generujUkazku(seed), MAX_OBORU[mise.id]);
    }
  }
});

test('generátory jsou deterministické a dávají desítky různých variací', () => {
  for (const mise of miseProSvet('samuv-les')) {
    assert.deepEqual(mise.generuj('stejny-seed'), mise.generuj('stejny-seed'));
    const podpisy = new Set<string>();
    for (let seed = 0; seed < 300; seed++) {
      for (const uloha of mise.generuj(seed)) podpisy.add(podpisUlohy(uloha));
    }
    assert.ok(podpisy.size >= 30, `${mise.id}: ${podpisy.size} variací`);
  }
});

test('nula, stejně a výsledek 0 se v misích skutečně objeví', () => {
  const kosik = vsechnyMise().find((m) => m.id === 'kosik-do-deseti')!;
  const porovnani = vsechnyMise().find((m) => m.id === 'ktera-hromadka-vetsi')!;
  const ubirani = vsechnyMise().find((m) => m.id === 'ubirame-v-lese')!;
  for (let seed = 0; seed < 20; seed++) {
    assert.ok(kosik.generuj(seed).some((u) => u.kontrola.vysledek === 0));
    assert.ok(porovnani.generuj(seed).some((u) => u.spravnaId === 'stejne'));
    assert.ok(ubirani.generuj(seed).some((u) => u.kontrola.vysledek === 0));
  }
});

test('lokalizace lesa: shoda klíčů CZ/SK a slovenská terminologie', () => {
  assert.deepEqual(Object.keys(textyLesSk).sort(), Object.keys(textyLesCs).sort());
  const skTexty = Object.values(textyLesSk).join(' ');
  assert.match(skTexty, /Sčítanie/);
  assert.match(skTexty, /Odčítanie/);
  assert.match(skTexty, /Prirodzené čísla/);
  assert.match(skTexty, /štvorec/);
  assert.match(skTexty, /trojuholník/);
});

test('adaptace: doporučená mise, opakování v příběhu a podpora', () => {
  assert.equal(doporucenaMise('samuv-les', {})?.id, 'jablka-do-pet');
  assert.equal(doporucenaMise('mestecko-obchod', {})?.id, 'navrat-do-lesa');

  const zvladnuta = {
    ...novyZaznam('les-pocitani-do-5'), stav: 'zvlada' as const, pokusy: 6, uspesne: 6,
  };
  assert.equal(
    doporucenaMise('samuv-les', { 'les-pocitani-do-5': zvladnuta })?.id,
    'kosik-do-deseti',
  );

  // Dovednost zralá na opakování (3+ dny) se vrací v příběhové misi.
  const stara = {
    ...novyZaznam('les-scitani-do-10', new Date('2026-12-01T00:00:00Z')),
    stav: 'uci-se' as const, pokusy: 3, uspesne: 2,
  };
  assert.equal(
    doporucenaMise('samuv-les', { 'les-scitani-do-10': stara }, new Date('2026-12-10T00:00:00Z'))?.id,
    'plus-minus-1',
  );

  const prvni = vsechnyMise()[0];
  assert.equal(podporaProMisi(prvni, {}), 3);
  assert.equal(podporaProMisi(prvni, { 'les-pocitani-do-5': zvladnuta }), 1);
});
