import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AKTUALNI_VERSION_CODE, overMetadata, shaSedi, zkontrolujAktualizaci,
} from '../src/aktualizace/metadata.ts';

const SHA = 'a'.repeat(64);
const platna = {
  productId: 'matematika-se-samem',
  versionName: '0.10.0',
  versionCode: AKTUALNI_VERSION_CODE + 1,
  apkUrl: 'https://soubory.tatovacesta.cz/matematika-se-samem/matematika-se-samem-0.10.0.apk',
  sha256: SHA,
  sizeBytes: 81277138,
  waveId: 'SYN-VLNA-2026-12-01',
  releaseNotes: { cs: ['Scény světů', 'Propojení miniher'], sk: ['Scény svetov'] },
  minSupportedVersionCode: 10,
};
const mockFetch = (data: unknown, ok = true, status = 200) =>
  (async () => ({ ok, status, json: async () => data })) as unknown as typeof fetch;

test('platna metadata projdou vcetne waveId a poznamek CZ/SK', () => {
  const m = overMetadata(platna);
  assert.equal(m?.versionName, '0.10.0');
  assert.equal(m?.waveId, 'SYN-VLNA-2026-12-01');
  assert.deepEqual(m?.releaseNotes.cs, ['Scény světů', 'Propojení miniher']);
});

test('cizi produkt, cizi server a spatne SHA se odmitnou', () => {
  assert.equal(overMetadata({ ...platna, productId: 'samovy-minihry' }), null);
  assert.equal(overMetadata({ ...platna, apkUrl: 'https://example.com/x.apk' }), null);
  assert.equal(overMetadata({ ...platna, apkUrl: 'http://soubory.tatovacesta.cz/matematika-se-samem/x.apk' }), null);
  assert.equal(overMetadata({ ...platna, sha256: 'kratke' }), null);
  assert.equal(overMetadata(null), null);
});

test('kontrola: vyssi versionCode je nova verze, stejny je aktualni', async () => {
  assert.equal((await zkontrolujAktualizaci(mockFetch(platna))).druh, 'nova-verze');
  assert.equal(
    (await zkontrolujAktualizaci(mockFetch({ ...platna, versionCode: AKTUALNI_VERSION_CODE }))).druh, 'aktualni');
});

test('kontrola: offline a neplatna metadata jsou chyba, ne nabidka', async () => {
  const offline = (async () => { throw new Error('offline'); }) as unknown as typeof fetch;
  assert.equal((await zkontrolujAktualizaci(offline)).druh, 'chyba');
  assert.equal((await zkontrolujAktualizaci(mockFetch({}))).druh, 'chyba');
  assert.equal((await zkontrolujAktualizaci(mockFetch(platna, false, 404))).druh, 'chyba');
});

test('shaSedi jen pri presne shode', () => {
  assert.equal(shaSedi(SHA, SHA.toUpperCase()), true);
  assert.equal(shaSedi(SHA, 'b'.repeat(64)), false);
});

test('spolecny kontrakt: spatna waveId se zahodi, chybejici SK poznamky nahradi CS', () => {
  const m = overMetadata({ ...platna, waveId: 'vlna-1',
    releaseNotes: { cs: ['Jen česky'], sk: [] } });
  assert.equal(m?.waveId, null);
  assert.deepEqual(m?.releaseNotes.sk, ['Jen česky']);
});

test('apkUrl musi odpovidat verzi v metadatech', () => {
  assert.equal(overMetadata({ ...platna,
    apkUrl: 'https://soubory.tatovacesta.cz/matematika-se-samem/matematika-se-samem-0.9.0.apk' }), null);
});
