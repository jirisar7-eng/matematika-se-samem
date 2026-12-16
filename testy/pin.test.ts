import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vytvorPinZaznam, vytvorSul, overPin, jePlatnyFormatPinu } from '../src/jadro/pin.ts';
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

// Regrese padu APK 0.3.0 (16. 12. 2026): Hermes nema globalThis.crypto,
// PIN zaznam musi vzniknout ze soli od platformniho zdroje (expo-crypto).
test('PIN zaznam vznikne i bez globalThis.crypto', () => {
  const puvodni = globalThis.crypto;
  // @ts-expect-error simulace prostredi React Native bez Web Crypto
  delete globalThis.crypto;
  try {
    const sul = vytvorSul((pocet) => new Uint8Array(pocet).map((_, i) => i * 7 % 256));
    assert.match(sul, /^[0-9a-f]{32}$/);
    const zaznam = vytvorPinZaznam('1234', sul);
    assert.equal(overPin('1234', zaznam), true);
    assert.equal(overPin('0000', zaznam), false);
  } finally {
    globalThis.crypto = puvodni;
  }
});
