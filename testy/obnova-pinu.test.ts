import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { overCerstveHesloProObnovuPinu } from '../src/jadro/obnovaPinu.ts';
import { cs, sk } from '../src/lokalizace/index.ts';
import { ChybaSynthesisId, type StavUctu } from '../src/synthesis-id/typy.ts';

// P1 z nocniho auditu, rozhodnuti Jiriho 18. 12. 2026 07:12
// a kontrakt Uctu rodice 18. 12. 2026: obnova zapomenuteho PINu
// jen cerstvym prihlasenim pres Ucet rodice (Synthesis ID)
// e-mailem a heslem; ulozena session nestaci, podrzeni 5 s bez
// overeni je odstranene a bez uctu obnova nejde.
const cti = (cesta: string) => readFileSync(new URL(cesta, import.meta.url), 'utf8');
const rodice = cti('../src/obrazovky/Rodice.tsx');
const ucet = cti('../src/obrazovky/RodiceUcet.tsx');

const stavUctu = (email: string): StavUctu => ({
  ucet: { id: '1', email, role: 'rodic', emailVerified: true },
  familyId: 'rodina-1',
  clientApp: 'matematika-se-samem',
  flags: {},
  projectFlags: {},
  consents: {
    sharedProfiles: { granted: false, explicit: false, grandfathered: false },
    crossAppUnlock: { granted: false, explicit: false },
    projects: {},
  },
});

test('cerstve heslo: nove prihlaseni a potvrzeni uctu pres /me povoli obnovu', async () => {
  const volani: string[] = [];
  const vysledek = await overCerstveHesloProObnovuPinu({
    prihlasCerstve: async (email, heslo, deviceId) => {
      volani.push(`login:${email}:${heslo}:${deviceId}`);
    },
    stavUctu: async () => { volani.push('me'); return stavUctu('rodic@example.cz'); },
  }, ' Rodic@Example.cz ', 'spravne-heslo', 'matematika-test');
  assert.deepEqual(vysledek, { ok: true });
  assert.deepEqual(volani, ['login:rodic@example.cz:spravne-heslo:matematika-test', 'me']);
});

test('prazdny e-mail nebo heslo server vubec nevola', async () => {
  let volano = false;
  const klient = {
    prihlasCerstve: async () => { volano = true; },
    stavUctu: async () => stavUctu('rodic@example.cz'),
  };
  assert.deepEqual(await overCerstveHesloProObnovuPinu(klient, '', 'heslo'),
    { ok: false, duvod: 'spatne' });
  assert.deepEqual(await overCerstveHesloProObnovuPinu(klient, 'r@example.cz', ''),
    { ok: false, duvod: 'spatne' });
  assert.equal(volano, false);
});

test('spatne heslo, zamek s dobou cekani a offline obnovu nepovoli', async () => {
  const zaklad = { stavUctu: async () => stavUctu('rodic@example.cz') };
  assert.deepEqual(await overCerstveHesloProObnovuPinu({
    ...zaklad,
    prihlasCerstve: async () => { throw new ChybaSynthesisId(401, 'unauthorized', 'x'); },
  }, 'rodic@example.cz', 'spatne'), { ok: false, duvod: 'spatne' });
  assert.deepEqual(await overCerstveHesloProObnovuPinu({
    ...zaklad,
    prihlasCerstve: async () => {
      throw new ChybaSynthesisId(423, 'account_locked', 'x', { retryAfterSeconds: 300 });
    },
  }, 'rodic@example.cz', 'heslo'),
  { ok: false, duvod: 'zamceno', retryAfterSeconds: 300 });
  assert.deepEqual(await overCerstveHesloProObnovuPinu({
    ...zaklad,
    prihlasCerstve: async () => { throw new ChybaSynthesisId(0, 'offline', 'x'); },
  }, 'rodic@example.cz', 'heslo'), { ok: false, duvod: 'offline' });
  // Vypnuty prepinac Synthesis ID na serveru (403 feature_disabled,
  // Jiri 20. 12. 2026) musi mit vlastni pravdivy duvod, ne obecnou chybu.
  assert.deepEqual(await overCerstveHesloProObnovuPinu({
    ...zaklad,
    prihlasCerstve: async () => {
      throw new ChybaSynthesisId(403, 'feature_disabled', 'x', { feature: 'synthesisId' });
    },
  }, 'rodic@example.cz', 'heslo'), { ok: false, duvod: 'vypnuto' });
});

