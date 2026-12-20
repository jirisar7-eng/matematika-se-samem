import { test } from 'node:test';
import assert from 'node:assert/strict';
import { misePodleId, type Uloha } from '../src/mise/index.ts';
import { textLesa, textyLesCs, textyLesSk } from '../src/svety/01-samuv-les/texty.ts';

// Regrese z auditu vysledku 1. tridy 17. 12. 2026 (Samuv les):
// 1. penize "Staci/Nestaci/Je to presne" - pri presne castce
//    platily dve moznosti zaroven,
// 2. "Ktere cislo je vetsi?" - distraktor byval vetsi nez vetsi
//    z oznacenych cisel na ose,
// 3. vzor tvaru AABAA slo cist i jako periodu 4 s jinym
//    pokracovanim v moznostech,
// 4. souhrnna oslava: text mluvil o jablkach, kreslily se sisky,
// 5. mereni "o kolik dilku" bez popisku dilku ve vizualu.
// Kazdy test prochazi vice seedu v CZ i SK a odpoved prepocitava
// z parametru/vizualu, ne z generatoru.

const SEEDU = 300;

function ulohyMise(id: string): Uloha[] {
  const mise = misePodleId(id);
  assert.ok(mise, `mise ${id} existuje`);
  const ulohy: Uloha[] = [];
  for (const jazyk of ['cs', 'sk'] as const) {
    for (let seed = 0; seed < SEEDU; seed++) {
      ulohy.push(...mise.generuj(seed, jazyk));
    }
  }
  return ulohy;
}

function cisloParametru(uloha: Uloha, klic: string): number {
  const hodnota = Number(uloha.parametry[klic]);
  assert.ok(Number.isFinite(hodnota), `${uloha.zadaniKlic}: parametr ${klic}`);
  return hodnota;
}

test('penize: vic/min/presne se vylucuji, prave jedna moznost sedi', () => {
  const ulohy = ulohyMise('samova-pokladnicka')
    .filter((u) => u.zadaniKlic === 'zadani.lesD.penize.staci');
  assert.ok(ulohy.length >= SEEDU, 'uloha se v seedech objevuje');
  const vysledky = new Set<string>();
  for (const uloha of ulohy) {
    const a = cisloParametru(uloha, 'a');
    const n = cisloParametru(uloha, 'n');
    assert.equal(uloha.vizual.typ, 'mince');
    if (uloha.vizual.typ === 'mince') {
      assert.equal(
        uloha.vizual.hodnoty.reduce((s, h) => s + h, 0), a,
        'soucet nakreslenych minci = Samova castka',
      );
    }
    assert.deepEqual(
      uloha.moznosti.map((m) => m.id).sort(), ['min', 'presne', 'vic'],
    );
    // Semanticky spravne moznosti podle vyznamu slov: vic znamena
    // a > n, min a < n, presne a === n. Musi byt prave jedna.
    const semantickySpravne = uloha.moznosti
      .map((m) => m.id)
      .filter((id) => (id === 'vic' && a > n)
        || (id === 'min' && a < n)
        || (id === 'presne' && a === n));
    assert.deepEqual(semantickySpravne, [uloha.spravnaId],
      `a=${a} n=${n}: prave jedna spravna moznost`);
    vysledky.add(uloha.spravnaId);
  }
  assert.deepEqual([...vysledky].sort(), ['min', 'presne', 'vic'],
    'vsechny tri pripady vcetne presne castky se objevi');

  assert.match(
    textLesa('cs', 'zadani.lesD.penize.staci', { n: 5 }),
    /víc, míň, nebo přesně/,
  );
  assert.match(
    textLesa('sk', 'zadani.lesD.penize.staci', { n: 5 }),
    /viac, menej, alebo presne/,
  );
  assert.deepEqual(
    ['moznost.lesD.vic', 'moznost.lesD.min', 'moznost.lesD.presne']
      .map((klic) => textyLesCs[klic as keyof typeof textyLesCs]),
    ['Víc', 'Míň', 'Přesně'],
  );
  assert.deepEqual(
    ['moznost.lesD.vic', 'moznost.lesD.min', 'moznost.lesD.presne']
      .map((klic) => textyLesSk[klic as keyof typeof textyLesSk]),
    ['Viac', 'Menej', 'Presne'],
  );
});

