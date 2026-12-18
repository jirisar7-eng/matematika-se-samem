// Blok 2 nocni prace (16. 12. 2026): rozsirene testy a auditni regrese.
// Mise CZ/SK (vsech 158), PIN limit/obnova, zaloha validace, licence
// vynuceni, lokalizace parita, opakovani, sbirka, pristupnost tokeny,
// pracovni list s popisem obrazku a sit bez dat ditete.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { miseProSvet, vsechnyDovednosti, vsechnyMise } from '../src/mise/index.ts';
import { maTextMise, textMise } from '../src/svety/texty.ts';
import { textyLesCs } from '../src/svety/01-samuv-les/texty-cs.ts';
import { textyLesSk } from '../src/svety/01-samuv-les/texty-sk.ts';
import { textyMesteckoCs } from '../src/svety/02-mestecko-a-obchod/texty-cs.ts';
import { textyMesteckoSk } from '../src/svety/02-mestecko-a-obchod/texty-sk.ts';
import { cs, sk } from '../src/lokalizace/index.ts';
import { overPin, vytvorPinZaznam, vytvorSul } from '../src/jadro/pin.ts';
import {
  jePinZamceny, overStavOchranyPinu, prodlevaPoPokusech,
  zaznamenejNeuspesnyPin, zbyvaZamceniSekund,
} from '../src/jadro/pinOchrana.ts';
import { migruj } from '../src/jadro/uloziste.ts';
import { LIMITY_VALIDACE, overProfily } from '../src/jadro/validace.ts';
import { ChybaZalohy, exportujZalohu, obnovZeZalohy } from '../src/jadro/zaloha.ts';
import { vychoziStav } from '../src/jadro/vychoziStav.ts';
import { jeFunkcePovolena, jeSvetPovoleny, vyhodnotLicenci } from '../src/licence/stav.ts';
import { VYCHOZI_STAV_LICENCE } from '../src/licence/typy.ts';
import {
  INTERVALY_OPAKOVANI_DNU, jeZralaNaOpakovani, navrhOpakovani,
} from '../src/jadro/opakovani.ts';
import { miseKOpakovani } from '../src/mise/vyber.ts';
import { polozkySbirky, postupMap } from '../src/jadro/sbirka.ts';
import { odmenyZaMisi } from '../src/jadro/odmeny.ts';
import { MERITKA_TEXTU, pomerKontrastu, tokenyPro } from '../src/design/pristupnost.ts';
import { ROZMERY } from '../src/design/tokeny.ts';
import { jeTablet, maxSirkaObsahu, sirkaPolozky } from '../src/design/rozlozeni.ts';
import { popisVizualu, sestavPracovniList } from '../src/rodice/pracovniList.ts';
import { LIMIT_STAHOVANI_MS, vychoziStahovac } from '../src/data/cache.ts';
import type { StavAplikace, ZaznamDovednosti } from '../src/jadro/typy.ts';

const SRC = new URL('../src', import.meta.url).pathname;

function vsechnySoubory(dir: string, pripona: string): string[] {
  const vysledek: string[] = [];
  for (const polozka of readdirSync(dir, { withFileTypes: true })) {
    const cesta = join(dir, polozka.name);
    if (polozka.isDirectory()) vysledek.push(...vsechnySoubory(cesta, pripona));
    else if (polozka.name.endsWith(pripona)) vysledek.push(cesta);
  }
  return vysledek;
}

// --- Mise: vsech 158, CZ i SK ---

