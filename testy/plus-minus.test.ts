import { test } from 'node:test';
import assert from 'node:assert/strict';
import { misePodleId, vsechnyMise, type MiseDefinice, type Uloha } from '../src/mise/index.ts';
import { PLUS_MINUS_ROCNIKY } from '../src/mise/plus-minus.ts';
import { textMise } from '../src/svety/texty.ts';

// Jiri 17. 12. 2026: aspon 1000 prikladu na plus/minus ve vsech
// tvarech a "over vysledky, zkus vse spocitat". Kazdy priklad se
// proto prepocitava druhou cestou: nezavisly parser vyrazu
// (cisla, +, -, zavorky) dosadi chybejici cislo a overi rovnici,
// u porovnani prepocita obe strany. Nabizene odpovedi musi
// obsahovat spravnou prave jednou.

type Token = number | '+' | '-' | '(' | ')';

function tokenizuj(vyraz: string): Token[] {
  const tokeny: Token[] = [];
  let i = 0;
  while (i < vyraz.length) {
    const znak = vyraz[i];
    if (znak === ' ') { i++; continue; }
    if (znak >= '0' && znak <= '9') {
      let cislo = '';
      while (i < vyraz.length && vyraz[i] >= '0' && vyraz[i] <= '9') {
        cislo += vyraz[i++];
      }
      tokeny.push(Number(cislo));
      continue;
    }
    if (znak === '+' || znak === '(' || znak === ')') { tokeny.push(znak); i++; continue; }
    if (znak === '−' || znak === '-') { tokeny.push('-'); i++; continue; }
    throw new Error(`Neznamy znak "${znak}" ve vyrazu ${vyraz}`);
  }
  return tokeny;
}

// Rekurzivni sestup: vyraz := clen (('+'|'-') clen)*,
// clen := cislo | '(' vyraz ')' | '-' clen.
function vyhodnot(vyraz: string): number {
  const tokeny = tokenizuj(vyraz);
  let pozice = 0;
  function clen(): number {
    const token = tokeny[pozice++];
    if (typeof token === 'number') return token;
    if (token === '-') return -clen();
    if (token === '(') {
      const hodnota = soucet();
      assert.equal(tokeny[pozice++], ')', `chybi ) ve ${vyraz}`);
      return hodnota;
    }
    throw new Error(`Neocekavany token ${token} ve ${vyraz}`);
  }
  function soucet(): number {
    let hodnota = clen();
    while (tokeny[pozice] === '+' || tokeny[pozice] === '-') {
      const operace = tokeny[pozice++];
      const dalsi = clen();
      hodnota = operace === '+' ? hodnota + dalsi : hodnota - dalsi;
    }
    return hodnota;
  }
  const vysledek = soucet();
  assert.equal(pozice, tokeny.length, `zbytek tokenu ve ${vyraz}`);
  return vysledek;
}

function prepocitej(uloha: Uloha): void {
  const vyraz = String(uloha.parametry.vyraz);
  const odpoved = uloha.parametry.odpoved;
  if (uloha.parametry.tvar === 'porovnaniVysledku') {
    const [leva, prava] = vyraz.split(' ? ');
    const l = vyhodnot(leva);
    const p = vyhodnot(prava);
    const znamenko = l < p ? '<' : l > p ? '>' : '=';
    assert.equal(odpoved, znamenko, vyraz);
    assert.equal(uloha.parametry.vysledek, l, vyraz);
    const spravne = uloha.moznosti.filter((o) => o.id === uloha.spravnaId);
    assert.equal(spravne.length, 1, vyraz);
    assert.equal(spravne[0].id, `znamenko-${znamenko}`, vyraz);
    assert.equal(new Set(uloha.moznosti.map((o) => o.id)).size, 3, vyraz);
    return;
  }
  assert.equal(typeof odpoved, 'number', vyraz);
  // Dosazeni chybejiciho cisla a nezavisle vyhodnoceni celeho vyrazu.
  const doplneny = vyraz.replace('?', String(odpoved));
  assert.equal(vyhodnot(doplneny), uloha.parametry.vysledek, vyraz);
  // Rovnice ve vysvetleni musi sedet taky (leva = prava).
  const [levaRovnice, pravaRovnice] = String(uloha.parametry.rovnice).split(' = ');
  assert.equal(vyhodnot(levaRovnice), Number(pravaRovnice), uloha.parametry.rovnice as string);
  // Nabidka obsahuje spravnou odpoved prave jednou.
  const hodnoty = uloha.moznosti.map((o) => o.hodnota);
  assert.equal(hodnoty.filter((h) => h === odpoved).length, 1, vyraz);
  assert.equal(new Set(hodnoty).size, hodnoty.length, vyraz);
  assert.ok(hodnoty.every((h) => (h ?? -1) >= 0), vyraz);
  assert.equal(
    uloha.moznosti.find((o) => o.id === uloha.spravnaId)?.hodnota, odpoved, vyraz,
  );
}