test('cesta k dvaceti: vetsi z oznacenych cisel, ne z moznosti', () => {
  const ulohy = ulohyMise('cesta-k-dvaceti')
    .filter((u) => u.zadaniKlic === 'zadani.m7.vetsi');
  assert.ok(ulohy.length >= SEEDU, 'uloha se v seedech objevuje');
  let distraktorVetsiNezOznacene = 0;
  for (const uloha of ulohy) {
    assert.equal(uloha.vizual.typ, 'osa');
    if (uloha.vizual.typ !== 'osa') continue;
    const oznacene = uloha.vizual.oznacene;
    assert.equal(oznacene.length, 2);
    assert.notEqual(oznacene[0], oznacene[1]);
    assert.deepEqual(
      [...oznacene].sort((x, y) => x - y),
      [cisloParametru(uloha, 'a'), cisloParametru(uloha, 'b')]
        .sort((x, y) => x - y),
      'oznacena cisla jsou ta ze zadani',
    );
    const spravna = uloha.moznosti.find((m) => m.id === uloha.spravnaId);
    assert.equal(spravna?.hodnota, Math.max(...oznacene),
      'spravna odpoved je vetsi z oznacenych');
    assert.ok(
      uloha.moznosti.some((m) => m.hodnota === Math.min(...oznacene)),
      'mensi z oznacenych je mezi moznostmi',
    );
    if (uloha.moznosti.some(
      (m) => (m.hodnota ?? 0) > Math.max(...oznacene),
    )) {
      distraktorVetsiNezOznacene += 1;
    }
  }
  // Puvodni nalez auditu se v datech dal vyskytuje; jednoznacnost
  // ted drzi text "z oznacenych cisel", ne absence distraktoru.
  assert.ok(distraktorVetsiNezOznacene > 0,
    'scenar s vetsim neoznacenym distraktorem je pokryty');
  assert.match(textLesa('cs', 'zadani.m7.vetsi'), /z označených čísel/);
  assert.match(textLesa('sk', 'zadani.m7.vetsi'), /z označených čísel/);
});

// Rada je jednoznacna, kdyz zadna perioda kratsi nez rada, se
// kterou je rada slucitelna, nepokracuje jinou z nabizenych
// moznosti nez spravnou.
function overJednoznacnyVzor(
  rada: string[], moznosti: string[], spravna: string,
): void {
  for (let perioda = 1; perioda < rada.length; perioda++) {
    const slucitelna = rada.every(
      (prvek, i) => i < perioda || prvek === rada[i - perioda],
    );
    if (!slucitelna) continue;
    const pokracovani = rada[rada.length - perioda];
    assert.ok(
      pokracovani === spravna || !moznosti.includes(pokracovani),
      `rada ${rada.join('')} perioda ${perioda} pokracuje `
      + `${pokracovani}, spravne je ${spravna}`,
    );
  }
}