test('registr: 158 misi, jedinecne poradi/odmeny, dovednosti existuji', () => {
  const mise = vsechnyMise();
  assert.equal(mise.length, 158);
  assert.equal(new Set(mise.map((m) => m.id)).size, 158);
  assert.equal(new Set(mise.map((m) => m.poradi)).size, 158);
  assert.equal(new Set(mise.map((m) => m.odmenaId)).size, 158);
  const dovednosti = new Set(vsechnyDovednosti().map((d) => d.id));
  assert.equal(dovednosti.size, 129); // 16+23+29+32+29
  for (const m of mise) {
    assert.ok(m.pocetKroku >= 4 && m.pocetKroku <= 7, m.id);
    assert.ok(m.pocetVariaci >= 30, `${m.id}: malo variaci ${m.pocetVariaci}`);
    for (const d of m.dovednostIds) assert.ok(dovednosti.has(d), `${m.id}/${d}`);
    for (const klic of [m.nazevKlic, m.pribehKlic, m.cilKlic]) {
      assert.ok(maTextMise(klic), `${m.id}: chybi text ${klic} CZ/SK`);
    }
  }
  for (const d of vsechnyDovednosti()) {
    assert.ok(d.nazevKlic in cs && d.nazevKlic in sk, `dovednost ${d.id}`);
    assert.ok(mise.some((m) => m.dovednostIds.includes(d.id)), `dovednost ${d.id} bez mise`);
  }
});

test('vsech 158 misi CZ/SK: texty, parametry, moznosti a odpovedi (40 seedu)', () => {
  for (const mise of vsechnyMise()) {
    for (let seed = 1; seed <= 40; seed++) {
      const ulohy = mise.generuj(seed);
      assert.equal(ulohy.length, mise.pocetKroku, mise.id);
      const vse = [mise.generujUkazku(seed), ...ulohy];
      const podpisy = new Set<string>();
      for (const uloha of vse) {
        assert.ok(mise.dovednostIds.includes(uloha.dovednostId), `${mise.id}/${uloha.id}`);
        assert.equal(
          uloha.moznosti.filter((o) => o.id === uloha.spravnaId).length, 1,
          `${mise.id}/${uloha.id}: prave jedna spravna`);
        assert.ok(uloha.moznosti.length >= 2 && uloha.moznosti.length <= 4);
        const hodnoty = uloha.moznosti
          .map((o) => o.hodnota).filter((h) => h !== undefined);
        assert.equal(new Set(hodnoty).size, hodnoty.length, `${mise.id}/${uloha.id} duplicity`);
        assert.ok(hodnoty.every((h) => h >= 0
          || uloha.zadaniKlic.startsWith('zadani.v4.teplota.')),
        `${mise.id}/${uloha.id} zaporna moznost mimo teploty`);
        for (const jazyk of ['cs', 'sk'] as const) {
          for (const klic of [uloha.zadaniKlic, ...uloha.napovedyKlice, uloha.vysvetleniKlic]) {
            assert.ok(maTextMise(klic), `${mise.id}: chybi ${klic}`);
            const text = textMise(jazyk, klic, uloha.parametry);
            assert.doesNotMatch(text, /\{\w+\}/, `${mise.id}/${uloha.id} ${jazyk} ${klic}: ${text}`);
            assert.notEqual(text, klic);
          }
        }
        podpisy.add(`${uloha.zadaniKlic}|${JSON.stringify(uloha.parametry)}|${JSON.stringify(uloha.vizual)}`);
      }
      assert.equal(podpisy.size, vse.length, `${mise.id} seed ${seed}: opakovane ulohy`);
    }
  }
});

// --- PIN: limit, obnova, hostile stav ---

test('PIN limit: presna rada prodlev, vyprseni a strop', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 20].map(prodlevaPoPokusech),
    [0, 0, 0, 30, 60, 120, 240, 300, 300]);
  let ochrana = { neuspesnePokusy: 0, zamcenoDo: null as number | null };
  const ted = 5_000_000;
  for (let i = 0; i < 3; i++) ochrana = zaznamenejNeuspesnyPin(ochrana, ted);
  assert.equal(zbyvaZamceniSekund(ochrana, ted), 30);
  assert.equal(zbyvaZamceniSekund(ochrana, ted + 29_500), 1);
  assert.equal(jePinZamceny(ochrana, ted + 30_000), false);
  // Dalsi neuspech po vyprseni prodlevu zdvojnasobi, ne resetuje.
  ochrana = zaznamenejNeuspesnyPin(ochrana, ted + 31_000);
  assert.equal(zbyvaZamceniSekund(ochrana, ted + 31_000), 60);
});

