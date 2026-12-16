import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Zvuk, type PovoleniZvuku, type ZvukovyAdapter } from '../src/zvuk/zvuk.ts';

function zaznamAdapter() {
  const udalosti: string[] = [];
  const adapter: ZvukovyAdapter = {
    prehrajEfekt: (nazev) => udalosti.push(`efekt:${nazev}`),
    prectiNahlas: (text, jazyk) => udalosti.push(`cti:${jazyk}:${text}`),
    zastav: () => udalosti.push('stop'),
  };
  return { adapter, udalosti };
}

function zvukSPovolenim(p: PovoleniZvuku) {
  const { adapter, udalosti } = zaznamAdapter();
  return { zvuk: new Zvuk(adapter, () => p), udalosti };
}

test('efekty hraji jen se zapnutym zvukem mimo klidny rezim', () => {
  const zapnuto = zvukSPovolenim({ zvuk: true, predcitani: true, klidnyRezim: false });
  zapnuto.zvuk.efekt('uspech');
  assert.deepEqual(zapnuto.udalosti, ['efekt:uspech']);

  const vypnuto = zvukSPovolenim({ zvuk: false, predcitani: true, klidnyRezim: false });
  vypnuto.zvuk.efekt('uspech');
  assert.deepEqual(vypnuto.udalosti, []);

  const klidny = zvukSPovolenim({ zvuk: true, predcitani: true, klidnyRezim: true });
  klidny.zvuk.efekt('uspech');
  klidny.zvuk.efekt('povzbuzeni');
  assert.deepEqual(klidny.udalosti, []);
});

test('predcitani jen se zapnutym prepinacem, jazyk podle profilu', () => {
  const cs = zvukSPovolenim({ zvuk: true, predcitani: true, klidnyRezim: false });
  cs.zvuk.precti('Kolik je jablek?', 'cs');
  assert.deepEqual(cs.udalosti, ['cti:cs:Kolik je jablek?']);

  const sk = zvukSPovolenim({ zvuk: true, predcitani: true, klidnyRezim: true });
  sk.zvuk.precti('Koľko je jabĺk?', 'sk');
  assert.deepEqual(sk.udalosti, ['cti:sk:Koľko je jabĺk?']);

  const vypnuto = zvukSPovolenim({ zvuk: true, predcitani: false, klidnyRezim: false });
  vypnuto.zvuk.precti('Kolik je jablek?', 'cs');
  assert.deepEqual(vypnuto.udalosti, []);
});