test('vzory tvaru: dve cele periody, zadna jina perioda v moznostech', () => {
  const ulohy = ulohyMise('telesa-a-vzory-v-lese');
  const tvary = ulohy.filter(
    (u) => u.zadaniKlic === 'zadani.lesD.telesa.vzorTvaru',
  );
  assert.ok(tvary.length >= SEEDU, 'vzor tvaru se v seedech objevuje');
  const druhyVzoru = new Set<string>();
  for (const uloha of tvary) {
    assert.equal(uloha.vizual.typ, 'tvary');
    if (uloha.vizual.typ !== 'tvary') continue;
    const rada = uloha.vizual.tvary;
    assert.equal(rada.length, 6, 'dve cele periody po trech');
    assert.deepEqual(rada.slice(3), rada.slice(0, 3),
      'druha perioda opakuje prvni');
    const [x, y, z] = rada;
    if (x !== y && y !== z && x !== z) druhyVzoru.add('ABCABC');
    else if (x === y && x !== z) druhyVzoru.add('AABAAB');
    else assert.fail(`neocekavany vzor ${rada.join(',')}`);
    const spravna = uloha.moznosti.find((m) => m.id === uloha.spravnaId);
    assert.equal(spravna?.tvar, x, 'dal zacina opakovani znovu');
    overJednoznacnyVzor(
      rada,
      uloha.moznosti.map((m) => m.tvar ?? ''),
      spravna?.tvar ?? '',
    );
  }
  assert.deepEqual([...druhyVzoru].sort(), ['AABAAB', 'ABCABC'],
    'oba druhy vzoru se objevi');

  // Stejne pravidlo pro vzor teles (ABABA).
  const telesa = ulohy.filter(
    (u) => u.zadaniKlic === 'zadani.lesD.telesa.vzor',
  );
  assert.ok(telesa.length >= SEEDU, 'vzor teles se v seedech objevuje');
  for (const uloha of telesa) {
    assert.equal(uloha.vizual.typ, 'telesa');
    if (uloha.vizual.typ !== 'telesa') continue;
    const spravna = uloha.moznosti.find((m) => m.id === uloha.spravnaId);
    overJednoznacnyVzor(
      uloha.vizual.telesa,
      uloha.moznosti.map((m) => m.teleso ?? ''),
      spravna?.teleso ?? '',
    );
  }
});

test('lesni oslava: kresleny predmet odpovida predmetu v textu', () => {
  // Povolené druhy podle toho, o cem mluvi text zadani CZ i SK:
  // plus/minus jablka, rozklad houby, obecne "dobroty" jen
  // jablka nebo houby.
  const povolene: Record<string, string[]> = {
    'zadani.lesD.souhrn.plus': ['jablko'],
    'zadani.lesD.souhrn.minus': ['jablko'],
    'zadani.lesD.souhrn.rozklad': ['houba'],
    'zadani.lesD.souhrn.porovnani': ['jablko', 'houba'],
    'zadani.lesD.souhrn.oKolik': ['jablko', 'houba'],
  };
  assert.match(textLesa('cs', 'zadani.lesD.souhrn.plus', { a: 2, b: 1 }), /jabl/);
  assert.match(textLesa('sk', 'zadani.lesD.souhrn.plus', { a: 2, b: 1 }), /jabl/);
  assert.match(textLesa('cs', 'zadani.lesD.souhrn.rozklad', { n: 5, a: 2 }), /hub/);
  assert.match(textLesa('sk', 'zadani.lesD.souhrn.rozklad', { n: 5, a: 2 }), /h[úu]b/);

  const videna = new Set<string>();
  for (const uloha of ulohyMise('lesni-oslava-do-deseti')) {
    videna.add(uloha.zadaniKlic);
    if (uloha.zadaniKlic === 'zadani.lesD.souhrn.doDeseti') {
      assert.equal(uloha.vizual.typ, 'osa', 'doplneni do deseti je na ose');
      continue;
    }
    const druhy = povolene[uloha.zadaniKlic];
    assert.ok(druhy, `neznamy slot souhrnu ${uloha.zadaniKlic}`);
    assert.equal(uloha.vizual.typ, 'skupiny');
    if (uloha.vizual.typ !== 'skupiny') continue;
    for (const skupina of uloha.vizual.skupiny) {
      assert.ok(druhy.includes(skupina.predmet),
        `${uloha.zadaniKlic}: kresli se ${skupina.predmet}, `
        + `text dovoluje ${druhy.join('/')}`);
    }
    const a = cisloParametru(uloha, 'a');
    const b = cisloParametru(uloha, 'b');
    if (uloha.zadaniKlic === 'zadani.lesD.souhrn.minus') {
      assert.deepEqual(
        uloha.vizual.skupiny.map((s) => [s.pocet, s.preskrtnuto ?? 0]),
        [[a, b]],
      );
    } else {
      assert.deepEqual(
        uloha.vizual.skupiny.map((s) => s.pocet), [a, b],
        `${uloha.zadaniKlic}: pocty skupin podle zadani`,
      );
    }
  }
  assert.deepEqual([...videna].sort(), [
    'zadani.lesD.souhrn.doDeseti',
    'zadani.lesD.souhrn.minus',
    'zadani.lesD.souhrn.oKolik',
    'zadani.lesD.souhrn.plus',
    'zadani.lesD.souhrn.porovnani',
    'zadani.lesD.souhrn.rozklad',
  ], 'vsechny sloty souhrnu pokryte');
});