test('PIN ochrana z uloziste: hostile hodnoty se normalizuji', () => {
  assert.deepEqual(overStavOchranyPinu(null), { neuspesnePokusy: 0, zamcenoDo: null });
  assert.deepEqual(overStavOchranyPinu('x'), { neuspesnePokusy: 0, zamcenoDo: null });
  assert.deepEqual(
    overStavOchranyPinu({ neuspesnePokusy: -5, zamcenoDo: 'zitra' }),
    { neuspesnePokusy: 0, zamcenoDo: null });
  assert.deepEqual(
    overStavOchranyPinu({ neuspesnePokusy: 3.9, zamcenoDo: Number.NaN }),
    { neuspesnePokusy: 3, zamcenoDo: null });
});

test('PIN overeni: spatny format, chybejici zaznam a sul', () => {
  const zaznam = vytvorPinZaznam('123456', 'sul-a');
  assert.equal(overPin('123456', zaznam), true);
  assert.equal(overPin('12345', zaznam), false);
  assert.equal(overPin('1234567', zaznam), false);
  assert.equal(overPin('abcdef', zaznam), false);
  assert.equal(overPin('123456', null), false);
  // Stejny PIN, jina sul -> jiny hash (sul skutecne soli).
  assert.notEqual(vytvorPinZaznam('1234', 'sul-a').hash, vytvorPinZaznam('1234', 'sul-b').hash);
  assert.throws(() => vytvorSul(() => new Uint8Array(8)));
  assert.match(vytvorSul((n) => new Uint8Array(n).fill(255)), /^f{32}$/);
});

// --- Zaloha a migrace: hostile vstupy ---

function soucasnyStav(): StavAplikace {
  return {
    ...vychoziStav(),
    prvniSpusteniHotovo: true,
    pin: vytvorPinZaznam('1234', 'sul-zarizeni'),
    pinOchrana: { neuspesnePokusy: 2, zamcenoDo: null },
    profily: [{ id: 'p1', jmeno: 'A', rocnik: 1 as const, vytvoreno: '' }],
    aktivniProfilId: 'p1',
  };
}

function zalohaText(data: unknown): string {
  return JSON.stringify({
    format: 'matematika-se-samem-zaloha', verze: 1,
    exportovano: '2026-12-16T00:00:00Z', data,
  });
}

test('zaloha nemuze znovu otevrit prvni spusteni ani obejit PIN', () => {
  const soucasny = soucasnyStav();
  const obnoveny = obnovZeZalohy(zalohaText({
    prvniSpusteniHotovo: false,
    profily: [{ id: 'p9', jmeno: 'B', rocnik: 2, vytvoreno: '' }],
    pin: { sul: 'cizi', hash: 'cizi' },
    pinOchrana: { neuspesnePokusy: 0, zamcenoDo: null },
  }), soucasny);
  assert.equal(obnoveny.prvniSpusteniHotovo, true);
  assert.deepEqual(obnoveny.pin, soucasny.pin);
  assert.deepEqual(obnoveny.pinOchrana, soucasny.pinOchrana);
});

test('zaloha bez platneho profilu se odmitne, stav zustane', () => {
  const soucasny = soucasnyStav();
  for (const profily of [[], [{ id: 'x', jmeno: '', rocnik: 1 }], ['nesmysl']]) {
    assert.throws(
      () => obnovZeZalohy(zalohaText({ profily }), soucasny), ChybaZalohy);
  }
  assert.equal(soucasny.profily.length, 1);
});

