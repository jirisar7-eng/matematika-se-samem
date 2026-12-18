// Klient Synthesis ID (faze 6): mock fetch podle kontraktu fazi 2/4/5.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vychoziStav } from '../src/jadro/vychoziStav.ts';
import { migruj } from '../src/jadro/uloziste.ts';
import { exportujZalohu, obnovZeZalohy } from '../src/jadro/zaloha.ts';
import { KlientSynthesisId, type FetchFn } from '../src/synthesis-id/klient.ts';
import { PametovaSession } from '../src/synthesis-id/session.ts';
import { namapujProfil, navrhMapovani } from '../src/synthesis-id/mapovani.ts';
import { odesliFrontu, udalostNaServer } from '../src/synthesis-id/odeslani.ts';
import { payloadNastaveniAplikace, payloadOdznaku, payloadPokroku, slucVzdalenyPokrok } from '../src/synthesis-id/pokrok.ts';
import { synchronizuj } from '../src/synthesis-id/sluzba.ts';
import type { StavAplikace } from '../src/jadro/typy.ts';

const SDILENE = 'SYN-SAM-PROFILE-11111111-2222-3333-4444-555555555555';

function stavSFrontou(): StavAplikace {
  const s = vychoziStav();
  s.profily = [{ id: 'p1', jmeno: 'Test', rocnik: 2, vytvoreno: '' }];
  s.propojeniMiniher = true;
  s.synthesisMapovani = { p1: SDILENE };
  s.synthesisZarizeniId = 'matematika-test';
  s.odemceni = {
    p1: [
      { id: 'prvek:mestecko-obchod:obchudek', druh: 'prvek', svetId: 'mestecko-obchod', prvekId: 'obchudek', minihraKlic: 'minihraObchudek', vytvoreno: '2026-12-17T10:00:00.000Z', odeslano: false },
      { id: 'svet:mestecko-obchod', druh: 'svet', svetId: 'mestecko-obchod', prvekId: null, minihraKlic: 'minihraVelkaSpecialni', vytvoreno: '2026-12-17T10:00:00.000Z', odeslano: false },
    ],
  };
  return s;
}

function mockFetch(handler: (url: string, init: { method?: string; telo?: unknown; headers?: Record<string, string> }) =>
  { status: number; telo: unknown }): { fetchFn: FetchFn; volani: { url: string; telo: unknown }[] } {
  const volani: { url: string; telo: unknown }[] = [];
  const fetchFn: FetchFn = async (url, init) => {
    const telo = init?.body ? JSON.parse(init.body) : undefined;
    volani.push({ url, telo });
    const o = handler(url, { method: init?.method, headers: init?.headers, telo: telo as never });
    return { status: o.status, json: async () => o.telo };
  };
  return { fetchFn, volani };
}

test('prihlaseni posila clientApp Matematiky, token jen do session', async () => {
  const session = new PametovaSession();
  const { fetchFn, volani } = mockFetch(() => ({
    status: 200, telo: { ok: true, token: 'tajny-token', clientApp: 'matematika-se-samem' },
  }));
  const klient = new KlientSynthesisId(session, 'https://example.invalid', fetchFn);
  await klient.prihlas(' Rodic@Example.cz ', 'heslo123456');
  assert.deepEqual(volani[0].telo, {
    email: 'rodic@example.cz', password: 'heslo123456', clientApp: 'matematika-se-samem',
  });
  assert.equal(await session.nactiToken(), 'tajny-token');
  await klient.odhlas();
  assert.equal(await session.nactiToken(), null);
});

test('bez prihlaseni se nic neodesila', async () => {
  const { fetchFn, volani } = mockFetch(() => ({ status: 200, telo: { ok: true } }));
  const klient = new KlientSynthesisId(new PametovaSession(), 'https://example.invalid', fetchFn);
  const v = await synchronizuj(klient, stavSFrontou(), 'matematika-test');
  assert.equal(v.zastaveno, 'neprihlaseno');
  assert.equal(volani.length, 0);
  assert.equal(v.stav.odemceni.p1[0].odeslano, false);
});

