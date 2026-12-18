import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { MERITKA_TEXTU, pomerKontrastu, tokenyPro } from '../src/design/pristupnost.ts';
import { ROZMERY } from '../src/design/tokeny.ts';
import { jeTablet, maxSirkaObsahu, sirkaPolozky } from '../src/design/rozlozeni.ts';
import { overNastaveni } from '../src/jadro/validace.ts';

test('velikost textu se promita do tokenu a roste', () => {
  assert.equal(tokenyPro('svetly', false, 'bezna').meritkoTextu, 1);
  assert.ok(MERITKA_TEXTU.velka > MERITKA_TEXTU.bezna);
  assert.ok(MERITKA_TEXTU.nejvetsi > MERITKA_TEXTU.velka);
  // Detsky text i v bezne velikosti drzi minimum 17 px.
  assert.ok(ROZMERY.textDite >= 17 && ROZMERY.textVedlejsi >= 15);
});

test('kontrastni rezim drzi WCAG pomer textu i tlacitka', () => {
  for (const vzhled of ['svetly', 'tmavy', 'oled'] as const) {
    const tokeny = tokenyPro(vzhled, true, 'bezna');
    assert.ok(pomerKontrastu(tokeny.text, tokeny.pozadi) >= 7, vzhled);
    assert.ok(pomerKontrastu(tokeny.textZtlumeny, tokeny.pozadi) >= 7, vzhled);
    assert.ok(pomerKontrastu(tokeny.naPrimarni, tokeny.primarni) >= 4.5, vzhled);
  }
});

test('nastaveni pristupnosti se validuje z uloziste i zalohy', () => {
  const ok = overNastaveni({ velikostTextu: 'nejvetsi', kontrast: true });
  assert.equal(ok.velikostTextu, 'nejvetsi');
  assert.equal(ok.kontrast, true);
  const spatne = overNastaveni({ velikostTextu: 'obri', kontrast: 'ano' });
  assert.equal(spatne.velikostTextu, 'bezna');
  assert.equal(spatne.kontrast, false);
});

test('dotykove cile: kazdy Pressable ma minHeight aspon 56', () => {
  assert.ok(ROZMERY.dotykMin >= 56);
  const soubory: string[] = [];
  const projdi = (dir: string) => {
    for (const polozka of readdirSync(dir, { withFileTypes: true })) {
      const cesta = join(dir, polozka.name);
      if (polozka.isDirectory()) projdi(cesta);
      else if (polozka.name.endsWith('.tsx')) soubory.push(cesta);
    }
  };
  projdi(new URL('../src', import.meta.url).pathname);
  let pressable = 0;
  for (const soubor of soubory) {
    const text = readFileSync(soubor, 'utf8');
    for (const shoda of text.matchAll(/<Pressable/g)) {
      pressable += 1;
      const blok = text.slice(shoda.index, shoda.index + 900);
      assert.match(blok, /minHeight: (Math\.max\(ROZMERY\.dotykMin|ROZMERY\.dotykMin|72)/,
        `${soubor}: Pressable bez dotykoveho cile 56+`);
      assert.match(blok, /accessibilityRole=/, `${soubor}: Pressable bez role`);
      assert.match(blok, /accessibilityLabel=/, `${soubor}: Pressable bez popisku`);
    }
  }
  assert.ok(pressable >= 9);
});

test('tabletove rozlozeni od 768 px, mobil jeden sloupec', () => {
  assert.equal(jeTablet(390), false);
  assert.equal(jeTablet(768), true);
  assert.equal(jeTablet(1024), true);
  assert.equal(sirkaPolozky(390), '100%');
  assert.equal(sirkaPolozky(1024), '48%');
  assert.ok(maxSirkaObsahu(1024) > maxSirkaObsahu(390));
});

import { prodlevaPoSpravneOdpovedi, rozlozeniMise } from '../src/design/rozlozeni.ts';

test('adaptivni mise: mensi vyska displeje znamena kompaktnejsi prvky', () => {
  const maly = rozlozeniMise(640);
  const poco = rozlozeniMise(873);
  const tablet = rozlozeniMise(1180);
  assert.equal(maly.rezim, 'velmiKompaktni');
  assert.equal(poco.rezim, 'stredni');
  assert.equal(tablet.rezim, 'velke');
  assert.ok(maly.odsazeni < poco.odsazeni && poco.odsazeni < tablet.odsazeni);
  assert.ok(maly.meritkoVizualu < poco.meritkoVizualu);
  assert.ok(maly.vyskaOdpovedi < tablet.vyskaOdpovedi);
  // Bezpecnostni minima plati v kazdem rezimu.
  for (const r of [maly, rozlozeniMise(740), poco, tablet]) {
    assert.ok(r.textDite >= 17, r.rezim);
    assert.ok(r.vyskaOdpovedi >= 56 && r.vyskaTlacitka >= 56, r.rezim);
  }
});

test('po spravne odpovedi klidna prodleva, v klidnem rezimu delsi', () => {
  assert.ok(prodlevaPoSpravneOdpovedi(20, false) >= 2400);
  assert.ok(prodlevaPoSpravneOdpovedi(20, true) > prodlevaPoSpravneOdpovedi(20, false));
  assert.ok(prodlevaPoSpravneOdpovedi(160, false) > prodlevaPoSpravneOdpovedi(20, false));
  assert.ok(prodlevaPoSpravneOdpovedi(1000, true) <= 5200);
});