test('plus/minus: mise ve vsech rocnicich, tvary se stridaji bez opakovani v sade', () => {
  for (const rocnik of [1, 2, 3, 4, 5] as const) {
    const mise = misePodleId(`plus-minus-${rocnik}`) as MiseDefinice;
    assert.ok(mise, `chybi mise plus-minus-${rocnik}`);
    const tvary = new Set<string>();
    for (let seed = 0; seed < 40; seed++) {
      const ulohy: Uloha[] = mise.generuj(`pm-${seed}`);
      assert.equal(ulohy.length, 7);
      const tvarySady = ulohy.map((u) => String(u.parametry.tvar));
      assert.equal(new Set(tvarySady).size, tvarySady.length,
        `${mise.id} seed ${seed}: tvar se v sade opakuje`);
      for (const tvar of tvarySady) tvary.add(tvar);
    }
    // Pres seedy se objevi vsechny tvary daneho rocniku.
    assert.deepEqual([...tvary].sort(), [...PLUS_MINUS_ROCNIKY[rocnik].tvary].sort(),
      `${mise.id}: ne vsechny tvary`);
  }
});

test('plus/minus: aspon 1000 ruznych prikladu, kazdy prepocitany parserem', () => {
  const podpisy = new Set<string>();
  const tvary = new Set<string>();
  let prepocitano = 0;
  for (const rocnik of [1, 2, 3, 4, 5] as const) {
    const mise = misePodleId(`plus-minus-${rocnik}`) as MiseDefinice;
    assert.ok(mise);
    for (let seed = 0; seed < 200; seed++) {
      for (const uloha of [mise.generujUkazku(`pm1000-${seed}`), ...mise.generuj(`pm1000-${seed}`)]) {
        prepocitej(uloha);
        prepocitano++;
        podpisy.add(`${rocnik}|${uloha.zadaniKlic}|${uloha.parametry.vyraz}|${uloha.parametry.vysledek}`);
        tvary.add(String(uloha.parametry.tvar));
        // Cisla zustavaji v rozsahu rocniku.
        const { max } = PLUS_MINUS_ROCNIKY[rocnik];
        for (const klic of ['a', 'b', 'c', 'vysledek'] as const) {
          const hodnota: number = Number(uloha.parametry[klic]);
          assert.ok(hodnota >= 0 && hodnota <= max,
            `${mise.id} ${uloha.parametry.vyraz}: ${klic}=${hodnota} mimo 0..${max}`);
        }
      }
    }
  }
  assert.ok(prepocitano >= 1000, `prepocitano jen ${prepocitano}`);
  assert.ok(podpisy.size >= 1000, `ruznych prikladu jen ${podpisy.size}`);
  // Vsechny pozadovane tvary vcetne zavorek a chybejiciho cisla.
  for (const tvar of [
    'plus', 'minus', 'plusChybiDruhy', 'plusChybiPrvni',
    'minusChybiDruhy', 'minusChybiPrvni', 'zavorkaPlus',
    'zavorkaMinusPlus', 'zavorkaMinusMinus', 'triBezZavorek',
    'chybiVZavorce', 'porovnaniVysledku', 'slovniPlus', 'slovniMinus',
  ]) {
    assert.ok(tvary.has(tvar), `chybi tvar ${tvar}`);
  }
});

test('plus/minus: texty CZ/SK vcetne sklonovani slovnich uloh', () => {
  for (const mise of vsechnyMise().filter((m) => m.id.startsWith('plus-minus-'))) {
    for (let seed = 0; seed < 30; seed++) {
      for (const uloha of mise.generuj(`pmtext-${seed}`)) {
        for (const jazyk of ['cs', 'sk'] as const) {
          for (const klic of [uloha.zadaniKlic, ...uloha.napovedyKlice, uloha.vysvetleniKlic]) {
            const text = textMise(jazyk, klic, uloha.parametry);
            assert.doesNotMatch(text, /\{\w+/, `${mise.id} ${jazyk} ${klic}: ${text}`);
            assert.notEqual(text, klic);
          }
        }
      }
    }
  }
  // Skloňovani podle poctu v slovnich ulohach.
  assert.match(textMise('cs', 'zadani.pm.slovniPlus', { a: 1, b: 3 }), /1 bod a pak ještě 3 body/);
  assert.match(textMise('cs', 'zadani.pm.slovniPlus', { a: 5, b: 21 }), /5 bodů a pak ještě 21 bodů/);
  assert.match(textMise('sk', 'zadani.pm.slovniMinus', { a: 4, b: 1 }), /4 body a 1 bod/);
});