test('ucet z /me s jinym e-mailem obnovu nepovoli', async () => {
  const vysledek = await overCerstveHesloProObnovuPinu({
    prihlasCerstve: async () => {},
    stavUctu: async () => stavUctu('jiny@example.cz'),
  }, 'rodic@example.cz', 'heslo');
  assert.deepEqual(vysledek, { ok: false, duvod: 'chyba' });
});

test('podrzeni 5 s je pryc z UI i textu CZ/SK, ulozena session nestaci', () => {
  for (const zdroj of [rodice, ucet]) {
    assert.ok(!zdroj.includes('drzeni'));
    assert.ok(!zdroj.includes('5000'));
    assert.ok(!zdroj.includes('drzProObnovu'));
    assert.ok(!zdroj.includes('overUcetProObnovuPinu'));
  }
  for (const texty of [cs, sk]) {
    assert.ok(!('drzProObnovu' in texty));
    assert.ok(!texty.obnovaPinuPopis.includes('5'));
  }
  assert.ok(cs.obnovaPinuPopis.includes('čerstvým přihlášením'));
  assert.ok(cs.obnovaPinuPopis.includes('Účet rodiče'));
  assert.ok(cs.obnovaPinuPopis.includes('uložené přihlášení nestačí'));
  assert.ok(sk.obnovaPinuPopis.includes('čerstvým prihlásením'));
  assert.ok(sk.obnovaPinuPopis.includes('Účet rodiča'));
  assert.ok(sk.obnovaPinuPopis.includes('uložené prihlásenie nestačí'));
});

test('bez uctu text pravdive rika, ze PIN obnovit nelze', () => {
  assert.ok(cs.obnovaPinuBezUctu.includes('PIN v aplikaci obnovit nelze'));
  assert.ok(cs.obnovaPinuBezUctu.includes('registrace zatím není otevřená'));
  assert.ok(cs.obnovaPinuBezUctu.includes('chráněné nastavení zůstane zamčené'));
  assert.ok(sk.obnovaPinuBezUctu.includes('PIN v aplikácii obnoviť nemožno'));
  assert.ok(sk.obnovaPinuBezUctu.includes('registrácia zatiaľ nie je otvorená'));
  assert.ok(sk.obnovaPinuBezUctu.includes('chránené nastavenie zostane zamknuté'));
  assert.ok(cs.napovedaSoukromiText.includes('jen po přihlášení přes Účet rodiče'));
  assert.ok(sk.napovedaSoukromiText.includes('len po prihlásení cez Účet rodiča'));
});

test('UI: formular e-mail+heslo, novy PIN az po cerstvem overeni', () => {
  assert.ok(rodice.includes('overCerstveHesloProObnovuPinu'));
  assert.ok(rodice.includes("setObnova('formular')"));
  assert.ok(rodice.includes("setObnova('novy')"));
  assert.ok(rodice.includes("'obnovaPinuOverit'"));
  assert.ok(rodice.includes("'ucetZamceno'"));
  assert.ok(rodice.includes("'obnovaPinuPrejitNaUcet'"));
  assert.ok(rodice.includes("setKategorie('ucet')"));
  // Prihlasenemu rodici bez PINu nabidne ucet nastaveni noveho PINu,
  // ale i tam vede pres formular cerstveho hesla.
  assert.ok(ucet.includes("'obnovaPinuPresUcet'"));
  assert.ok(ucet.indexOf("'obnovaPinuPresUcet'") > ucet.indexOf('!props.odemceno'));
});
