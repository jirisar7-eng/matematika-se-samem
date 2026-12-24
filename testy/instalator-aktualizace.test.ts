import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { intentInstalatoru } from '../src/aktualizace/instalator.ts';

// Regrese vady 0.9.8 (screenshot Jiriho 25. 12. 2026): data/type/flags
// sly jako extras pres Linking.sendIntent, Android APK nepoznal a misto
// systemoveho instalatoru nabidl Sluzby Google Play/Zaloha/Instagram.

test('intent instalatoru nese data, MIME typ a flag primo v intentu', () => {
  const intent = intentInstalatoru('content://cz.tatovacesta.matematikasesamem.fileprovider/cache/matematika-se-samem-0.9.9.apk');
  assert.equal(intent.action, 'android.intent.action.VIEW');
  assert.equal(
    intent.params.data,
    'content://cz.tatovacesta.matematikasesamem.fileprovider/cache/matematika-se-samem-0.9.9.apk',
  );
  assert.equal(intent.params.type, 'application/vnd.android.package-archive');
  assert.equal(intent.params.flags, 1); // FLAG_GRANT_READ_URI_PERMISSION
});

test('spustInstalator pouziva expo-intent-launcher, ne sendIntent s extras', () => {
  const zdroj = readFileSync(new URL('../src/aktualizace/stazeni.ts', import.meta.url), 'utf8');
  assert.match(zdroj, /IntentLauncher\.startActivityAsync\(intent\.action, intent\.params\)/);
  assert.doesNotMatch(zdroj, /sendIntent/);
});
