import { test } from 'node:test';
import assert from 'node:assert/strict';
import { jeFunkcePovolena, jeSvetPovoleny, vyhodnotLicenci } from '../src/licence/stav.ts';
import { VYCHOZI_STAV_LICENCE, type StavLicence } from '../src/licence/typy.ts';

const zaklad: StavLicence = {
  klicId: 'klic-1', typ: 'rodic', platnostDo: '2027-12-31T00:00:00Z',
  posledniOvereni: '2026-12-16T00:00:00Z', prepinace: { svety: {}, funkce: {} },
};

test('bez klice je licence neaktivni, ale prepinace nic neblokuji', () => {
  assert.equal(vyhodnotLicenci(VYCHOZI_STAV_LICENCE), 'neaktivni');
  assert.equal(jeSvetPovoleny(VYCHOZI_STAV_LICENCE, 'samuv-les'), true);
});

test('explicitni false prepinace svet i funkci zakaze', () => {
  const licence = { ...zaklad, prepinace: { svety: { 'samuv-les': false }, funkce: { synchronizace: false } } };
  assert.equal(jeSvetPovoleny(licence, 'samuv-les'), false);
  assert.equal(jeSvetPovoleny(licence, 'mestecko-obchod'), true);
  assert.equal(jeFunkcePovolena(licence, 'synchronizace'), false);
});

test('offline grace a expirace', () => {
  assert.equal(vyhodnotLicenci(zaklad, new Date('2026-12-20T00:00:00Z')), 'aktivni');
  assert.equal(vyhodnotLicenci(zaklad, new Date('2027-03-01T00:00:00Z')), 'offline-grace');
  assert.equal(vyhodnotLicenci(zaklad, new Date('2028-01-02T00:00:00Z')), 'expirovana');
});
