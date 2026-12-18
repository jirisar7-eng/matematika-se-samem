import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KlientSynthesisId, type FetchFn } from '../src/synthesis-id/klient.ts';
import { PametovaSession } from '../src/synthesis-id/session.ts';
import { klicDuvoduSynchronizace } from '../src/synthesis-id/sluzba.ts';
import { ChybaSynthesisId } from '../src/synthesis-id/typy.ts';
import { cs, sk } from '../src/lokalizace/index.ts';

// Kontrakt Uctu rodice (Synthesis ID) 18. 12. 2026 pro Matematiku:
// zapomenute heslo, overeny e-mail a poslani znovu, export bez
// udaju Bezpecne se Samem s pravdivym nazvem, smazani celeho
// uctu pres v1 (Jiri schvalil ve vsech trech aplikacich),
// odhlasit vsude, zarizeni, zmena hesla, stavy nacitani/offline,
// lidske duvody synchronizace, veta o registraci.
const cti = (cesta: string) => readFileSync(new URL(cesta, import.meta.url), 'utf8');
const ucet = cti('../src/obrazovky/RodiceUcet.tsx');
const klientZdroj = cti('../src/synthesis-id/klient.ts');

function mockFetch(handler: (url: string, telo: unknown, headers?: Record<string, string>) =>
  { status: number; telo: unknown } | 'offline'):
{ fetchFn: FetchFn; volani: { url: string; telo: unknown; headers?: Record<string, string> }[] } {
  const volani: { url: string; telo: unknown; headers?: Record<string, string> }[] = [];
  const fetchFn: FetchFn = async (url, init) => {
    const telo = init?.body ? JSON.parse(init.body) : undefined;
    volani.push({ url, telo, headers: init?.headers });
    const o = handler(url, telo, init?.headers);
    if (o === 'offline') throw new Error('offline');
    return { status: o.status, json: async () => o.telo };
  };
  return { fetchFn, volani };
}

async function prihlasenyKlient(handler: Parameters<typeof mockFetch>[0]) {
  const session = new PametovaSession();
  await session.ulozToken('token-matematiky');
  const { fetchFn, volani } = mockFetch(handler);
  return {
    session, volani,
    klient: new KlientSynthesisId(session, 'https://example.invalid', fetchFn),
  };
}

test('zapomenute heslo a znovu poslani overeni bez prihlaseni a bez tokenu', async () => {
  const { fetchFn, volani } = mockFetch(() => ({ status: 200, telo: { ok: true } }));
  const klient = new KlientSynthesisId(new PametovaSession(), 'https://example.invalid', fetchFn);
  await klient.zapomenuteHeslo(' Rodic@Example.cz ');
  await klient.posliOvereniZnovu(' Rodic@Example.cz ');
  assert.ok(volani[0].url.endsWith('/api/auth/reset-request'));
  assert.ok(volani[1].url.endsWith('/api/auth/resend-verification'));
  assert.deepEqual(volani[0].telo, { email: 'rodic@example.cz' });
  assert.deepEqual(volani[1].telo, { email: 'rodic@example.cz' });
  assert.equal(volani[0].headers?.authorization, undefined);
  assert.equal(volani[1].headers?.authorization, undefined);
});

test('veta o registraci podle prepinace, offline pravdive nevi', async () => {
  const otevrena = mockFetch(() => ({ status: 200, telo: { ok: true, flags: { registration: true } } }));
  assert.equal(await new KlientSynthesisId(
    new PametovaSession(), 'https://example.invalid', otevrena.fetchFn,
  ).registraceOtevrena(), true);
  assert.ok(otevrena.volani[0].url.endsWith('/api/features'));
  const zavrena = mockFetch(() => ({ status: 200, telo: { ok: true, flags: { registration: false } } }));
  assert.equal(await new KlientSynthesisId(
    new PametovaSession(), 'https://example.invalid', zavrena.fetchFn,
  ).registraceOtevrena(), false);
  const offline = mockFetch(() => 'offline');
  assert.equal(await new KlientSynthesisId(
    new PametovaSession(), 'https://example.invalid', offline.fetchFn,
  ).registraceOtevrena(), null);
  assert.equal(cs.ucetRegistraceZavrena, 'Registrace zatím není otevřená.');
  assert.equal(sk.ucetRegistraceZavrena, 'Registrácia zatiaľ nie je otvorená.');
});