test('merime a tridime: pasky maji zapnute popisky dilku', () => {
  const ulohy = ulohyMise('merime-a-tridime');
  for (const klic of [
    'zadani.lesD.mereni.delsi', 'zadani.lesD.mereni.oKolik',
  ]) {
    const vybrane = ulohy.filter((u) => u.zadaniKlic === klic);
    assert.ok(vybrane.length >= SEEDU, `${klic} se v seedech objevuje`);
    for (const uloha of vybrane) {
      const a = cisloParametru(uloha, 'a');
      const b = cisloParametru(uloha, 'b');
      assert.equal(uloha.vizual.typ, 'usecky');
      if (uloha.vizual.typ !== 'usecky') continue;
      assert.deepEqual(uloha.vizual.delky, [a, b]);
      // Komponenta Usecky pri popisky=true kresli cisla dilku
      // 1..delka pod kazdym paskem, takze dilky z textu a
      // napovedy jsou skutecne videt a jdou spocitat.
      assert.equal(uloha.vizual.popisky, true,
        `${klic}: popisky dilku zapnute`);
      if (klic === 'zadani.lesD.mereni.oKolik') {
        assert.ok(a > b, 'horni pasek je delsi');
        assert.equal(cisloParametru(uloha, 'vysledek'), a - b);
      } else {
        assert.equal(
          uloha.spravnaId,
          a > b ? 'nahore' : b > a ? 'dole' : 'stejne',
        );
      }
    }
  }
  // Kroky popisky nemaji: komponenta k nim pise "cm", coz by
  // u kroku nesedelo; cisla kroku nese primo text zadani.
  const kroky = ulohy.filter(
    (u) => u.zadaniKlic === 'zadani.lesD.mereni.kroky',
  );
  assert.ok(kroky.length >= SEEDU, 'kroky se v seedech objevuji');
  for (const uloha of kroky) {
    assert.equal(uloha.vizual.typ, 'usecky');
    if (uloha.vizual.typ === 'usecky') {
      assert.notEqual(uloha.vizual.popisky, true);
    }
  }
  assert.match(
    textLesa('cs', 'zadani.lesD.mereni.oKolik'), /dílků/,
  );
  assert.match(
    textLesa('sk', 'zadani.lesD.mereni.oKolik'), /dielikov/,
  );
});

test('tabulka dohromady: soucet i moznosti v oboru 1. tridy do 20', () => {
  const ulohy = ulohyMise('merime-a-tridime')
    .filter((u) => u.zadaniKlic === 'zadani.lesD.mereni.tabulkaDohromady');
  assert.ok(ulohy.length >= SEEDU, 'uloha se v seedech objevuje');
  for (const uloha of ulohy) {
    const soucet = ['a', 'b', 'c']
      .reduce((s, k) => s + cisloParametru(uloha, k), 0);
    assert.equal(cisloParametru(uloha, 'vysledek'), soucet);
    assert.ok(soucet <= 20, `soucet ${soucet} <= 20`);
    for (const m of uloha.moznosti) {
      assert.ok(Number(m.id.replace('cislo-', '')) <= 20, `moznost ${m.id} <= 20`);
    }
  }
});
