import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cs, sk } from '../src/lokalizace/index.ts';
import { odeberProfil, pridejProfil, vytvorProfil } from '../src/jadro/profily.ts';
import { vychoziStav } from '../src/jadro/vychoziStav.ts';

// Jednotna rodicovska sekce (navrh 17. 12. 2026): rozcestnik v peti
// kategoriich, jedno tema na stranku. Za PINem jen chranene veci;
// instalace aktualizace bez PINu (Jiri 18. 12. 2026 06:18), klic
// pracovniho listu za PINem.
const cti = (cesta: string) => readFileSync(new URL(cesta, import.meta.url), 'utf8');
const rodice = cti('../src/obrazovky/Rodice.tsx');
const ucet = cti('../src/obrazovky/RodiceUcet.tsx');
const list = cti('../src/obrazovky/RodiceList.tsx');
const aktualizace = cti('../src/obrazovky/RodiceAktualizace.tsx');

const pinPolozky = [...rodice.matchAll(
  /\{ nazevKlic: '(\w+)', popisKlic: '\w+', pin: (true|false) \}/g,
)].map((m) => ({ klic: m[1], pin: m[2] === 'true' }));

test('rozcestnik: pet kategorii v jednotnem poradi CZ i SK', () => {
  const kategorie = [...rodice.matchAll(/id: '(dite|nastaveni|ucet|zabezpeceni|aplikace)', nazevKlic/g)]
    .map((m) => m[1]);
  assert.deepEqual(kategorie, ['dite', 'nastaveni', 'ucet', 'zabezpeceni', 'aplikace']);
  assert.equal(cs.kategorieDite, 'Dítě a učení');
  assert.equal(sk.kategorieDite, 'Dieťa a učenie');
  assert.equal(cs.kategorieUcet, 'Účet a propojení');
  assert.equal(cs.kategorieZabezpeceni, 'Zabezpečení a data');
  assert.equal(cs.kategorieAplikace, 'Aplikace');
  assert.ok(rodice.includes('hledatTema'), 'rozcestnik ma vyhledavani');
});

test('za PINem jen chranene polozky rozcestniku', () => {
  const zaPinem = pinPolozky.filter((p) => p.pin).map((p) => p.klic).sort();
  assert.deepEqual(zaPinem,
    ['profily', 'propojeniNadpis', 'smazatData', 'zaloha', 'zmenitPin']);
  const bezPinu = pinPolozky.filter((p) => !p.pin).map((p) => p.klic);
  for (const klic of [
    'prehledDovednosti', 'pracovniList', 'verejnaData', 'nastaveni',
    'ucetNadpis', 'licence', 'soukromiData', 'opravneniZarizeni',
    'aktualizaceNadpis', 'napovedaRodice', 'oAplikaci', 'kontakt',
  ]) {
    assert.ok(bezPinu.includes(klic), `${klic} ma byt bez PINu`);
  }
});

test('klic pracovniho listu jen za PINem, list bez PINu', () => {
  assert.ok(list.includes('klic && props.odemceno'));
  assert.ok(list.includes("'klicZaPin'"));
  assert.ok(list.indexOf("'vytvoritList'") < list.indexOf("'klicZaPin'"));
});

test('aktualizace vcetne instalace bez PINu, SHA overeni zustava', () => {
  assert.ok(!aktualizace.includes('odemceno'), 'aktualizace nesmi byt za PINem');
  assert.ok(aktualizace.includes('spustInstalator'));
  assert.ok(aktualizace.includes('stahniAOver'));
  for (const texty of [cs, sk]) {
    assert.ok(!texty.chraneneNastaveniPopis.toLowerCase().includes('instal'));
    assert.ok(!texty.napovedaSoukromiText.toLowerCase().includes('instal'));
  }
});

test('ucet: nazev Ucet rodice (Synthesis ID), prihlaseni bez PINu, souhlasy za PINem', () => {
  assert.equal(cs.ucetNadpis, 'Účet rodiče (Synthesis ID)');
  assert.equal(sk.ucetNadpis, 'Účet rodiča (Synthesis ID)');
  const brana = ucet.indexOf('!props.odemceno');
  assert.ok(brana > 0);
  assert.ok(ucet.indexOf("'ucetPrihlasit'") < brana);
  for (const znacka of ["'souhlasProfily'", "'syncTed'", "'ucetOdhlasit'"]) {
    assert.ok(ucet.indexOf(znacka) > brana, `${znacka} ma byt az za PIN branou`);
  }
});

test('texty CZ/SK nelzou o PINu u zalohy a klice listu', () => {
  assert.ok(cs.napovedaZalohaText.includes('za rodičovským PINem'));
  assert.ok(sk.napovedaZalohaText.includes('za rodičovským PINom'));
  assert.ok(!cs.napovedaZalohaText.includes('bez PINu'));
  assert.ok(!sk.napovedaZalohaText.includes('bez PINu'));
  assert.ok(cs.pracovniListPopis.includes('za rodičovským PINem'));
  assert.ok(sk.pracovniListPopis.includes('za rodičovským PINom'));
});

test('profily: pridat, prepnout, smazat vcetne dat profilu', () => {
  let stav = vychoziStav();
  const prvni = vytvorProfil('Prvni', 2);
  const druhy = vytvorProfil('Druhy', 4);
  assert.notEqual(prvni.id, druhy.id);
  stav = pridejProfil(pridejProfil(stav, prvni), druhy);
  assert.equal(stav.profily.length, 2);
  assert.equal(stav.aktivniProfilId, prvni.id);
  stav = { ...stav, aktivniProfilId: druhy.id };
  stav = {
    ...stav,
    dovednosti: { [druhy.id]: {} },
    sbirka: { [druhy.id]: [] },
    synthesisMapovani: { [druhy.id]: 'sdileny-1' },
  };
  const poSmazani = odeberProfil(stav, druhy.id);
  assert.deepEqual(poSmazani.profily.map((p) => p.id), [prvni.id]);
  assert.equal(poSmazani.aktivniProfilId, prvni.id);
  assert.ok(!(druhy.id in poSmazani.dovednosti));
  assert.ok(!(druhy.id in poSmazani.synthesisMapovani));
  // UI: pridani, prepnuti i smazani s potvrzenim jsou v karte profilu.
  for (const znacka of ["'pridatProfil'", "'prepnoutProfil'", "'smazatProfilPotvrzeni'"]) {
    assert.ok(rodice.includes(znacka), `chybi ${znacka}`);
  }
});

test('mazani dat: potvrzeni, smazani session a navrat na prvni spusteni', () => {
  assert.ok(rodice.includes("'smazatDataPotvrzeni'"));
  assert.ok(rodice.includes('platformniSession.smazToken()'));
  assert.ok(rodice.includes('props.onZmenaStavu(vychoziStav())'));
  const cisty = vychoziStav();
  assert.equal(cisty.prvniSpusteniHotovo, false);
  assert.deepEqual(cisty.profily, []);
  assert.equal(cisty.pin, null);
});

test('kontakt v kategorii Aplikace', () => {
  assert.ok(rodice.includes('sam@tatovacesta.cz'));
  assert.equal(cs.kontakt, 'Kontakt');
  assert.equal(sk.kontakt, 'Kontakt');
});