test('cerstve prihlaseni odhlasi starou session, zamek nese dobu cekani', async () => {
  const { session, volani, klient } = await prihlasenyKlient((url) => url.endsWith('/login')
    ? { status: 200, telo: { ok: true, token: 'novy-token' } }
    : { status: 200, telo: { ok: true } });
  await klient.prihlasCerstve('rodic@example.cz', 'heslo123456789', 'matematika-test');
  assert.equal(await session.nactiToken(), 'novy-token');
  assert.equal(volani.length, 2);
  assert.ok(volani[1].url.endsWith('/api/v1/id/logout'));
  assert.equal(volani[1].headers?.authorization, 'Bearer token-matematiky');

  const zamceny = await prihlasenyKlient(() => ({
    status: 423, telo: { ok: false, code: 'account_locked', retryAfterSeconds: 120 },
  }));
  await assert.rejects(
    zamceny.klient.prihlasCerstve('rodic@example.cz', 'spatne'),
    (e: unknown) => e instanceof ChybaSynthesisId
      && e.code === 'account_locked' && e.retryAfterSeconds === 120,
  );
});

test('zarizeni: seznam bez tokenu, aktualni oznacene', async () => {
  const { klient } = await prihlasenyKlient(() => ({
    status: 200,
    telo: {
      ok: true,
      sessions: [
        {
          clientApp: 'matematika-se-samem', deviceId: 'matematika-1', deviceLabel: null,
          createdAt: '2026-12-18 07:00:00', expiresAt: '2027-01-18 07:00:00',
          lastSeenAt: '2026-12-18 07:30:00', current: true,
        },
        {
          clientApp: 'bezpecne-se-samem', deviceId: null, deviceLabel: 'Telefon',
          createdAt: '2026-12-17 07:00:00', expiresAt: '2027-01-17 07:00:00',
          lastSeenAt: null, current: false,
        },
      ],
    },
  }));
  const zarizeni = await klient.zarizeni();
  assert.equal(zarizeni.length, 2);
  assert.equal(zarizeni[0].current, true);
  assert.equal(zarizeni[1].clientApp, 'bezpecne-se-samem');
  assert.equal(zarizeni[1].deviceLabel, 'Telefon');
});

test('odhlasit ostatni s heslem, odhlasit vsude v poradi ostatni -> toto', async () => {
  const { session, volani, klient } = await prihlasenyKlient((url) => url.endsWith('/revoke-others')
    ? { status: 200, telo: { ok: true, revoked: 2 } }
    : { status: 200, telo: { ok: true } });
  assert.equal(await klient.odhlasOstatni('heslo123456789'), 2);
  assert.deepEqual(volani[0].telo, { password: 'heslo123456789' });
  assert.equal(await klient.odhlasVsude('heslo123456789'), 2);
  assert.ok(volani[1].url.endsWith('/revoke-others'));
  assert.ok(volani[2].url.endsWith('/api/v1/id/logout'));
  assert.equal(await session.nactiToken(), null);

  // Spatne heslo: ostatni zustavaji a toto zarizeni se neodhlasi.
  const spatne = await prihlasenyKlient(() => ({
    status: 401, telo: { ok: false, code: 'unauthorized' },
  }));
  await assert.rejects(spatne.klient.odhlasVsude('spatne'));
  assert.equal(spatne.volani.length, 1);
  assert.equal(await spatne.session.nactiToken(), 'token-matematiky');
});

