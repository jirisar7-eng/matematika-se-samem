import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { vsechnyMise } from '../src/mise/index.ts';
import {
  jeObecnaNapoveda, krokNapovedyPredOdpovedi, stavMoznosti,
} from '../src/mise/zobrazeni.ts';

// Regrese 20. 12. 2026 (Jiriho screenshot mise Pres desitku tam):
// ukazka „Sam ti to nejdriv ukaze“ rovnou zvyraznila spravnou
// odpoved 12 a ukazala vysvetleni 6 + 6 = 12, nez dite vubec
// odpovedelo. Pravidlo: vysledek ani spravna odpoved se diteti
// nikdy neukazou pred jeho odpovedi — v ukazce ani v ulohach.

test('spravna moznost se zvyrazni az po spravne odpovedi', () => {
  // Pred odpovedi jsou vsechny moznosti stejne.
  assert.equal(stavMoznosti('a', 'a', null, false), 'bezna');
  assert.equal(stavMoznosti('b', 'a', null, false), 'bezna');
  // Po spatne volbe se oznaci jen vybrana, spravna zustava skryta.
  assert.equal(stavMoznosti('b', 'a', 'b', false), 'vybranaSpatne');
  assert.equal(stavMoznosti('a', 'a', 'b', false), 'bezna');
  // Az po spravne odpovedi se spravna zvyrazni.
  assert.equal(stavMoznosti('a', 'a', 'a', true), 'spravna');
  assert.equal(stavMoznosti('b', 'a', 'a', true), 'bezna');
});

test('treti napoveda pred odpovedi neprozradi vysledek', () => {
  assert.equal(krokNapovedyPredOdpovedi(0), null);
  assert.equal(krokNapovedyPredOdpovedi(1), 0);
  assert.equal(krokNapovedyPredOdpovedi(2), 1);
  // Krok 3 v textech misi rika vysledek, pred odpovedi se
  // doslova neukazuje; UI zobrazi obecne povzbuzeni.
  assert.equal(krokNapovedyPredOdpovedi(3), null);
  assert.equal(jeObecnaNapoveda(3), true);
  assert.equal(jeObecnaNapoveda(2), false);
});

test('ukazka nikdy neprozradi odpoved na nasledujici ulohy (173 misi)', () => {
  // Ukazka je jiny priklad nez ulohy sady: jeji spravna odpoved
  // neni odpovedi na zadnou z nasledujicich uloh se stejnym
  // zadanim (duplicity hlida i duplicity-misi.test.ts).
  for (const mise of vsechnyMise()) {
    for (const jazyk of ['cs', 'sk'] as const) {
      for (let seed = 0; seed < 20; seed++) {
        const ukazka = mise.generujUkazku(`vysledek-${seed}`, jazyk);
        const ulohy = mise.generuj(`vysledek-${seed}`, jazyk);
        for (const uloha of ulohy) {
          assert.notEqual(
            `${ukazka.zadaniKlic}|${JSON.stringify(ukazka.parametry)}`,
            `${uloha.zadaniKlic}|${JSON.stringify(uloha.parametry)}`,
            `${mise.id} ${jazyk} seed ${seed}: ukazka = uloha`,
          );
        }
      }
    }
  }
});

test('obrazovka mise neukazuje reseni ukazky pred odpovedi', () => {
  const zdroj = readFileSync(
    new URL('../src/obrazovky/PrubehMise.tsx', import.meta.url), 'utf8');
  // Stara ukazka se zvyraznenou spravnou odpovedi a vysvetlenim
  // pred odpovedi nesmi existovat.
  assert.doesNotMatch(zdroj, /samUkazuje/);
  assert.doesNotMatch(zdroj, /ukazka\.spravnaId \? 'spravna'/);
  assert.doesNotMatch(zdroj, /ukazka\.vysvetleniKlic/);
  // Ukazka bezi pres stejny krok jako uloha (odpoved -> vysvetleni).
  assert.match(zdroj, /ukazkaNadpis/);
  // Po spravne odpovedi se i z ukazky prejde automaticky dal
  // (Jiri 21. 12. 2026: ve vanocnich misich se nepreslo).
  assert.doesNotMatch(zdroj, /automatickyDalsi=\{false\}/);
  // Obsah na stredu a dekorace sveta do volneho mista.
  assert.match(zdroj, /justifyContent: 'center'/);
  assert.match(zdroj, /DEKORACE_SVETU/);
});
