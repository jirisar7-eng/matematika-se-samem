import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cs, sk, t } from '../src/lokalizace/index.ts';
import { formatujCastku } from '../src/jadro/mena.ts';

test('CZ a SK maji stejne klice textu', () => {
  assert.deepEqual(Object.keys(sk).sort(), Object.keys(cs).sort());
});

test('preklady a meny se lisi podle jazyka', () => {
  assert.equal(t('cs', 'domu'), 'Domů');
  assert.equal(t('sk', 'domu'), 'Domov');
  assert.match(formatujCastku(10, 'CZK', 'cs'), /Kč/);
  assert.match(formatujCastku(10, 'EUR', 'sk'), /€/);
});
