import assert from 'node:assert/strict';
import test from 'node:test';
import {
  automatickaKontrola, INTERVAL_KONTROLY_MS, jeCasKontroly, maSeNabidnout,
} from '../src/aktualizace/automaticke.ts';
import { AKTUALNI_VERSION_CODE } from '../src/aktualizace/metadata.ts';
import { vychoziNastaveni } from '../src/jadro/vychoziStav.ts';
import { overNastaveni } from '../src/jadro/validace.ts';

const SHA = 'a'.repeat(64);
const novaVerze = {
  productId: 'matematika-se-samem',
  versionName: '0.10.0',
  versionCode: AKTUALNI_VERSION_CODE + 1,
  apkUrl: 'https://soubory.tatovacesta.cz/matematika-se-samem/matematika-se-samem-0.10.0.apk',
  sha256: SHA,
  sizeBytes: 82235570,
  waveId: null,
  releaseNotes: { cs: ['Nová verze'], sk: ['Nová verzia'] },
  minSupportedVersionCode: null,
};
const mockFetch = (data: unknown) =>
  (async () => ({ ok: true, status: 200, json: async () => data })) as unknown as typeof fetch;
const zaklad = {
  jeWeb: false,
  obnovWeb: () => { throw new Error('web se nema obnovit'); },
  uzObnovenoProVerzi: () => false,
  oznacObnoveno: () => {},
};

test('automaticke aktualizace jsou vychozi zapnute a stare nastaveni je zapne', () => {
  assert.equal(vychoziNastaveni().automatickeAktualizace, true);
  assert.equal(overNastaveni({ jazyk: 'cs' }).automatickeAktualizace, true);
  assert.equal(
    overNastaveni({ automatickeAktualizace: false }).automatickeAktualizace, false);
});

test('vypnute automaticke aktualizace nedelaji zadnou sit', async () => {
  let volano = false;
  const v = await automatickaKontrola(false, {
    ...zaklad,
    fetchFn: (async () => { volano = true; throw new Error('sit'); }) as unknown as typeof fetch,
  });
  assert.equal(v.druh, 'vypnuto');
  assert.equal(volano, false);
});

test('nova verze se na Androidu nabidne, aktualni a chyba ne', async () => {
  const nabidka = await automatickaKontrola(true, { ...zaklad, fetchFn: mockFetch(novaVerze) });
  assert.equal(nabidka.druh, 'nabidka');
  const aktualni = await automatickaKontrola(true, {
    ...zaklad,
    fetchFn: mockFetch({ ...novaVerze, versionCode: AKTUALNI_VERSION_CODE }),
  });
  assert.equal(aktualni.druh, 'aktualni');
  const chyba = await automatickaKontrola(true, {
    ...zaklad,
    fetchFn: (async () => { throw new Error('offline'); }) as unknown as typeof fetch,
  });
  assert.equal(chyba.druh, 'chyba');
});

test('web se pri nove verzi sam obnovi jen jednou pro verzi', async () => {
  let obnoveni = 0;
  const oznacene = new Set<number>();
  const zavislosti = {
    jeWeb: true,
    fetchFn: mockFetch(novaVerze),
    obnovWeb: () => { obnoveni += 1; },
    uzObnovenoProVerzi: (code: number) => oznacene.has(code),
    oznacObnoveno: (code: number) => { oznacene.add(code); },
  };
  assert.equal((await automatickaKontrola(true, zavislosti)).druh, 'web-obnoveni');
  assert.equal((await automatickaKontrola(true, zavislosti)).druh, 'aktualni');
  assert.equal(obnoveni, 1);
});

test('pravidelna kontrola po intervalu a odlozena nabidka', () => {
  assert.equal(jeCasKontroly(null, 1000), true);
  assert.equal(jeCasKontroly(1000, 1000 + INTERVAL_KONTROLY_MS - 1), false);
  assert.equal(jeCasKontroly(1000, 1000 + INTERVAL_KONTROLY_MS), true);
  const metadata = { versionCode: 20 } as Parameters<typeof maSeNabidnout>[0];
  assert.equal(maSeNabidnout(metadata, null), true);
  assert.equal(maSeNabidnout(metadata, 20), false);
  assert.equal(maSeNabidnout(metadata, 19), true);
});
