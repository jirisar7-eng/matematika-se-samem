import assert from 'node:assert/strict';
import test from 'node:test';
import {
  jeDoporucenySvet, jeSvetViditelny, svetRocniku, viditelneSvety,
} from '../src/jadro/svetyRocniku.ts';
import { overProfil } from '../src/jadro/validace.ts';
import { SVETY, svetyProRocnik } from '../src/svety/svety.ts';
import { miseProSvet, vsechnyMise } from '../src/mise/index.ts';
import type { Profil } from '../src/jadro/typy.ts';

const profil = (rocnik: Profil['rocnik'], jenVlastniRocnik?: boolean): Profil =>
  ({ id: 'p1', jmeno: 'Jirik', rocnik, jenVlastniRocnik, vytvoreno: '' });

// Jiri 17. 12. 2026: vyber sveta neni za PINem, dite muze zkoumat
// vyssi rocniky i opakovat nizsi; vlastni rocnik je jen doporuceny.
test('dite vidi vsechny svety, vlastni rocnik prvni a doporuceny', () => {
  const viditelne = viditelneSvety(profil(2));
  assert.equal(viditelne.length, SVETY.length);
  assert.deepEqual(
    viditelne.slice(0, 4).map((s) => s.id),
    ['mestecko-brana', 'mestecko-ulice', 'mestecko-obchudek', 'mestecko-oslava'],
  );
  assert.equal(jeSvetViditelny(profil(2), 'les-mytina'), true);
  assert.equal(jeSvetViditelny(profil(2), 'kuchyne-hostina'), true);
  assert.equal(jeDoporucenySvet(profil(2), 'mestecko-ulice'), true);
  assert.equal(jeDoporucenySvet(profil(2), 'les-mytina'), false);
  assert.equal(viditelneSvety(null).length, SVETY.length);
  for (const r of [1, 2, 3, 4, 5] as const) {
    assert.equal(svetRocniku(profil(r))?.rocnik, r);
    assert.ok(viditelneSvety(profil(r)).slice(0, svetyProRocnik(r).length)
      .every((s) => s.rocnik === r));
  }
});

test('omezeni jen na vlastni rocnik je dobrovolne a vychozi vypnute', () => {
  assert.deepEqual(
    viditelneSvety(profil(2, true)).map((s) => s.id),
    ['mestecko-brana', 'mestecko-ulice', 'mestecko-obchudek', 'mestecko-oslava', 'vanoce-2'],
  );
  assert.equal(jeSvetViditelny(profil(2, true), 'les-mytina'), false);
  // Stare odmeny s puvodnim id sveta rocniku zustavaji viditelne.
  assert.equal(jeSvetViditelny(profil(2, true), 'mestecko-obchod'), true);
  assert.equal(jeSvetViditelny(profil(2, true), 'samuv-les'), false);
});

test('validace profilu: omezeni vychozi vypnute, stare pole se ignoruje', () => {
  const zaklad = { id: 'p1', jmeno: 'Jirik', rocnik: 2, vytvoreno: '' };
  assert.equal(overProfil(zaklad)?.jenVlastniRocnik, false);
  assert.equal(overProfil({ ...zaklad, jenVlastniRocnik: true })?.jenVlastniRocnik, true);
  assert.equal(overProfil({ ...zaklad, jenVlastniRocnik: 'ano' })?.jenVlastniRocnik, false);
  assert.equal(overProfil({ ...zaklad, vsechnySvety: false })?.jenVlastniRocnik, false);
});

// Jiri 17. 12. 2026: kazdy rocnik ma vice svetu podle uciva.
test('kazdy rocnik ma 3-4 svety a mise jsou rozdelene bez ztraty', () => {
  const pocty = [1, 2, 3, 4, 5].map((r) => svetyProRocnik(r as Profil['rocnik']).length);
  assert.deepEqual(pocty, [4, 5, 4, 4, 5]);
  assert.equal(SVETY.length, 22);
  const mise = vsechnyMise();
  assert.equal(mise.length, 173);
  // Kazda mise patri prave do jednoho sveta sveho rocniku, id nalepek unikatni.
  assert.equal(new Set(mise.map((m) => m.id)).size, 173);
  assert.equal(new Set(mise.map((m) => m.odmenaId)).size, 173);
  for (const svet of SVETY) {
    const miseSveta = miseProSvet(svet.id);
    assert.equal(miseSveta.length, svet.miseDo - svet.miseOd + 1, svet.id);
    assert.ok(miseSveta.every((m) => m.svetId === svet.id), svet.id);
  }
  // Puvodni id rocniku vraci vsechny mise rocniku (zpetna kompatibilita).
  assert.equal(miseProSvet('samuv-les').length, 19);
  assert.equal(miseProSvet('mestecko-obchod').length, 31);
  assert.equal(miseProSvet('samova-dilna').length, 34);
  assert.equal(miseProSvet('samova-vyprava').length, 37);
  assert.equal(miseProSvet('kuchyne-laborator').length, 37);
});
