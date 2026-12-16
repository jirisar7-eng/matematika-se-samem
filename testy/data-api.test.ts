import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PametovaCache, type Stahovac } from '../src/data/cache.ts';
import { nactiPocasi, parsujPocasi, VZOROVE_POCASI } from '../src/data/pocasi.ts';
import { nactiKurz, parsujKurzCnb, parsujKurzFrankfurter } from '../src/data/kurz.ts';

// Vzorky odpovedi zivych API overenych 16. 12. 2026 (Open-Meteo,
// Frankfurter/ECB a denni kurz CNB), zkracene na pouzivana pole.
const POCASI_ODPOVED = {
  current: { time: '2026-12-16T18:30', temperature_2m: 6.4 },
  daily: {
    time: ['2026-12-16', '2026-12-17'],
    temperature_2m_max: [8.5, 6.5],
    temperature_2m_min: [5.1, 3.0],
  },
};

function stahovacOdpovedi(odpovedi: Record<string, unknown>): Stahovac {
  return async (url) => {
    const telo = Object.entries(odpovedi).find(([cast]) => url.includes(cast))?.[1];
    if (telo === undefined) throw new Error('offline');
    return {
      ok: true,
      text: async () => (typeof telo === 'string' ? telo : JSON.stringify(telo)),
      json: async () => telo,
    };
  };
}

const offline: Stahovac = async () => { throw new Error('offline'); };

test('parsovani pocasi z Open-Meteo', () => {
  const pocasi = parsujPocasi(POCASI_ODPOVED);
  assert.equal(pocasi?.aktualniTeplota, 6.4);
  assert.equal(pocasi?.dny.length, 2);
  assert.equal(pocasi?.dny[1].min, 3.0);
  assert.equal(pocasi?.vzorove, false);
  assert.equal(parsujPocasi({}), null);
  assert.equal(parsujPocasi(null), null);
});

test('pocasi ze site se ulozi do cache a offline se z ni nacte', async () => {
  const cache = new PametovaCache();
  const ted = new Date('2026-12-16T17:40:00Z');
  const zeSite = await nactiPocasi(
    cache, stahovacOdpovedi({ 'open-meteo': POCASI_ODPOVED }), ted);
  assert.equal(zeSite.zdroj, 'sit');
  assert.equal(zeSite.stazeno, ted.toISOString());
  const zCache = await nactiPocasi(cache, offline, ted);
  assert.equal(zCache.zdroj, 'cache');
  assert.equal(zCache.pocasi.aktualniTeplota, 6.4);
});

test('pocasi offline bez cache vraci oznacena vzorova data', async () => {
  const vysledek = await nactiPocasi(new PametovaCache(), offline);
  assert.equal(vysledek.zdroj, 'vzor');
  assert.equal(vysledek.pocasi, VZOROVE_POCASI);
  assert.equal(vysledek.pocasi.vzorove, true);
});

test('parsovani kurzu Frankfurter a CNB', () => {
  const frank = parsujKurzFrankfurter(
    { amount: 1, base: 'EUR', date: '2026-12-16', rates: { CZK: 24.519 } });
  assert.equal(frank?.kurz, 24.519);
  assert.equal(frank?.datum, '2026-12-16');
  const cnb = parsujKurzCnb(
    '16.12.2026 #241\nzemě|měna|množství|kód|kurz\nEMU|euro|1|EUR|24,520\n');
  assert.equal(cnb?.kurz, 24.52);
  assert.equal(cnb?.datum, '2026-12-16');
  assert.equal(cnb?.zdrojNazev, 'ČNB');
  assert.equal(parsujKurzFrankfurter({ rates: {} }), null);
  assert.equal(parsujKurzCnb('nesmysl'), null);
});

test('kurz ze site, zaloha CNB a offline cache', async () => {
  const cache = new PametovaCache();
  const zeSite = await nactiKurz(cache, stahovacOdpovedi({
    frankfurter: { date: '2026-12-16', rates: { CZK: 24.519 } },
  }));
  assert.equal(zeSite.zdroj, 'sit');
  assert.equal(zeSite.kurz?.kurz, 24.519);
  const zCache = await nactiKurz(cache, offline);
  assert.equal(zCache.zdroj, 'cache');
  assert.equal(zCache.kurz?.kurz, 24.519);

  const jenCnb = await nactiKurz(new PametovaCache(), stahovacOdpovedi({
    'cnb.cz': '16.12.2026 #241\nzemě|měna|množství|kód|kurz\nEMU|euro|1|EUR|24,520\n',
  }));
  assert.equal(jenCnb.kurz?.zdrojNazev, 'ČNB');
});

test('kurz offline bez cache je nedostupny, ne vymysleny', async () => {
  const vysledek = await nactiKurz(new PametovaCache(), offline);
  assert.equal(vysledek.zdroj, 'zadny');
  assert.equal(vysledek.kurz, null);
});
