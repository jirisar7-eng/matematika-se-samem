import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../src/mise/index.ts';
import { prehledDovednosti, souhrnStavu } from '../src/rodice/prehled.ts';
import { TEMATA_NAPOVEDY } from '../src/rodice/napoveda.ts';
import { sestavPracovniList } from '../src/rodice/pracovniList.ts';
import { cs, sk, t } from '../src/lokalizace/index.ts';
import { polozkySbirky, postupMap } from '../src/jadro/sbirka.ts';
import { odmenyZaMisi } from '../src/jadro/odmeny.ts';
import { vychoziStav } from '../src/jadro/vychoziStav.ts';
import { miseProSvet } from '../src/mise/typy.ts';
import { INTERVALY_OPAKOVANI_DNU, jeZralaNaOpakovani, navrhOpakovani } from '../src/jadro/opakovani.ts';
import { miseKOpakovani } from '../src/mise/vyber.ts';
import type { ZaznamDovednosti } from '../src/jadro/typy.ts';

const zaznam = (
  id: string, stav: ZaznamDovednosti['stav'], predDny: number,
): ZaznamDovednosti => ({
  dovednostId: id, stav, pokusy: 6, uspesne: 5,
  aktualizovano: new Date(Date.now() - predDny * 86_400_000).toISOString(),
});

test('prehled dovednosti je v slovech, bez surovych dat a ID', () => {
  const skupiny = prehledDovednosti({
    'les-pocitani-do-5': zaznam('les-pocitani-do-5', 'jista', 1),
  });
  assert.ok(skupiny.length >= 2);
  const radky = skupiny.flatMap((s) => s.radky);
  assert.ok(radky.length >= 29);
  for (const radek of radky) {
    // Jen lokalizovane klice, zadne pokusy/procenta/ID v radku.
    assert.ok(!('pokusy' in radek) && !('uspesne' in radek));
    assert.ok(t('cs', radek.nazevKlic).length > 3);
    assert.ok(t('sk', radek.vysvetleniKlic).length > 10);
  }
  const souhrn = souhrnStavu(skupiny);
  assert.equal(souhrn.jista, 1);
  assert.equal(
    souhrn.nova + souhrn['uci-se'] + souhrn.zvlada + souhrn.jista, radky.length);
  // Stavy maji srozumitelne CZ i SK zneni.
  assert.equal(t('cs', 'stavJista'), 'jistá');
  assert.equal(t('sk', 'stavJista'), 'istá');
  // Do rocniku ditete: prvnak ma tri svety lesa.
  const prvni = prehledDovednosti({}, 1);
  assert.deepEqual(prvni.map((s) => s.svetId), ['les-mytina', 'les-spizirna', 'les-chaloupka']);
});

test('napoveda pro rodice ma temata v CZ i SK', () => {
  assert.ok(TEMATA_NAPOVEDY.length >= 6);
  for (const tema of TEMATA_NAPOVEDY) {
    assert.ok(cs[tema.textKlic].length > 40);
    assert.ok(sk[tema.textKlic].length > 40);
    assert.notEqual(cs[tema.textKlic], sk[tema.textKlic]);
  }
});

test('sbirka: nalepky s nazvy misi, cast mapy po celem svete', () => {
  const mise = miseProSvet('samuv-les');
  let stav = vychoziStav();
  for (const m of mise) stav = odmenyZaMisi(stav, 'p1', m, miseProSvet(m.svetId));
  const odmeny = stav.sbirka.p1;
  assert.equal(odmeny.filter((o) => o.druh === 'nalepka').length, mise.length);
  assert.equal(odmeny.filter((o) => o.druh === 'cast-mapy').length, 3);
  const polozky = polozkySbirky(odmeny);
  assert.ok(polozky.every((p) => p.miseNazevKlic || p.druh === 'cast-mapy'));
  const mapa = postupMap(odmeny).find((m) => m.svetId === 'les-chaloupka');
  assert.deepEqual(
    { ziskane: mapa?.ziskane, celkem: mapa?.celkem, hotova: mapa?.hotova },
    { ziskane: 7, celkem: 7, hotova: true });
  // Opakovane dokonceni neprida duplikaty (zadna mena).
  const znovu = odmenyZaMisi(stav, 'p1', mise[0], miseProSvet(mise[0].svetId));
  assert.equal(znovu.sbirka.p1.length, odmeny.length);
});

test('klidne opakovani: intervaly podle stavu, navrh mise', () => {
  const ted = new Date();
  assert.equal(INTERVALY_OPAKOVANI_DNU.nova, null);
  assert.equal(jeZralaNaOpakovani(zaznam('x', 'uci-se', 1), ted), false);
  assert.equal(jeZralaNaOpakovani(zaznam('x', 'uci-se', 3), ted), true);
  assert.equal(jeZralaNaOpakovani(zaznam('x', 'zvlada', 3), ted), false);
  assert.equal(jeZralaNaOpakovani(zaznam('x', 'zvlada', 6), ted), true);
  assert.equal(jeZralaNaOpakovani(zaznam('x', 'jista', 13), ted), false);
  assert.equal(jeZralaNaOpakovani(zaznam('x', 'jista', 15), ted), true);
  const mise = miseProSvet('samuv-les');
  const dovednost = mise[0].dovednostIds[0];
  const zaznamy = { [dovednost]: zaznam(dovednost, 'uci-se', 4) };
  assert.equal(navrhOpakovani(zaznamy, ted)?.dovednostId, dovednost);
  const navrh = miseKOpakovani('samuv-les', zaznamy, ted);
  assert.ok(navrh && navrh.dovednostIds.includes(dovednost));
  assert.equal(miseKOpakovani('samuv-les', {}, ted), null);
});

test('pracovni list z overenych sablon, bez dat ditete, s klicem', () => {
  const mise = miseProSvet('samuv-les')[4];
  const list = sestavPracovniList(mise, 'cs', 'test-seed');
  assert.ok(list.polozky.length >= 5);
  assert.ok(list.miseNazev.length > 3);
  for (const polozka of list.polozky) {
    assert.ok(polozka.zadani.length > 3 && !polozka.zadani.includes('{'));
    assert.ok(polozka.odpoved.length > 0);
  }
  // Deterministicky seed = stejny list; jiny jazyk = slovensky text.
  assert.deepEqual(sestavPracovniList(mise, 'cs', 'test-seed'), list);
  const skList = sestavPracovniList(mise, 'sk', 'test-seed');
  assert.notEqual(skList.polozky[0].zadani, list.polozky[0].zadani);
});
