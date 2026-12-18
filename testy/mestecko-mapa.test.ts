import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../src/mise/index.ts';
import { miseProSvet } from '../src/mise/typy.ts';
import {
  BUDOVY_MESTECKA, postupMestecka, stavBudov,
} from '../src/svety/02-mestecko-a-obchod/budovy.ts';
import { cs, sk } from '../src/lokalizace/index.ts';
import type { Odmena } from '../src/jadro/typy.ts';

const mise = miseProSvet('mestecko-obchod');
const odmena = (index: number): Odmena => ({
  id: mise[index].odmenaId, druh: 'nalepka', ziskano: '2026-12-17T12:00:00.000Z',
});

test('mestecko: 9 budov pokryva vsech 31 misi prave jednou a v poradi', () => {
  assert.equal(mise.length, 31);
  assert.equal(BUDOVY_MESTECKA.length, 9);
  assert.deepEqual(
    BUDOVY_MESTECKA.flatMap((b) => b.poradiMisi),
    Array.from({ length: 31 }, (_, i) => i + 1));
  for (const budova of BUDOVY_MESTECKA) {
    assert.ok(cs[budova.nazevKlic as keyof typeof cs].length > 3);
    assert.ok(sk[budova.nazevKlic as keyof typeof sk].length > 3);
  }
});

test('mestecko: kazda hotova mise zvedne stupen opravy budovy', () => {
  assert.deepEqual(stavBudov(mise, []).map((b) => b.stupen),
    [0, 0, 0, 0, 0, 0, 0, 0, 0]);
  assert.equal(stavBudov(mise, [odmena(0)])[0].stupen, 1);
  assert.equal(stavBudov(mise, [odmena(0), odmena(1)])[0].stupen, 2);
  const tri = stavBudov(mise, [odmena(0), odmena(1), odmena(2)]);
  assert.equal(tri[0].stupen, 3);
  assert.equal(tri[0].dalsiMise, null);
  assert.equal(tri[1].dalsiMise?.id, mise[3].id);
});

test('mestecko: oprava se neztraci duplicitou ani misi mimo poradi', () => {
  const stav = stavBudov(mise, [odmena(2), odmena(2), odmena(29)]);
  assert.equal(stav[0].stupen, 1);
  assert.equal(stav[0].dalsiMise?.id, mise[0].id);
  assert.equal(stav[8].stupen, 1);
  assert.deepEqual(postupMestecka(mise, [odmena(0), odmena(1), odmena(2)]),
    { hotovo: 3, celkem: 31, opravenychBudov: 1 });
});

test('mestecko scena: kazda budova ma pozici a 4 obrazky ve scene', async () => {
  const { readFileSync, existsSync } = await import('node:fs');
  const zdroj = readFileSync(
    new URL('../src/svety/02-mestecko-a-obchod/obrazkyBudov.ts', import.meta.url), 'utf8');
  assert.ok(zdroj.includes('mestecko-scena/pozadi.webp'));
  for (const budova of BUDOVY_MESTECKA) {
    assert.ok(zdroj.includes(`'${budova.id}': { x:`), budova.id);
    for (let stupen = 0; stupen < 4; stupen++) {
      const soubor = new URL(
        `../assets/mestecko-scena/${String(BUDOVY_MESTECKA.indexOf(budova) + 1).padStart(2, '0')}-${budova.id}-${stupen}.webp`,
        import.meta.url);
      assert.ok(existsSync(soubor), soubor.pathname);
    }
  }
});
