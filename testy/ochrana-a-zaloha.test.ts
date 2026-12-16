import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  VYCHOZI_OCHRANA_PINU, jePinZamceny, prodlevaPoPokusech,
  zaznamenejNeuspesnyPin, zbyvaZamceniSekund,
} from '../src/jadro/pinOchrana.ts';
import { vytvorPinZaznam } from '../src/jadro/pin.ts';
import { ChybaZalohy, exportujZalohu, obnovZeZalohy } from '../src/jadro/zaloha.ts';
import { vychoziStav } from '../src/jadro/vychoziStav.ts';
import { bajtyNaBase64, vytvorWavBajty } from '../src/zvuk/tony.ts';

test('ochrana PINu: prodleva az po 3 pokusech, roste a ma strop', () => {
  assert.equal(prodlevaPoPokusech(2), 0);
  assert.equal(prodlevaPoPokusech(3), 30);
  assert.equal(prodlevaPoPokusech(4), 60);
  assert.equal(prodlevaPoPokusech(20), 300);
  let ochrana = { ...VYCHOZI_OCHRANA_PINU };
  const ted = 1_000_000;
  ochrana = zaznamenejNeuspesnyPin(ochrana, ted);
  ochrana = zaznamenejNeuspesnyPin(ochrana, ted);
  assert.equal(jePinZamceny(ochrana, ted), false);
  ochrana = zaznamenejNeuspesnyPin(ochrana, ted);
  assert.equal(jePinZamceny(ochrana, ted), true);
  assert.equal(zbyvaZamceniSekund(ochrana, ted), 30);
  assert.equal(jePinZamceny(ochrana, ted + 31_000), false);
});

test('poskozena zaloha se odmitne bez padu a PIN zustane', () => {
  const soucasny = {
    ...vychoziStav(),
    pin: vytvorPinZaznam('1234', 'sul-zarizeni'),
    pinOchrana: { neuspesnePokusy: 3, zamcenoDo: 999 },
  };
  const spatne = [
    'tohle neni json',
    '{"format":"jiny"}',
    JSON.stringify({ format: 'matematika-se-samem-zaloha', verze: 2, exportovano: 'x', data: {} }),
    JSON.stringify({ format: 'matematika-se-samem-zaloha', verze: 1, exportovano: 'x', data: { profily: 'ne' } }),
    JSON.stringify({ format: 'matematika-se-samem-zaloha', verze: 1, exportovano: 'x', data: { profily: [], dovednosti: [] } }),
    'null',
    '[]',
  ];
  for (const text of spatne) {
    assert.throws(() => obnovZeZalohy(text, soucasny), ChybaZalohy);
  }
  assert.deepEqual(soucasny.pin, vytvorPinZaznam('1234', 'sul-zarizeni'));
});

test('zaloha s cizim PINem ho neprebira a neplatne profily zahodi', () => {
  const soucasny = {
    ...vychoziStav(),
    pin: vytvorPinZaznam('1234', 'sul-zarizeni'),
    pinOchrana: { neuspesnePokusy: 2, zamcenoDo: null },
  };
  const cizi = JSON.stringify({
    format: 'matematika-se-samem-zaloha',
    verze: 1,
    exportovano: '2026-12-16T00:00:00Z',
    data: {
      verze: 1,
      prvniSpusteniHotovo: true,
      aktivniProfilId: 'p1',
      profily: [
        { id: 'p1', jmeno: 'Jirik', rocnik: 2, vytvoreno: '' },
        { id: 'p2', jmeno: 42, rocnik: 9 },
        'nesmysl',
      ],
      nastaveni: { jazyk: 'xx', zvuk: 'ano', vzhled: 'neon' },
      dovednosti: { p1: { d1: { stav: 'jista', pokusy: 3, uspesne: 3 }, d2: { stav: 'xxx', pokusy: 1, uspesne: 1 } } },
      sbirka: { p1: [{ id: 'n1', druh: 'nalepka', ziskano: '' }, { bez: 'id' }] },
      pin: { sul: 'cizi', hash: 'cizi-hash' },
      pinOchrana: { neuspesnePokusy: 0, zamcenoDo: null },
    },
  });
  const obnoveny = obnovZeZalohy(cizi, soucasny);
  assert.deepEqual(obnoveny.pin, soucasny.pin);
  assert.deepEqual(obnoveny.pinOchrana, soucasny.pinOchrana);
  assert.equal(obnoveny.profily.length, 1);
  assert.equal(obnoveny.nastaveni.jazyk, 'cs');
  assert.equal(obnoveny.nastaveni.zvuk, true);
  assert.deepEqual(Object.keys(obnoveny.dovednosti.p1), ['d1']);
  assert.equal(obnoveny.sbirka.p1.length, 1);
});

test('export zalohy neobsahuje PIN ani ochranu', () => {
  const stav = {
    ...vychoziStav(),
    pin: vytvorPinZaznam('1234', 'tajna-sul'),
    pinOchrana: { neuspesnePokusy: 3, zamcenoDo: 123 },
  };
  const text = exportujZalohu(stav);
  assert.equal(text.includes('tajna-sul'), false);
  assert.equal(text.includes('pinOchrana'), false);
});

test('zvukove efekty jsou platne WAV a base64 sedi', () => {
  for (const efekt of ['uspech', 'povzbuzeni', 'tuknuti'] as const) {
    const bajty = vytvorWavBajty(efekt);
    assert.equal(String.fromCharCode(...bajty.slice(0, 4)), 'RIFF');
    assert.equal(String.fromCharCode(...bajty.slice(8, 12)), 'WAVE');
    assert.ok(bajty.length > 44);
    assert.equal(Buffer.from(bajtyNaBase64(bajty), 'base64').length, bajty.length);
  }
});