test('validace limituje velikost a deduplikuje (zaloha i uloziste)', () => {
  const obnoveny = obnovZeZalohy(zalohaText({
    profily: [
      { id: 'x', jmeno: 'A'.repeat(100_000), rocnik: 1 },
      { id: 'x', jmeno: 'Duplicita', rocnik: 2 },
    ],
    dovednosti: {
      x: {
        d1: { stav: 'jista', pokusy: 1, uspesne: 999 },
        ...Object.fromEntries(Array.from({ length: 5000 }, (_, i) => [
          `d${i + 2}`, { stav: 'jista', pokusy: 10, uspesne: 10 },
        ])),
      },
    },
    sbirka: {
      x: Array.from({ length: 1000 }, () => ({ id: 'nalepka-a', druh: 'nalepka' })),
    },
  }), soucasnyStav());
  assert.equal(obnoveny.profily.length, 1);
  assert.equal(obnoveny.profily[0].jmeno.length, LIMITY_VALIDACE.maxDelkaJmena);
  assert.ok(Object.keys(obnoveny.dovednosti.x).length
    <= LIMITY_VALIDACE.maxDovednostiNaProfil);
  assert.equal(obnoveny.dovednosti.x.d1.uspesne, 1);
  assert.equal(obnoveny.sbirka.x.length, 1);
  assert.equal(overProfily(Array.from({ length: 50 }, (_, i) => (
    { id: `p${i}`, jmeno: 'A', rocnik: 1 }))).length, LIMITY_VALIDACE.maxProfily);
});

test('migrace invariant: hotovo jen s PINem a profilem', () => {
  const bezPinu = migruj({
    prvniSpusteniHotovo: true,
    profily: [{ id: 'p1', jmeno: 'A', rocnik: 1 }],
  });
  assert.equal(bezPinu.prvniSpusteniHotovo, false);
  const bezProfilu = migruj({
    prvniSpusteniHotovo: true, profily: [], pin: { sul: 's', hash: 'h' },
  });
  assert.equal(bezProfilu.prvniSpusteniHotovo, false);
  const vPoradku = migruj({
    prvniSpusteniHotovo: true,
    profily: [{ id: 'p1', jmeno: 'A', rocnik: 1 }],
    pin: { sul: 's', hash: 'h' },
  });
  assert.equal(vPoradku.prvniSpusteniHotovo, true);
});

test('export zalohy: zadny klic pin ani ochrana v celem JSON', () => {
  const text = exportujZalohu(soucasnyStav());
  const parsed = JSON.parse(text);
  assert.equal('pin' in parsed.data, false);
  assert.equal('pinOchrana' in parsed.data, false);
  assert.doesNotMatch(text, /sul-zarizeni/);
});

// --- Licence: vynuceni prepinacu ---

test('licence: hranice expirace a offline grace', () => {
  const zaklad = {
    ...VYCHOZI_STAV_LICENCE,
    klicId: 'k1', typ: 'rodic' as const,
    platnostDo: '2027-01-31T00:00:00Z',
    posledniOvereni: '2027-01-01T00:00:00Z',
  };
  assert.equal(vyhodnotLicenci(zaklad, new Date('2027-01-31T00:00:00Z')), 'aktivni');
  assert.equal(vyhodnotLicenci(zaklad, new Date('2027-02-01T00:00:00Z')), 'expirovana');
  assert.equal(
    vyhodnotLicenci({ ...zaklad, platnostDo: null }, new Date('2027-01-31T00:00:00Z')),
    'aktivni');
  assert.equal(
    vyhodnotLicenci({ ...zaklad, platnostDo: null }, new Date('2027-02-15T00:00:00Z')),
    'offline-grace');
  // Bez klice ani bez overeni se hrani nikdy neblokuje.
  assert.equal(jeSvetPovoleny(VYCHOZI_STAV_LICENCE, 'samova-dilna'), true);
  assert.equal(jeFunkcePovolena(VYCHOZI_STAV_LICENCE, 'sync'), true);
  const vypnuto = {
    ...VYCHOZI_STAV_LICENCE,
    prepinace: { svety: { 'samova-dilna': false }, funkce: { sync: false } },
  };
  assert.equal(jeSvetPovoleny(vypnuto, 'samova-dilna'), false);
  assert.equal(jeSvetPovoleny(vypnuto, 'samuv-les'), true);
  assert.equal(jeFunkcePovolena(vypnuto, 'sync'), false);
  assert.equal(jeFunkcePovolena(vypnuto, 'statistics'), true);
});