test('zmena hesla posila soucasne a nove, server odhlasi ostatni', async () => {
  const { volani, klient } = await prihlasenyKlient(() => ({
    status: 200, telo: { ok: true, revokedSessions: 1 },
  }));
  assert.equal(await klient.zmenHeslo('stare-heslo-123', 'nove-heslo-4567'), 1);
  assert.ok(volani[0].url.endsWith('/api/v1/id/change-password'));
  assert.deepEqual(volani[0].telo, {
    currentPassword: 'stare-heslo-123', newPassword: 'nove-heslo-4567',
  });
  assert.ok(cs.hesloNove.includes('12'));
  assert.ok(sk.hesloNove.includes('12'));
});

test('export jen pres v1 bez udaju Sama, stary export se nikdy nevola', async () => {
  const { volani, klient } = await prihlasenyKlient(() => ({
    status: 200,
    telo: { ok: true, excludedScopes: ['bezpecne-se-samem'], documents: [] },
  }));
  const data = await klient.exportUctu('heslo123456789');
  assert.deepEqual(data.excludedScopes, ['bezpecne-se-samem']);
  assert.ok(volani[0].url.endsWith('/api/v1/id/account/export'));
  assert.deepEqual(volani[0].telo, { password: 'heslo123456789' });
  assert.ok(!klientZdroj.includes("'/api/account/export'"));
  assert.ok(!klientZdroj.includes("'/api/account/delete'"));
  assert.ok(cs.exportUctu.includes('bez údajů Bezpečně se Samem'));
  assert.ok(sk.exportUctu.includes('bez údajov Bezpečne so Samom'));
  assert.ok(cs.exportUctuPopis.includes('Úplný export celého účtu'));
});

test('smazani celeho uctu pres v1: heslo, opsany e-mail, token pryc', async () => {
  const { session, volani, klient } = await prihlasenyKlient(() => ({
    status: 200, telo: { ok: true, deleted: true },
  }));
  await klient.smazCelyUcet('heslo123456789', ' Rodic@Example.cz ');
  assert.ok(volani[0].url.endsWith('/api/v1/id/account/delete'));
  assert.deepEqual(volani[0].telo, {
    password: 'heslo123456789', confirmEmail: 'rodic@example.cz',
  });
  assert.equal(await session.nactiToken(), null);
});

test('smazani: jediny spravce organizace 409, potvrzeni az po varovani', async () => {
  let pokus = 0;
  const { session, volani, klient } = await prihlasenyKlient(() => {
    pokus += 1;
    return pokus === 1
      ? { status: 409, telo: { ok: false, code: 'organization_admin_last' } }
      : { status: 200, telo: { ok: true, deleted: true } };
  });
  await assert.rejects(
    klient.smazCelyUcet('heslo123456789', 'rodic@example.cz'),
    (e: unknown) => e instanceof ChybaSynthesisId && e.code === 'organization_admin_last',
  );
  assert.equal(await session.nactiToken(), 'token-matematiky');
  await klient.smazCelyUcet('heslo123456789', 'rodic@example.cz', true);
  assert.deepEqual(volani[1].telo, {
    password: 'heslo123456789',
    confirmEmail: 'rodic@example.cz',
    confirmOrganizationWithoutAdmin: true,
  });
  assert.equal(await session.nactiToken(), null);
  assert.ok(cs.smazatUcetOrgVarovani.includes('jediný správce'));
  assert.ok(sk.smazatUcetOrgVarovani.includes('jediný správca'));
});

