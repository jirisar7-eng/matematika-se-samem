import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deserializuj, migruj, PametoveUloziste, nactiStav, ulozStav } from '../src/jadro/uloziste.ts';
import { vychoziStav } from '../src/jadro/vychoziStav.ts';
import { miseProSvet, pocetRegistrovanychMisi } from '../src/mise/index.ts';
import { SVETY } from '../src/svety/svety.ts';

test('stav se ulozi a nacte zpatky', async () => {
  const uloziste = new PametoveUloziste();
  // Realny stav po prvnim spusteni: PIN i profil (invariant bloku 2).
  const stav = {
    ...vychoziStav(),
    prvniSpusteniHotovo: true,
    pin: { sul: 'sul', hash: 'hash' },
    profily: [{ id: 'p1', jmeno: 'Jirik', rocnik: 1 as const, vytvoreno: '' }],
    aktivniProfilId: 'p1',
  };
  await ulozStav(uloziste, stav);
  const nacteny = await nactiStav(uloziste);
  assert.equal(nacteny.prvniSpusteniHotovo, true);
  assert.equal(nacteny.profily[0].jmeno, 'Jirik');
});

test('migrace poskozeneho a stareho stavu nespadne', () => {
  assert.equal(deserializuj('neplatny json').verze, 1);
  const migrovany = migruj({ verze: 0, profily: [], nastaveni: { jazyk: 'sk' } });
  assert.equal(migrovany.verze, 1);
  assert.equal(migrovany.nastaveni.jazyk, 'sk');
  assert.equal(migrovany.nastaveni.zvuk, true);
});

test('registr misi je naplneny a svetu je sedmnact (3-4 na rocnik)', () => {
  assert.equal(pocetRegistrovanychMisi(), 158);
  assert.equal(miseProSvet('samuv-les').length, 19);
  assert.equal(miseProSvet('mestecko-obchod').length, 31);
  assert.equal(SVETY.length, 17);
  assert.deepEqual([1, 2, 3, 4, 5].map((r) => SVETY.filter((s) => s.rocnik === r).length), [3, 4, 3, 3, 4]);
});
