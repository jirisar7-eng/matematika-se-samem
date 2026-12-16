import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deserializuj, migruj, PametoveUloziste, nactiStav, ulozStav } from '../src/jadro/uloziste.ts';
import { vychoziStav } from '../src/jadro/vychoziStav.ts';
import { miseProSvet, pocetRegistrovanychMisi } from '../src/mise/index.ts';
import { SVETY } from '../src/svety/svety.ts';

test('stav se ulozi a nacte zpatky', async () => {
  const uloziste = new PametoveUloziste();
  const stav = { ...vychoziStav(), prvniSpusteniHotovo: true };
  await ulozStav(uloziste, stav);
  assert.equal((await nactiStav(uloziste)).prvniSpusteniHotovo, true);
});

test('migrace poskozeneho a stareho stavu nespadne', () => {
  assert.equal(deserializuj('neplatny json').verze, 1);
  const migrovany = migruj({ verze: 0, profily: [], nastaveni: { jazyk: 'sk' } });
  assert.equal(migrovany.verze, 1);
  assert.equal(migrovany.nastaveni.jazyk, 'sk');
  assert.equal(migrovany.nastaveni.zvuk, true);
});

test('registr misi je naplneny prototypem Samova lesa a svetu je pet', () => {
  assert.equal(pocetRegistrovanychMisi(), 9);
  assert.equal(miseProSvet('samuv-les').length, 9);
  assert.deepEqual(miseProSvet('mestecko-obchod'), []);
  assert.equal(SVETY.length, 5);
  assert.deepEqual(SVETY.map((s) => s.rocnik), [1, 2, 3, 4, 5]);
});
