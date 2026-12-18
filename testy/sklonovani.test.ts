import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dosad, tvarPodlePoctu } from '../src/lokalizace/index.ts';
import { textMise } from '../src/svety/texty.ts';

// Skloňování podle počtu (Jiří 17. 12. 2026): 1 / 2-4 / 5+,
// složené číslovky 21, 22, 25 mají třetí tvar (21 knih, 22 knih).
const HRANICE: Array<[number, string]> = [
  [1, 'kniha'], [2, 'knihy'], [4, 'knihy'], [5, 'knih'],
  [21, 'knih'], [22, 'knih'], [25, 'knih'],
];

test('tvar podle poctu na hranicich 1/2/4/5/21/22/25', () => {
  for (const [pocet, tvar] of HRANICE) {
    assert.equal(tvarPodlePoctu(pocet, 'kniha', 'knihy', 'knih'), tvar, `pocet ${pocet}`);
    assert.equal(dosad('{a|kniha|knihy|knih}', { a: pocet }), `${pocet} ${tvar}`);
  }
  assert.equal(dosad('{a|kniha|knihy|knih}', { a: 0 }), '0 knih');
});

test('shoda slovesa podle poctu', () => {
  assert.equal(dosad('{a#je|jsou|je}', { a: 1 }), 'je');
  assert.equal(dosad('{a#je|jsou|je}', { a: 3 }), 'jsou');
  assert.equal(dosad('{a#je|jsou|je}', { a: 7 }), 'je');
  assert.equal(dosad('{a#je|sú|je}', { a: 22 }), 'je');
});

test('CZ zadani sklonuje knihy, balonky a cas', () => {
  assert.match(textMise('cs', 'zadani.prechodPlus.knihy', { a: 1, b: 2 }),
    /je na polici 1 kniha/);
  assert.match(textMise('cs', 'zadani.prechodPlus.knihy', { a: 3, b: 2 }),
    /jsou na polici 3 knihy/);
  assert.match(textMise('cs', 'zadani.prechodPlus.knihy', { a: 7, b: 2 }),
    /je na polici 7 knih/);
  assert.match(textMise('cs', 'zadani.prechodPlus.balonky', { a: 1, b: 2 }), /nafoukl 1 balonek/);
  assert.match(textMise('cs', 'zadani.prechodPlus.balonky', { a: 5, b: 2 }), /nafoukl 5 balonků/);
  assert.match(textMise('cs', 'zadani.prechodMinus.balonky', { a: 9, b: 1 }),
    /bylo 9 balonků a 1 balonek odletěl/);
  assert.equal(textMise('cs', 'zadani.cas.tydnyNaDny', { a: 1 }), 'Kolik dní je 1 týden?');
  assert.equal(textMise('cs', 'zadani.cas.tydnyNaDny', { a: 2 }), 'Kolik dní jsou 2 týdny?');
  assert.equal(textMise('cs', 'zadani.cas.tydnyNaDny', { a: 5 }), 'Kolik dní je 5 týdnů?');
  assert.equal(textMise('cs', 'vysvetleni.cas.tydnyNaDny', { a: 21, vysledek: 147 }),
    '21 týdnů je 147 dní.');
});

test('SK zadani sklonuje knihy, balony, centy a cas', () => {
  assert.match(textMise('sk', 'zadani.prechodPlus.knihy', { a: 1, b: 2 }),
    /je na polici 1 kniha/);
  assert.match(textMise('sk', 'zadani.prechodPlus.knihy', { a: 4, b: 2 }),
    /sú na polici 4 knihy/);
  assert.match(textMise('sk', 'zadani.prechodPlus.knihy', { a: 25, b: 2 }),
    /je na polici 25 kníh/);
  assert.match(textMise('sk', 'zadani.prechodPlus.balonky', { a: 2, b: 2 }), /nafúkal 2 balóny/);
  assert.match(textMise('sk', 'zadani.mince.zaplat', { a: 1, b: 2 }),
    /stojí 1 cent\. Sam platí mincou 2 centy/);
  assert.match(textMise('sk', 'zadani.mince.zaplat', { a: 22, b: 50 }),
    /stojí 22 centov\. Sam platí mincou 50 centov/);
  assert.equal(textMise('sk', 'zadani.cas.tydnyNaDny', { a: 1 }), 'Koľko dní je 1 týždeň?');
  assert.equal(textMise('sk', 'zadani.cas.tydnyNaDny', { a: 3 }), 'Koľko dní sú 3 týždne?');
  assert.equal(textMise('sk', 'vysvetleni.cas.tydnyNaDny', { a: 22, vysledek: 154 }),
    '22 týždňov je 154 dní.');
});

test('jednotky, meny a pady po predlozkach', () => {
  assert.match(textMise('cs', 'zadani.jednotky.kgG', { a: 1 }), /je 1 kilogram\?/);
  assert.match(textMise('cs', 'zadani.jednotky.kgG', { a: 4 }), /jsou 4 kilogramy\?/);
  assert.match(textMise('sk', 'zadani.jednotky.kgG', { a: 5 }), /je 5 kilogramov\?/);
  assert.match(textMise('cs', 'zadani.slovni.rozdel', { a: 12, b: 1, c: 2 }),
    /do 1 krabice\. Kolik hřebíků bude v 2 krabicích/);
  assert.match(textMise('sk', 'zadani.slovni.nakup', { a: 1, b: 5, c: 10 }),
    /kúpi 1 kus materiálu po 5 centoch/);
  assert.match(textMise('cs', 'vysvetleni.casDilna.hodiny', { hodina: 1, minuta: 2 }),
    /ukazují 1 hodinu a 2 minuty/);
  assert.match(textMise('sk', 'vysvetleni.casDilna.hodiny', { hodina: 5, minuta: 1 }),
    /ukazujú 5 hodín a 1 minútu/);
});
