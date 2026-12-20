import assert from 'node:assert/strict';
import test from 'node:test';
import { vsechnyMise } from '../src/mise/index.ts';
import { odpovediVJedneRade } from '../src/design/rozlozeni.ts';

// Jiri 20. 12. 2026: znamenka < = > musi byt v jedne rade a
// spravna odpoved nesmi byt skoro porad vpravo.
test('kratke odpovedi patri do jedne rady, dlouhe do mrizky', () => {
  assert.equal(odpovediVJedneRade(['=', '>', '<']), true);
  assert.equal(odpovediVJedneRade(['77', '79', '78']), true);
  assert.equal(odpovediVJedneRade(['Ano', 'Ne']), true);
  assert.equal(odpovediVJedneRade(['1/2', '1/3', '1/4', '1/5']), true);
  assert.equal(odpovediVJedneRade(['Vlevo', 'Vpravo', 'Stejně']), true);
  assert.equal(odpovediVJedneRade(['čtverec', 'obdélník', 'trojúhelník']), false);
  assert.equal(odpovediVJedneRade(['obrazek-dlouhy', 'obrazek-dlouhy']), false);
});

test('pozice spravne odpovedi jsou rovnomerne ve vsech misich', () => {
  const podlePoctu = new Map<number, number[]>();
  for (const mise of vsechnyMise()) {
    for (let s = 0; s < 40; s++) {
      const ulohy = [mise.generujUkazku(`seed-${s}`), ...mise.generuj(`seed-${s}`)];
      for (const uloha of ulohy) {
        const n = uloha.moznosti.length;
        const i = uloha.moznosti.findIndex((m) => m.id === uloha.spravnaId);
        assert.ok(i >= 0, `${mise.id}: spravna odpoved chybi`);
        if (!podlePoctu.has(n)) podlePoctu.set(n, Array(n).fill(0));
        podlePoctu.get(n)![i]++;
      }
    }
  }
  for (const [n, pozice] of podlePoctu) {
    const celkem = pozice.reduce((a, b) => a + b, 0);
    for (const pocet of pozice) {
      const podil = pocet / celkem;
      assert.ok(Math.abs(podil - 1 / n) < 0.03,
        `${n} moznosti: podil ${podil.toFixed(3)} neni rovnomerny (${pozice})`);
    }
  }
});

test('znamenka nemaji pevne poradi', () => {
  const poradi = new Set<string>();
  for (const mise of vsechnyMise()) {
    for (let s = 0; s < 40; s++) {
      for (const uloha of [mise.generujUkazku(`seed-${s}`), ...mise.generuj(`seed-${s}`)]) {
        if (uloha.moznosti.every((m) => m.id.startsWith('znamenko-'))) {
          poradi.add(uloha.moznosti.map((m) => m.id).join(','));
        }
      }
    }
  }
  assert.ok(poradi.size >= 4, `poradi znamenek: ${[...poradi]}`);
});