test('licencni brana sveta je v App pro vsechny vstupy, ne jen mapu', () => {
  const app = readFileSync(join(SRC, 'App.tsx'), 'utf8');
  assert.match(app, /jeSvetPovoleny\(licence, svetId\)/);
  // Zadny primy vstup do sveta mimo branu otevriSvet (krome zavreni).
  const prime = [...app.matchAll(/setOtevrenySvet\((?!null)/g)];
  assert.equal(prime.length, 1, 'setOtevrenySvet jen uvnitr otevriSvet');
  const mapa = readFileSync(join(SRC, 'obrazovky/MapaSveta.tsx'), 'utf8');
  assert.match(mapa, /jeSvetPovoleny/);
  assert.match(mapa, /disabled=\{!povoleny\}/);
});

// --- Lokalizace: parita vcetne placeholderu ---

test('lokalizace parita klicu a placeholderu (UI, les, mestecko)', () => {
  const sady: Array<[string, Record<string, string>, Record<string, string>]> = [
    ['ui', cs, sk],
    ['les', textyLesCs, textyLesSk],
    ['mestecko', textyMesteckoCs, textyMesteckoSk],
  ];
  for (const [nazev, cz, skTexty] of sady) {
    assert.deepEqual(Object.keys(skTexty).sort(), Object.keys(cz).sort(), nazev);
    for (const klic of Object.keys(cz)) {
      const parametry = (text: string) => [...new Set([...text.matchAll(/\{(\w+)[|#}]/g)].map((m) => m[1]))].sort();
      assert.deepEqual(parametry(skTexty[klic]), parametry(cz[klic]),
        `${nazev}/${klic}: placeholdery CZ/SK`);
      assert.ok(cz[klic].trim().length > 0 && skTexty[klic].trim().length > 0,
        `${nazev}/${klic}: prazdny text`);
    }
  }
});

// --- Opakovani a sbirka ---

function zaznam(stav: ZaznamDovednosti['stav'], predDny: number): ZaznamDovednosti {
  const ted = new Date('2026-12-16T12:00:00Z');
  return {
    dovednostId: `d-${stav}-${predDny}`, stav, pokusy: 5, uspesne: 4,
    aktualizovano: new Date(ted.getTime() - predDny * 86_400_000).toISOString(),
  };
}

test('opakovani: presne hranice intervalu, nova nikdy, budoucnost ne', () => {
  const ted = new Date('2026-12-16T12:00:00Z');
  assert.deepEqual(INTERVALY_OPAKOVANI_DNU,
    { nova: null, 'uci-se': 2, zvlada: 5, jista: 14 });
  assert.equal(jeZralaNaOpakovani(zaznam('nova', 365), ted), false);
  assert.equal(jeZralaNaOpakovani(zaznam('uci-se', 1), ted), false);
  assert.equal(jeZralaNaOpakovani(zaznam('uci-se', 2), ted), true);
  assert.equal(jeZralaNaOpakovani(zaznam('zvlada', 5), ted), true);
  assert.equal(jeZralaNaOpakovani(zaznam('jista', 13), ted), false);
  assert.equal(jeZralaNaOpakovani(zaznam('jista', 14), ted), true);
  assert.equal(jeZralaNaOpakovani(zaznam('zvlada', -3), ted), false);
  assert.equal(jeZralaNaOpakovani(
    { ...zaznam('zvlada', 30), aktualizovano: 'nesmysl' }, ted), false);
  assert.equal(jeZralaNaOpakovani(
    { ...zaznam('zvlada', 30), pokusy: 0 }, ted), false);
});

test('opakovani: navrh bere nejdele neprocvicovanou, mise existuje', () => {
  const ted = new Date('2026-12-16T12:00:00Z');
  const zaznamy = {
    a: { ...zaznam('zvlada', 6), dovednostId: 'les-scitani-do-10' },
    b: { ...zaznam('zvlada', 20), dovednostId: 'les-odcitani-do-10' },
  };
  assert.equal(navrhOpakovani(zaznamy, ted)?.dovednostId, 'les-odcitani-do-10');
  assert.equal(navrhOpakovani({}, ted), null);
  const mise = miseKOpakovani('samuv-les', zaznamy, ted);
  assert.ok(mise && mise.svetId.startsWith('les-'));
  assert.equal(miseKOpakovani('samova-dilna', zaznamy, ted), null);
});

test('sbirka: cast mapy az po celem svete, duplicity a nezname odmeny', () => {
  const miseLesa = miseProSvet('samuv-les');
  let stav = soucasnyStav();
  for (const mise of miseLesa.slice(0, -1)) {
    stav = odmenyZaMisi(stav, 'p1', mise, miseProSvet(mise.svetId));
  }
  assert.equal(postupMap(stav.sbirka.p1).find((p) => p.svetId === 'les-chaloupka')?.hotova, false);
  stav = odmenyZaMisi(stav, 'p1', miseLesa[miseLesa.length - 1], miseProSvet(miseLesa[miseLesa.length - 1].svetId));
  const postup = postupMap(stav.sbirka.p1).find((p) => p.svetId === 'les-chaloupka');
  assert.deepEqual(
    { ziskane: postup?.ziskane, celkem: postup?.celkem, hotova: postup?.hotova },
    { ziskane: 7, celkem: 7, hotova: true });
  // Opakovane dokonceni neprida duplicitni nalepku ani cast mapy.
  const znovu = odmenyZaMisi(stav, 'p1', miseLesa[0], miseProSvet(miseLesa[0].svetId));
  assert.equal(znovu.sbirka.p1.length, stav.sbirka.p1.length);
  const polozky = polozkySbirky([
    { id: 'cast-mapy-samuv-les', druh: 'cast-mapy', ziskano: '' },
    { id: 'neznama-odmena', druh: 'nalepka', ziskano: '' },
  ]);
  assert.equal(polozky[0].svetId, 'samuv-les');
  assert.equal(polozky[1].miseNazevKlic, null);
});

// --- Pristupnost tokeny ---

test('pristupnost: vsechny palety drzi kontrast textu i tlacitka', () => {
  for (const vzhled of ['svetly', 'tmavy', 'oled'] as const) {
    for (const kontrast of [false, true]) {
      const tokeny = tokenyPro(vzhled, kontrast, 'bezna');
      const popis = `${vzhled}/${kontrast ? 'kontrast' : 'bezny'}`;
      assert.ok(pomerKontrastu(tokeny.text, tokeny.pozadi) >= 4.5, popis);
      assert.ok(pomerKontrastu(tokeny.text, tokeny.povrch) >= 4.5, popis);
      assert.ok(pomerKontrastu(tokeny.textZtlumeny, tokeny.pozadi) >= 4.5, popis);
      assert.ok(pomerKontrastu(tokeny.textZtlumeny, tokeny.povrch) >= 4.5, popis);
      assert.ok(pomerKontrastu(tokeny.naPrimarni, tokeny.primarni) >= 4.5, popis);
      if (kontrast) {
        assert.ok(pomerKontrastu(tokeny.text, tokeny.pozadi) >= 7, popis);
        assert.ok(pomerKontrastu(tokeny.akcent, tokeny.pozadi) >= 4.5, popis);
      }
    }
  }
  assert.ok(MERITKA_TEXTU.bezna < MERITKA_TEXTU.velka);
  assert.ok(MERITKA_TEXTU.velka < MERITKA_TEXTU.nejvetsi);
  // Nejvetsi text: detsky text aspon 24 px, vedlejsi aspon 20 px.
  assert.ok(ROZMERY.textDite * MERITKA_TEXTU.nejvetsi >= 24);
  assert.ok(ROZMERY.textVedlejsi * MERITKA_TEXTU.nejvetsi >= 20);
  assert.equal(jeTablet(767), false);
  assert.equal(jeTablet(768), true);
  assert.equal(sirkaPolozky(767), '100%');
  assert.equal(sirkaPolozky(768), '48%');
  assert.ok(maxSirkaObsahu(390) <= 720 && maxSirkaObsahu(1024) <= 1024);
});

// --- Pracovni list: resitelny na papire ---

test('pracovni list: kazda polozka vsech misi ma cisla nebo popis obrazku', () => {
  for (const mise of vsechnyMise()) {
    for (const jazyk of ['cs', 'sk'] as const) {
      const list = sestavPracovniList(mise, jazyk, 'blok2');
      assert.equal(list.polozky.length, mise.pocetKroku + 1, mise.id);
      for (const polozka of list.polozky) {
        assert.ok(polozka.odpoved.length > 0, `${mise.id}: chybi odpoved v klici`);
        assert.doesNotMatch(polozka.zadani, /\{\w+\}/, `${mise.id}: ${polozka.zadani}`);
      }
    }
  }
  // Konkretni popisy: mince, hodiny, skupiny s preskrtnutim.
  assert.match(
    popisVizualu('cs', { typ: 'mince', hodnoty: [10, 5, 1] }) ?? '', /10, 5, 1/);
  assert.match(
    popisVizualu('sk', { typ: 'hodiny', hodina: 3, minuta: 30 }) ?? '', /6.*3/);
  assert.equal(
    popisVizualu('cs', {
      typ: 'skupiny', skupiny: [{ predmet: 'jablko', pocet: 5, preskrtnuto: 2 }],
    }),
    '●●●✕✕');
  assert.equal(popisVizualu('cs', { typ: 'zadny' }), null);
});

// --- Bezpecnost a soukromi: staticke kontroly ---

test('sit jen verejna data a ucet Synthesis ID, bez http', () => {
  const soubory = [
    ...vsechnySoubory(SRC, '.ts'), ...vsechnySoubory(SRC, '.tsx'),
  ];
  for (const soubor of soubory) {
    const text = readFileSync(soubor, 'utf8');
    assert.doesNotMatch(text, /http:\/\//, `${soubor}: nebezpecne http`);
    assert.doesNotMatch(text, /console\.(log|warn|error)/, `${soubor}: console`);
    if (/fetch\(/.test(text)) {
      assert.match(soubor, /src\/(data\/cache|synthesis-id\/klient)\.ts$/, `${soubor}: fetch mimo data/cache a synthesis-id/klient`);
    }
    // Zadna analytics ani reklamni SDK v kodu.
    assert.doesNotMatch(text, /analytics|admob|firebase|segment|sentry/i, soubor);
  }
  const pocasi = readFileSync(join(SRC, 'data/pocasi.ts'), 'utf8');
  // Pevne souradnice Prahy, nikdy poloha ditete ani profil v URL.
  assert.match(pocasi, /50\.0755/);
  assert.doesNotMatch(pocasi, /geolocation|getCurrentPosition|profil|jmeno/i);
});

test('stahovani verejnych dat ma casovy limit a abort', async () => {
  assert.ok(LIMIT_STAHOVANI_MS >= 1000 && LIMIT_STAHOVANI_MS <= 15000);
  const puvodniFetch = globalThis.fetch;
  let signal: AbortSignal | undefined;
  globalThis.fetch = (async (_url: unknown, init?: { signal?: AbortSignal }) => {
    signal = init?.signal;
    return { ok: true, text: async () => '', json: async () => ({}) };
  }) as typeof fetch;
  try {
    const odpoved = await vychoziStahovac('https://example.invalid/data');
    assert.equal(odpoved.ok, true);
    assert.ok(signal instanceof AbortSignal);
  } finally {
    globalThis.fetch = puvodniFetch;
  }
});

test('rodicovska cast: zamknuti tlacitkem i na pozadi aplikace', () => {
  const app = readFileSync(join(SRC, 'App.tsx'), 'utf8');
  assert.match(app, /AppState\.addEventListener/);
  assert.match(app, /setRodiceOdemceno\(false\)/);
  const rodice = readFileSync(join(SRC, 'obrazovky/Rodice.tsx'), 'utf8');
  assert.match(rodice, /onZamknuti/);
  assert.match(rodice, /obnovZeZalohy\(obnovaText, props\.stav\)/);
  const prvni = readFileSync(join(SRC, 'obrazovky/PrvniSpusteni.tsx'), 'utf8');
  assert.match(prvni, /pinZnovu/);
  assert.match(prvni, /maxLength=\{40\}/);
});
