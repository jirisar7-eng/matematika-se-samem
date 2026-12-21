import assert from 'node:assert/strict';
import test from 'node:test';
import { miseProSvet, vsechnyMise } from '../src/mise/index.ts';
import { maTextMise } from '../src/svety/texty.ts';

// Vanocni procvicovani (Jiri 21. 12. 2026): 15 misi, kazdy rocnik
// zari/rijen/listopad, bez duplicit v sade, spravna odpoved prave
// jednou a pozice rovnomerne.
test('vanoce: 15 misi pro rocniky 1-5, texty CZ i SK', () => {
  const vanocni = vsechnyMise().filter((m) => m.id.startsWith('vanoce-'));
  assert.equal(vanocni.length, 15);
  for (let rocnik = 1; rocnik <= 5; rocnik++) {
    assert.equal(miseProSvet(`vanoce-${rocnik}`).length, 3);
  }
  for (const mise of vanocni) {
    assert.ok(maTextMise(mise.nazevKlic), mise.nazevKlic);
    assert.ok(maTextMise(mise.pribehKlic), mise.pribehKlic);
    assert.ok(maTextMise(mise.cilKlic), mise.cilKlic);
  }
});

test('vanoce: zadne duplicity, spravna prave jednou, pozice rovnomerne', () => {
  const pozice = [0, 0, 0, 0];
  let celkem = 0;
  for (const mise of vsechnyMise().filter((m) => m.id.startsWith('vanoce-'))) {
    for (const jazyk of ['cs', 'sk'] as const) {
      for (let seed = 0; seed < 40; seed++) {
        const ulohy = mise.generuj(`vanoce-test-${seed}`, jazyk);
        assert.equal(ulohy.length, 7, mise.id);
        const podpisy = ulohy.map((u) => `${u.zadaniKlic}|${JSON.stringify(u.parametry)}`);
        assert.equal(new Set(podpisy).size, podpisy.length, `${mise.id} ${jazyk} ${seed}`);
        const ukazka = mise.generujUkazku(`vanoce-test-${seed}`, jazyk);
        assert.ok(!podpisy.includes(`${ukazka.zadaniKlic}|${JSON.stringify(ukazka.parametry)}`),
          `ukazka prozrazuje ulohu ${mise.id}`);
        for (const uloha of ulohy) {
          const spravne = uloha.moznosti.filter((m) => m.id === uloha.spravnaId);
          assert.equal(spravne.length, 1, uloha.id);
          pozice[uloha.moznosti.findIndex((m) => m.id === uloha.spravnaId)]++;
          celkem++;
        }
      }
    }
  }
  for (const pocet of pozice) {
    assert.ok(pocet > celkem * 0.15, `pozice ${pozice} z ${celkem}`);
  }
});

test('vanoce: ukazka a prvni uloha maji odlisny klic, souhrn rodici existuje', async () => {
  const { readFile } = await import('node:fs/promises');
  const zdroj = await readFile(new URL('../src/obrazovky/PrubehMise.tsx', import.meta.url), 'utf8');
  // Stejne id ukazky a prvni ulohy vanocni mise nesmi sdilet stav:
  // klic obsahuje fazi a index, jinak se po spravne odpovedi
  // nepřejde na dalsi (Jiri 21. 12. 2026).
  assert.match(zdroj, /key=\{`ukazka-\$\{ukazka\.id\}`\}/);
  assert.match(zdroj, /key=\{`uloha-\$\{index\}-\$\{ulohy\[index\]\.id\}`\}/);
  assert.doesNotMatch(zdroj, /automatickyDalsi=\{false\}/);
  assert.match(zdroj, /souhrnProRodice/);
});
