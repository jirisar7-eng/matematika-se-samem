import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vychoziStav } from '../src/jadro/vychoziStav.ts';
import { odmenyZaMisi } from '../src/jadro/odmeny.ts';
import { miseProSvet } from '../src/mise/index.ts';
import { nastavPropojeni, odemceniPoMisi, neaktivniSynchronizator } from '../src/propojeni/odemceni.ts';
import { migruj } from '../src/jadro/uloziste.ts';

function stavSProfilem(zapnuto: boolean) {
  const s = vychoziStav();
  s.profily = [{ id: 'p1', jmeno: 'Test', rocnik: 2, vytvoreno: '' }];
  s.propojeniMiniher = zapnuto;
  return s;
}
test('opraveny prvek odemkne minihru, fronta offline', () => {
  let s = stavSProfilem(true);
  const mise = miseProSvet('mestecko-obchod').sort((a, b) => a.poradi - b.poradi);
  for (const m of mise.slice(0, 3)) {
    s = odmenyZaMisi(s, 'p1', m, mise);
    s = odemceniPoMisi(s, 'p1', m, mise);
  }
  assert.equal(s.odemceni.p1.length, 1);
  assert.equal(s.odemceni.p1[0].druh, 'prvek');
  assert.equal(s.odemceni.p1[0].odeslano, false);
  // opakovani nic neprida
  s = odemceniPoMisi(s, 'p1', mise[2], mise);
  assert.equal(s.odemceni.p1.length, 1);
});
test('vypnute propojeni negeneruje, zapnuti doplni', () => {
  let s = stavSProfilem(false);
  const mise = miseProSvet('samuv-les').sort((a, b) => a.poradi - b.poradi);
  for (const m of mise) { s = odmenyZaMisi(s, 'p1', m, mise); s = odemceniPoMisi(s, 'p1', m, mise); }
  assert.equal((s.odemceni.p1 ?? []).length, 0);
  s = nastavPropojeni(s, true, miseProSvet);
  const druhy = s.odemceni.p1.map((u) => u.druh).sort();
  assert.deepEqual(druhy, ['prvek', 'prvek', 'prvek', 'svet']);
});
test('synchronizator zatim nic neodesila, migrace drzi frontu', async () => {
  assert.deepEqual(await neaktivniSynchronizator.odesli([]), []);
  const s = stavSProfilem(true);
  s.odemceni = { p1: [{ id: 'svet:samuv-les', druh: 'svet', svetId: 'samuv-les', prvekId: null, minihraKlic: 'minihraVelkaSpecialni', vytvoreno: '', odeslano: false }] };
  const m = migruj(JSON.parse(JSON.stringify(s)));
  assert.equal(m.propojeniMiniher, true);
  assert.equal(m.odemceni.p1.length, 1);
});