test('udalost na server ma presne sest poli kontraktu', () => {
  const u = stavSFrontou().odemceni.p1[0];
  assert.deepEqual(udalostNaServer(u), {
    eventId: 'prvek:mestecko-obchod:obchudek', kind: 'prvek',
    worldId: 'mestecko-obchod', elementId: 'obchudek',
    unlockKey: 'minihraObchudek', createdAt: '2026-12-17T10:00:00.000Z',
  });
});

test('fronta: prijate odeslane, odmitnute s duvodem, idempotence', async () => {
  const session = new PametovaSession();
  await session.ulozToken('token');
  const { fetchFn, volani } = mockFetch(() => ({
    status: 200,
    telo: {
      ok: true, profileId: SDILENE,
      accepted: ['prvek:mestecko-obchod:obchudek'],
      rejected: [{ eventId: 'svet:mestecko-obchod', reason: 'event_conflict' }],
    },
  }));
  const klient = new KlientSynthesisId(session, 'https://example.invalid', fetchFn);
  const v = await odesliFrontu(klient, stavSFrontou());
  assert.equal(v.odeslano, 1);
  assert.equal(v.odmitnuto, 1);
  assert.equal(v.stav.odemceni.p1[0].odeslano, true);
  assert.equal(v.stav.odemceni.p1[1].odeslano, false);
  assert.equal(v.stav.odemceni.p1[1].odmitnuti, 'event_conflict');
  const telo = volani[0].telo as { profileId: string; events: unknown[] };
  assert.equal(telo.profileId, SDILENE);
  assert.equal(telo.events.length, 2);
});

test('403 feature_disabled i consent_required nechaji frontu beze zmeny', async () => {
  for (const code of ['feature_disabled', 'consent_required']) {
    const session = new PametovaSession();
    await session.ulozToken('token');
    const { fetchFn } = mockFetch(() => ({ status: 403, telo: { ok: false, code } }));
    const klient = new KlientSynthesisId(session, 'https://example.invalid', fetchFn);
    const puvodni = stavSFrontou();
    const v = await odesliFrontu(klient, puvodni);
    assert.equal(v.zastaveno, code);
    assert.deepEqual(v.stav.odemceni, puvodni.odemceni);
  }
});

test('nenamapovany profil se neodesila, navrh podle jmena', async () => {
  const s = stavSFrontou();
  s.synthesisMapovani = {};
  const session = new PametovaSession();
  await session.ulozToken('token');
  const { fetchFn, volani } = mockFetch(() => ({ status: 200, telo: { ok: true } }));
  const klient = new KlientSynthesisId(session, 'https://example.invalid', fetchFn);
  const v = await odesliFrontu(klient, s);
  assert.equal(v.odeslano, 0);
  assert.equal(volani.length, 0);
  assert.deepEqual(
    navrhMapovani(s, [{ id: SDILENE, name: 'Test' }]), { p1: SDILENE });
  assert.deepEqual(namapujProfil(s, 'p1', 'lokalni-id').synthesisMapovani, {});
  assert.equal(namapujProfil(s, 'p1', SDILENE).synthesisMapovani.p1, SDILENE);
});

test('souhlas cross_app_unlock s prohlasenim, bez grandfatheringu', async () => {
  const session = new PametovaSession();
  await session.ulozToken('token');
  const { fetchFn, volani } = mockFetch(() => ({ status: 200, telo: { ok: true } }));
  const klient = new KlientSynthesisId(session, 'https://example.invalid', fetchFn);
  await klient.nastavSouhlas('cross_app_unlock', true, { jazyk: 'cs', prohlaseni: true });
  assert.match(volani[0].url, /\/consents\/cross_app_unlock$/);
  const telo = volani[0].telo as Record<string, unknown>;
  assert.equal(telo.granted, true);
  assert.equal(telo.parentGuardianDeclaration, true);
  assert.equal(telo.projectId, undefined);
});

