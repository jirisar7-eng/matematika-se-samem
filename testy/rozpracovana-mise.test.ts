import assert from 'node:assert/strict';
import test from 'node:test';
import {
  jeRozpracovana, postupProMisi, prvniNedokoncenyIndex, ulozPostupMise,
} from '../src/jadro/rozpracovanaMise.ts';
import { deserializuj, serializuj } from '../src/jadro/uloziste.ts';
import { vychoziStav } from '../src/jadro/vychoziStav.ts';
import { vytvorZalohu, obnovZeZalohy } from '../src/jadro/zaloha.ts';
import type { RozpracovanaMise } from '../src/jadro/typy.ts';

// Jiri 20. 12. 2026: „Chybi moznost pokracovat.“ Rozehrana mise se
// uklada (postup, uloha, odpovedi), po dokonceni se postup maze.

const postup: RozpracovanaMise = {
  miseId: 'navrat-do-lesa',
  svetId: 'mestecko-brana',
  seed: 'mestecko-brana-123',
  faze: 'uloha',
  index: 2,
  odpovedi: { '0': 'a', '1': 'b', '2': 'x' },
  aktualizovano: '2026-12-20T12:16:00.000Z',
};

test('postup se ulozi, najde pro misi a po dokonceni smaze', () => {
  const zaklad = vychoziStav();
  const sPostupem = ulozPostupMise(zaklad, 'profil-1', postup);
  assert.equal(postupProMisi(sPostupem, 'profil-1', 'navrat-do-lesa')?.index, 2);
  assert.equal(postupProMisi(sPostupem, 'profil-1', 'jina-mise'), null);
  assert.equal(postupProMisi(sPostupem, 'profil-2', 'navrat-do-lesa'), null);
  assert.equal(postupProMisi(sPostupem, null, 'navrat-do-lesa'), null);
  const poDokonceni = ulozPostupMise(sPostupem, 'profil-1', null);
  assert.equal(postupProMisi(poDokonceni, 'profil-1', 'navrat-do-lesa'), null);
  assert.deepEqual(poDokonceni.rozpracovaneMise, {});
});

test('jen ukazka bez odpovedi neni rozehrana mise', () => {
  assert.equal(jeRozpracovana(null), false);
  assert.equal(jeRozpracovana({ ...postup, faze: 'ukazka', index: 0, odpovedi: {} }), false);
  assert.equal(jeRozpracovana(postup), true);
});

test('pokracovani vede na prvni nedokoncenu ulohu', () => {
  const spravne = ['a', 'b', 'c', 'd'];
  assert.equal(prvniNedokoncenyIndex(4, {}, spravne), 0);
  assert.equal(prvniNedokoncenyIndex(4, { '0': 'a', '1': 'x' }, spravne), 1);
  assert.equal(prvniNedokoncenyIndex(4, { '0': 'a', '1': 'b', '2': 'c' }, spravne), 3);
  assert.equal(
    prvniNedokoncenyIndex(4, { '0': 'a', '1': 'b', '2': 'c', '3': 'd' }, spravne), -1);
});

test('postup prezije ulozeni a nacteni stavu', () => {
  const stav = ulozPostupMise(vychoziStav(), 'profil-1', postup);
  const nacteny = deserializuj(serializuj(stav));
  assert.deepEqual(nacteny.rozpracovaneMise['profil-1'], postup);
});

test('poskozeny postup se pri migraci zahodi, platny zustava', () => {
  const surovy = {
    ...vychoziStav(),
    rozpracovaneMise: {
      'profil-1': postup,
      'profil-2': { miseId: 42, faze: 'nesmysl' },
      'profil-3': { ...postup, index: -5 },
      'profil-4': { ...postup, odpovedi: { '0': 'a', spatny: 'b', '99': 'c' } },
    },
  };
  const nacteny = deserializuj(JSON.stringify(surovy));
  assert.deepEqual(nacteny.rozpracovaneMise['profil-1'], postup);
  assert.equal(nacteny.rozpracovaneMise['profil-2'], undefined);
  assert.equal(nacteny.rozpracovaneMise['profil-3'], undefined);
  assert.deepEqual(nacteny.rozpracovaneMise['profil-4'].odpovedi, { '0': 'a', '99': 'c' });
});

test('stary stav bez postupu se migruje s prazdnym zaznamem', () => {
  const stary = { ...vychoziStav() } as Record<string, unknown>;
  delete stary.rozpracovaneMise;
  assert.deepEqual(deserializuj(JSON.stringify(stary)).rozpracovaneMise, {});
});

test('postup je soucasti zalohy bez PINu', () => {
  const stav = {
    ...ulozPostupMise(vychoziStav(), 'profil-1', postup),
    pin: { sul: 's', hash: 'h' },
    prvniSpusteniHotovo: true,
    profily: [{ id: 'profil-1', jmeno: 'Test', rocnik: 2 as const, vytvoreno: '' }],
    aktivniProfilId: 'profil-1',
  };
  const zaloha = vytvorZalohu(stav);
  assert.deepEqual(zaloha.data.rozpracovaneMise['profil-1'], postup);
  const obnoveny = obnovZeZalohy(JSON.stringify(zaloha), stav);
  assert.deepEqual(obnoveny.rozpracovaneMise['profil-1'], postup);
});
