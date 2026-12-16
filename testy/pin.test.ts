import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vytvorPinZaznam, overPin, jePlatnyFormatPinu } from '../src/jadro/pin.ts';
import { sha256Hex } from '../src/jadro/sha256.ts';

test('sha256 odpovida znamemu vektoru', () => {
  assert.equal(sha256Hex('abc'),
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
});

test('PIN se uklada jen jako hash se soli a overi se', () => {
  const zaznam = vytvorPinZaznam('1234', 'testovaci-sul');
  assert.notEqual(zaznam.hash, '1234');
  assert.equal(overPin('1234', zaznam), true);
  assert.equal(overPin('9999', zaznam), false);
  assert.equal(overPin('1234', null), false);
});

test('format PINu je 4 az 6 cislic', () => {
  assert.equal(jePlatnyFormatPinu('123'), false);
  assert.equal(jePlatnyFormatPinu('123456'), true);
  assert.equal(jePlatnyFormatPinu('12a4'), false);
});