test('lidske duvody synchronizace, surove kody se rodici neukazuji', () => {
  assert.equal(klicDuvoduSynchronizace('propojeni_vypnuto'), 'syncDuvodPropojeniVypnuto');
  assert.equal(klicDuvoduSynchronizace('neprihlaseno'), 'syncDuvodNeprihlaseno');
  assert.equal(klicDuvoduSynchronizace('feature_disabled'), 'syncDuvodVypnutoServer');
  assert.equal(klicDuvoduSynchronizace('consent_required'), 'syncDuvodSouhlas');
  assert.equal(klicDuvoduSynchronizace('offline'), 'syncDuvodOffline');
  assert.equal(klicDuvoduSynchronizace('cokoli-jineho'), 'syncDuvodJiny');
  for (const texty of [cs, sk]) {
    assert.ok(!('syncZastaveno' in texty));
    for (const klic of [
      'syncDuvodPropojeniVypnuto', 'syncDuvodNeprihlaseno', 'syncDuvodVypnutoServer',
      'syncDuvodSouhlas', 'syncDuvodOffline', 'syncDuvodJiny',
    ] as const) {
      assert.ok(!texty[klic].includes('_'), klic);
      assert.ok(!texty[klic].includes('{duvod}'), klic);
    }
  }
  assert.ok(!ucet.includes('syncZastaveno'));
  assert.ok(ucet.includes('klicDuvoduSynchronizace'));
});

test('UI: poradi sekci podle kontraktu, e-mail az za PINem', () => {
  const brana = ucet.indexOf('!props.odemceno');
  assert.ok(brana > 0);
  // Bez PINu: prihlaseni, zapomenute heslo, veta o registraci,
  // stav bez e-mailu.
  for (const znacka of ["'ucetPrihlasit'", "'ucetZapomenuteHeslo'", "'ucetRegistraceZavrena'",
    "'ucetNeprihlaseny'"]) {
    assert.ok(ucet.indexOf(znacka) > 0 && ucet.indexOf(znacka) < brana, znacka);
  }
  // Prihlaseno bez PINu ukazuje jen stav bez e-mailu.
  assert.ok(ucet.indexOf("'ucetPrihlasenoBezEmailu'") > brana);
  assert.ok(ucet.indexOf("'ucetPrihlasenoBezEmailu'") < ucet.indexOf("'ucetPrihlaseny'"));
  // E-mail, overeni a vse citlive az za PINem.
  for (const znacka of ["'ucetPrihlaseny'", "'ucetEmailOvereny'", "'ucetPoslatOvereniZnovu'",
    "'souhlasProfily'", "'syncTed'", "'zarizeniNadpis'", "'odhlasitOstatni'",
    "'odhlasitVsude'", "'hesloZmenit'", "'exportUctu'", "'smazatUcet'", "'ucetOdhlasit'"]) {
    assert.ok(ucet.indexOf(znacka) > brana, znacka);
  }
  // Poradi za PINem: souhlasy (profily, sync, propojeni) ->
  // sdilene profily -> synchronizace -> zarizeni -> heslo ->
  // data uctu -> odhlaseni na konci.
  const poradi = [
    "'souhlasProfily'", "'souhlasSync'", "'souhlasPropojeni'", "'sdileneProfily'",
    "'syncTed'", "'zarizeniNadpis'", "'hesloNadpis'", "'dataUctuNadpis'",
    "'exportUctu'", "'smazatUcet'", "'ucetOdhlasit'",
  ].map((z) => ucet.indexOf(z));
  assert.deepEqual(poradi, [...poradi].sort((a, b) => a - b));
});

test('UI: nacitani, offline a vyprsela session maji vlastni text', () => {
  for (const znacka of ["'ucetNacitani'", "'ucetOffline'", "'ucetSessionVyprsela'",
    "'ucetStavChyba'", "'ucetZkusitZnovu'"]) {
    assert.ok(ucet.includes(znacka), znacka);
  }
  assert.equal(cs.ucetNeprihlaseny,
    'Nepřihlášeno. Aplikace funguje plně i bez účtu, jen v tomto zařízení.');
  assert.ok(cs.ucetEmailOvereny.includes('ověřený ✓'));
  assert.ok(sk.ucetEmailOvereny.includes('overený ✓'));
  assert.equal(cs.ucetPrihlasit, 'Přihlásit se');
  assert.equal(cs.ucetOdhlasit, 'Odhlásit se');
  assert.equal(cs.ucetZapomenuteHeslo, 'Zapomněl/a jsem heslo');
  assert.equal(cs.smazatUcet, 'Smazat celý účet');
  assert.equal(sk.smazatUcet, 'Zmazať celý účet');
});
