import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vsechnyMise, type Uloha } from '../src/mise/index.ts';
import { podpisUlohy } from '../src/svety/01-samuv-les/pomocnici.ts';

// Regrese 17. 12. 2026 (hlaseni z testu na zarizeni): dite videlo
// v jedne misi dve stejne otazky. Priciny byly tri: ukazka se
// generovala zvlast a mohla se shodovat s ukolem, podpis ulohy
// rozlisoval druh kreslenych predmetu a poradi minci, a stejny
// text s cisly mohl prijit jednou bez obrazku a jednou s nim.
// Test hlida vsech 173 misi v CZ i SK pres vice seedu: ukazka
// a ukoly jedne sady maji navzajem ruzne podpisy a zadne dva
// ukoly nemaji stejny text a cisla, pokud se nelisi vizualem,
// ktery je samotnym obsahem ulohy (rada tvaru, stavba, sit...).
const OBSAHOVE_VIZUALY = new Set([
  'tvary', 'telesa', 'cary', 'stavba', 'sit', 'soumernost',
  'primky', 'mince',
]);

function textovyKlic(uloha: Uloha): string | null {
  if (OBSAHOVE_VIZUALY.has(uloha.vizual.typ)) return null;
  return `${uloha.zadaniKlic}|${JSON.stringify(uloha.parametry)}`;
}

test('zadna mise neopakuje priklad v sade ani ukazku (173 misi, CZ/SK, 60 seedu)', () => {
  const mise = vsechnyMise();
  assert.equal(mise.length, 173);
  for (const m of mise) {
    for (const jazyk of ['cs', 'sk'] as const) {
      for (let seed = 0; seed < 60; seed++) {
        const ukazka = m.generujUkazku(`duplicity-${seed}`, jazyk);
        const ulohy = m.generuj(`duplicity-${seed}`, jazyk);
        const vse = [ukazka, ...ulohy];
        assert.equal(
          new Set(vse.map(podpisUlohy)).size, vse.length,
          `${m.id} ${jazyk} seed ${seed}: opakovany priklad vcetne ukazky`,
        );
        const textove = vse
          .map(textovyKlic)
          .filter((k): k is string => k !== null);
        assert.equal(
          new Set(textove).size, textove.length,
          `${m.id} ${jazyk} seed ${seed}: stejny text a cisla dvakrat`,
        );
      }
    }
  }
});
