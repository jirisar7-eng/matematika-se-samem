import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vsechnyMise, type Uloha } from '../src/mise/index.ts';

// Regrese 20. 12. 2026 (foto z tabletu, mise Nakupni den):
// zadani 45 + 33, ale vizual ukazoval jen soucet 78 (7 desitek
// a 8 jednotek). Obrazek musi odpovidat cislum v zadani: u
// scitani/odcitani obe cisla zvlast, ne vysledek. Test prochazi
// vsechny mise CZ/SK pres seedy a hlida shodu vizualu se zadanim.
function hodnotaDesitek(d: { desitky: number; jednotky: number }): number {
  return d.desitky * 10 + d.jednotky;
}

function zkontroluj(uloha: Uloha, kontext: string): void {
  const v = uloha.vizual;
  const k = uloha.kontrola;
  if (v.typ === 'desitky') {
    assert.ok(v.desitky >= 0 && v.desitky <= 10, `${kontext}: desitky mimo rozsah`);
    assert.ok(v.jednotky >= 0 && v.jednotky <= 9, `${kontext}: jednotky mimo rozsah`);
    if (v.druhe) {
      // Obe cisla ze zadani zvlast, presne podle kontroly.
      assert.equal(hodnotaDesitek(v), k.a,
        `${kontext}: prvni cislo vizualu != a (${k.a})`);
      assert.equal(hodnotaDesitek(v.druhe), k.b,
        `${kontext}: druhe cislo vizualu != b (${k.b})`);
      assert.equal(v.operace, k.operace === 'plus' ? 'plus' : 'minus',
        `${kontext}: znamenko vizualu nesedi`);
    } else {
      // Jedno cislo: musi byt cislem ze zadani (a) nebo hledanym
      // cislem z desitek a jednotek, nikdy vysledkem scitani.
      const hodnota = hodnotaDesitek(v);
      assert.ok(
        hodnota === k.a || hodnota === k.vysledek,
        `${kontext}: vizual ${hodnota} neodpovida zadani a=${k.a} vysledek=${k.vysledek}`,
      );
      if (k.operace === 'plus' || k.operace === 'minus') {
        assert.notEqual(hodnota, k.vysledek,
          `${kontext}: vizual ukazuje jen vysledek ${k.vysledek}`);
      }
    }
  }
  if (v.typ === 'stovky') {
    const hodnota = (v.tisice ?? 0) * 1000 + v.stovky * 100
      + v.desitky * 10 + v.jednotky;
    assert.ok(
      hodnota === k.a || hodnota === k.vysledek
        || hodnota === Number(uloha.parametry.n ?? -1),
      `${kontext}: stovky ${hodnota} neodpovidaji zadani`,
    );
  }
  if (v.typ === 'mince' && k.operace === 'mince') {
    const soucet = v.hodnoty.reduce((s, h) => s + h, 0);
    assert.ok(
      soucet === k.a || soucet === k.b || v.hodnoty.length === 1,
      `${kontext}: mince ${v.hodnoty} neodpovidaji zadani`,
    );
  }
}

test('vizual odpovida zadani, ne vysledku (vsechny mise, CZ/SK, 40 seedu)', () => {
  let desitkyDve = 0;
  for (const m of vsechnyMise()) {
    for (const jazyk of ['cs', 'sk'] as const) {
      for (let seed = 0; seed < 40; seed++) {
        const ulohy = [m.generujUkazku(`vizual-${seed}`, jazyk),
          ...m.generuj(`vizual-${seed}`, jazyk)];
        for (const uloha of ulohy) {
          zkontroluj(uloha, `${m.id} ${jazyk} seed ${seed} ${uloha.zadaniKlic}`);
          if (uloha.vizual.typ === 'desitky' && uloha.vizual.druhe) desitkyDve += 1;
        }
      }
    }
  }
  // Dvojciferne scitani/odcitani se skutecne kresli obema cisly.
  assert.ok(desitkyDve > 1000, `malo uloh s obema cisly: ${desitkyDve}`);
});
