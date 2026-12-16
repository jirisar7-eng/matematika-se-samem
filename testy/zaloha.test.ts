import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vytvorPinZaznam } from '../src/jadro/pin.ts';
import { pridejProfil, vytvorProfil } from '../src/jadro/profily.ts';
import { vychoziStav } from '../src/jadro/vychoziStav.ts';
import { exportujZalohu, obnovZeZalohy } from '../src/jadro/zaloha.ts';

test('zaloha neobsahuje PIN, hash ani sul', () => {
  const stav = { ...vychoziStav(), pin: vytvorPinZaznam('4321', 'tajna-sul') };
  const text = exportujZalohu(stav);
  assert.equal(text.includes('4321'), false);
  assert.equal(text.includes('tajna-sul'), false);
  assert.equal(text.includes(stav.pin.hash), false);
});

test('obnova zachova soucasny PIN zarizeni a obnovi profily', () => {
  const puvodni = pridejProfil(
    { ...vychoziStav(), prvniSpusteniHotovo: true },
    vytvorProfil('Jirik', 3),
  );
  const soucasny = { ...vychoziStav(), pin: vytvorPinZaznam('1111', 'sul-zarizeni') };
  const obnoveny = obnovZeZalohy(exportujZalohu(puvodni), soucasny);
  assert.equal(obnoveny.profily.length, 1);
  assert.equal(obnoveny.profily[0].jmeno, 'Jirik');
  assert.deepEqual(obnoveny.pin, soucasny.pin);
});

test('cizi format zalohy se odmitne', () => {
  assert.throws(() => obnovZeZalohy('{"format":"jiny"}', vychoziStav()));
});
