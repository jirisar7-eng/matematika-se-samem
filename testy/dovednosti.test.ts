import { test } from 'node:test';
import assert from 'node:assert/strict';
import { novyZaznam, zaznamenejPokus } from '../src/jadro/dovednosti.ts';
import { doporucenaPodpora, jeZralaNaOpakovani } from '../src/jadro/adaptace.ts';

test('dovednost prochazi stavy nova -> uci se -> zvlada -> jista', () => {
  let z = novyZaznam('d1');
  assert.equal(z.stav, 'nova');
  z = zaznamenejPokus(z, true);
  assert.equal(z.stav, 'uci-se');
  for (let i = 0; i < 4; i++) z = zaznamenejPokus(z, true);
  assert.equal(z.stav, 'zvlada');
  for (let i = 0; i < 5; i++) z = zaznamenejPokus(z, true);
  assert.equal(z.stav, 'jista');
});

test('stav dovednosti viditelne neklesa po chybe', () => {
  let z = novyZaznam('d1');
  for (let i = 0; i < 5; i++) z = zaznamenejPokus(z, true);
  assert.equal(z.stav, 'zvlada');
  z = zaznamenejPokus(z, false);
  assert.equal(z.stav, 'zvlada');
});

test('podpora klesa s jistotou a opakovani zraje po 3 dnech', () => {
  assert.equal(doporucenaPodpora(undefined), 3);
  const z = { ...novyZaznam('d1', new Date('2026-12-01T00:00:00Z')), stav: 'uci-se' as const, pokusy: 2, uspesne: 1 };
  assert.equal(doporucenaPodpora(z), 2);
  assert.equal(jeZralaNaOpakovani(z, new Date('2026-12-05T00:00:00Z')), true);
  assert.equal(jeZralaNaOpakovani(z, new Date('2026-12-02T00:00:00Z')), false);
});