test('synchronizace fail-closed podle prepinacu a souhlasu z /me', async () => {
  const session = new PametovaSession();
  await session.ulozToken('token');
  const me = (flags: unknown, consents: unknown) => ({
    ok: true, account: { id: 'u1', email: 'r@example.cz', role: 'parent', emailVerified: true },
    familyId: 'f1', clientApp: 'matematika-se-samem', flags, projectFlags: {}, consents,
  });
  const souhlasy = {
    sharedProfiles: { granted: true, explicit: true, grandfathered: false },
    crossAppUnlock: { granted: false, explicit: false },
    projects: { 'matematika-se-samem': { sync: false } },
  };
  // crossAppUnlock vypnuty: fronta se neodesle, zadne volani unlocks.
  const a = mockFetch((url) => url.endsWith('/me')
    ? { status: 200, telo: me({ synthesisId: true, crossAppUnlock: false }, souhlasy) }
    : { status: 500, telo: { ok: false, code: 'chyba' } });
  const klientA = new KlientSynthesisId(session, 'https://example.invalid', a.fetchFn);
  const vA = await synchronizuj(klientA, stavSFrontou(), 'matematika-test');
  assert.equal(vA.odeslano, 0);
  assert.equal(a.volani.length, 1);
  // synthesisId vypnuty: zastaveno hned.
  const b = mockFetch(() => ({ status: 200, telo: me({ synthesisId: false }, souhlasy) }));
  const klientB = new KlientSynthesisId(session, 'https://example.invalid', b.fetchFn);
  const vB = await synchronizuj(klientB, stavSFrontou(), 'matematika-test');
  assert.equal(vB.zastaveno, 'feature_disabled');
});

test('pokrok: payloady podle allowlistu, merge nikdy nesnizi', () => {
  const s = stavSFrontou();
  s.dovednosti = { p1: { d1: { dovednostId: 'd1', stav: 'zvlada', pokusy: 5, uspesne: 4, aktualizovano: '' } } };
  s.sbirka = { p1: [{ id: 'nalepka-1', druh: 'nalepka', ziskano: '' }] };
  const progress = payloadPokroku(s) as { byProfile: Record<string, unknown> };
  assert.deepEqual(Object.keys(progress.byProfile), [SDILENE]);
  const badges = payloadOdznaku(s) as { byProfile: Record<string, unknown> };
  assert.deepEqual(badges.byProfile[SDILENE], ['nalepka-1']);
  const nastaveni = payloadNastaveniAplikace(s, 'matematika-test');
  assert.deepEqual(Object.keys(nastaveni).sort(), [
    'deviceId', 'grade', 'rewardsEnabled', 'showHints', 'soundEnabled', 'ttsEnabled', 'updatedAt',
  ]);
  const slouceny = slucVzdalenyPokrok(s,
    { byProfile: { [SDILENE]: { dovednosti: { d1: { stav: 'nova', pokusy: 1, uspesne: 0 } } } } },
    { byProfile: { [SDILENE]: ['nalepka-2'] } });
  assert.equal(slouceny.dovednosti.p1.d1.stav, 'zvlada');
  assert.equal(slouceny.dovednosti.p1.d1.pokusy, 5);
  assert.deepEqual(slouceny.sbirka.p1.map((o) => o.id), ['nalepka-1', 'nalepka-2']);
});

test('mapovani se nezalohuje a cizi mapovani se neprebira', () => {
  const s = stavSFrontou();
  const zaloha = exportujZalohu(s);
  assert.doesNotMatch(zaloha, /SYN-SAM-PROFILE/);
  const soucasny = vychoziStav();
  soucasny.profily = s.profily;
  const obnoveny = obnovZeZalohy(zaloha, soucasny);
  assert.deepEqual(obnoveny.synthesisMapovani, {});
  const migrovany = migruj(JSON.parse(JSON.stringify(s)));
  assert.equal(migrovany.synthesisMapovani.p1, SDILENE);
  const poskozeny = migruj({ ...s, synthesisMapovani: { p1: 'profil-123' } });
  assert.deepEqual(poskozeny.synthesisMapovani, {});
});
