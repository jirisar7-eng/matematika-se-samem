import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Nahoda, type MiseDefinice, type Uloha } from '../src/mise/index.ts';
import { textMise } from '../src/svety/texty.ts';
import { chybejiciCislo } from '../src/svety/03-samova-dilna/temata-operace.ts';
import { hodinyCtvrt } from '../src/svety/03-samova-dilna/temata-mereni-geometrie.ts';
import { zlomekZapis } from '../src/svety/03-samova-dilna/temata-nasobeni-deleni.ts';
import { porovnaniTisice } from '../src/svety/03-samova-dilna/temata-cisla.ts';
import { MISE_DILNY_DOPLNENI } from '../src/svety/03-samova-dilna/mise-doplneni.ts';
import { deleniDvojcifernyZbytek } from '../src/svety/05-kuchyne-a-laborator/temata-deleni-velka-data.ts';
import { kruh5 } from '../src/svety/05-kuchyne-a-laborator/temata-geometrie-jednotky.ts';

// Regrese z auditu výsledků 17. 12. 2026 (dílna + kuchyně):
// označená odpověď, parametry.vysledek, kontrola.vysledek,
// nápověda 3 a vysvětlení musí odpovídat tomu, na co se zadání
// skutečně ptá. Každý případ se přepočítává ze sémantiky zadání
// (čísla v parametrech/vizuálu), ne z kontrolních dat generátoru,
// přes více seedů a v obou jazycích.

const SEEDY = Array.from({ length: 200 }, (_, i) => i);
const JAZYKY = ['cs', 'sk'] as const;

function parametr(uloha: Uloha, klic: string): number {
  const hodnota = Number(uloha.parametry[klic]);
  assert.ok(Number.isFinite(hodnota), `${uloha.zadaniKlic}: parametr ${klic}`);
  return hodnota;
}

function spravnaMoznost(uloha: Uloha) {
  const spravna = uloha.moznosti.find((m) => m.id === uloha.spravnaId);
  assert.ok(spravna, `${uloha.zadaniKlic}: správná možnost existuje`);
  return spravna;
}

// Zadání, nápověda 3 a vysvětlení se v CZ i SK dosadí beze zbytku.
function texty(uloha: Uloha, jazyk: 'cs' | 'sk') {
  const zadani = textMise(jazyk, uloha.zadaniKlic, uloha.parametry);
  const napoveda3 = textMise(jazyk, uloha.napovedyKlice[2], uloha.parametry);
  const vysvetleni = textMise(jazyk, uloha.vysvetleniKlic, uloha.parametry);
  for (const text of [zadani, napoveda3, vysvetleni]) {
    assert.ok(!text.includes('{'), `${jazyk} ${uloha.zadaniKlic}: ${text}`);
  }
  return { zadani, napoveda3, vysvetleni };
}

test('audit: zkouška správnosti – chybějící číslo je odpověď (plus/minus/krát)', () => {
  for (const seed of SEEDY) {
    // Plus: a + ? = n, chybí n − a.
    const plus = chybejiciCislo(new Nahoda(`audit-plus-${seed}`), 'm3-15', 'plus');
    const aPlus = parametr(plus, 'a');
    const nPlus = parametr(plus, 'n');
    const chybiPlus = nPlus - aPlus;
    assert.equal(parametr(plus, 'vysledek'), chybiPlus);
    assert.equal(plus.kontrola.vysledek, chybiPlus);
    assert.equal(spravnaMoznost(plus).hodnota, chybiPlus);
    for (const jazyk of JAZYKY) {
      const { zadani, napoveda3, vysvetleni } = texty(plus, jazyk);
      assert.ok(zadani.includes(`${aPlus} + ? = ${nPlus}`), zadani);
      assert.ok(napoveda3.includes(String(chybiPlus)), napoveda3);
      assert.ok(vysvetleni.includes(`${aPlus} + ${chybiPlus} = ${nPlus}`), vysvetleni);
    }

    // Minus: ? − b = n, chybí n + b (audit: ? − 31 = 50 → 81,
    // ne označených 50 a 81 musí být mezi možnostmi).
    const minus = chybejiciCislo(new Nahoda(`audit-minus-${seed}`), 'm3-15', 'minus');
    const bMinus = parametr(minus, 'b');
    const nMinus = parametr(minus, 'n');
    const chybiMinus = nMinus + bMinus;
    assert.equal(parametr(minus, 'vysledek'), chybiMinus);
    assert.equal(minus.kontrola.vysledek, chybiMinus);
    assert.equal(spravnaMoznost(minus).hodnota, chybiMinus);
    assert.equal(
      minus.moznosti.filter((m) => m.hodnota === chybiMinus).length, 1,
      'chybějící číslo je právě jednou mezi možnostmi',
    );
    for (const jazyk of JAZYKY) {
      const { zadani, napoveda3, vysvetleni } = texty(minus, jazyk);
      assert.ok(zadani.includes(`? − ${bMinus} = ${nMinus}`), zadani);
      assert.ok(napoveda3.includes(String(chybiMinus)), napoveda3);
      assert.ok(vysvetleni.includes(`${chybiMinus} − ${bMinus} = ${nMinus}`), vysvetleni);
      assert.ok(vysvetleni.includes(`${nMinus} + ${bMinus} = ${chybiMinus}`), vysvetleni);
    }

    // Krát: ? · b = n, chybí n : b.
    const krat = chybejiciCislo(new Nahoda(`audit-krat-${seed}`), 'm3-15', 'krat');
    const bKrat = parametr(krat, 'b');
    const nKrat = parametr(krat, 'n');
    assert.equal(nKrat % bKrat, 0, 'součin je dělitelný činitelem');
    const chybiKrat = nKrat / bKrat;
    assert.equal(parametr(krat, 'vysledek'), chybiKrat);
    assert.equal(krat.kontrola.vysledek, chybiKrat);
    assert.equal(spravnaMoznost(krat).hodnota, chybiKrat);
    for (const jazyk of JAZYKY) {
      const { zadani, napoveda3, vysvetleni } = texty(krat, jazyk);
      assert.ok(zadani.includes(`? · ${bKrat} = ${nKrat}`), zadani);
      assert.ok(napoveda3.includes(String(chybiKrat)), napoveda3);
      assert.ok(vysvetleni.includes(`${chybiKrat} · ${bKrat} = ${nKrat}`), vysvetleni);
    }
  }
});

test('audit: krabice celkem je strop podílu, ne počet plných krabic', () => {
  for (const seed of SEEDY) {
    const uloha = deleniDvojcifernyZbytek(new Nahoda(`audit-krabice-${seed}`), 'm5-14', 2);
    assert.equal(uloha.zadaniKlic, 'zadani.v5.deleni.krabice');
    const a = parametr(uloha, 'a');
    const b = parametr(uloha, 'b');
    // Aby se vešly všechny, je potřeba ceil(a / b) krabic
    // (audit: 18 plných, správně celkem 19).
    const celkem = Math.ceil(a / b);
    const plne = Math.floor(a / b);
    assert.ok(a % b > 0, 'úloha má nenulový zbytek');
    assert.equal(celkem, plne + 1);
    assert.equal(parametr(uloha, 'mezivysledek'), plne);
    assert.equal(parametr(uloha, 'zbytek'), a % b);
    assert.equal(parametr(uloha, 'vysledek'), celkem);
    assert.equal(uloha.kontrola.vysledek, celkem);
    assert.equal(spravnaMoznost(uloha).hodnota, celkem);
    assert.ok(uloha.moznosti.some((m) => m.hodnota === plne),
      'počet plných krabic je distraktor, ne odpověď');
    for (const jazyk of JAZYKY) {
      const { napoveda3, vysvetleni } = texty(uloha, jazyk);
      assert.ok(napoveda3.includes(String(celkem)), napoveda3);
      assert.match(vysvetleni, new RegExp(`(celkem|celkom) ${celkem}`), vysvetleni);
    }
  }
});

test('audit: nápověda 3 u hodin říká celý čas, ne jen minuty', () => {
  const minutyVideny = new Set<number>();
  for (const seed of SEEDY) {
    const uloha = hodinyCtvrt(new Nahoda(`audit-hodiny-${seed}`), 'm3-14');
    assert.equal(uloha.zadaniKlic, 'zadani.casDilna.hodiny');
    assert.equal(uloha.vizual.typ, 'hodiny');
    if (uloha.vizual.typ !== 'hodiny') continue;
    const { hodina, minuta } = uloha.vizual;
    minutyVideny.add(minuta);
    const cas = `${hodina}:${String(minuta).padStart(2, '0')}`;
    assert.equal(uloha.spravnaId, `cas-${hodina}-${minuta}`);
    const spravna = spravnaMoznost(uloha);
    for (const jazyk of JAZYKY) {
      const { napoveda3 } = texty(uloha, jazyk);
      // Audit: u 11:30 říkala nápověda „odpověď je 30“.
      assert.ok(napoveda3.includes(cas), `${jazyk}: ${napoveda3} má obsahovat ${cas}`);
      assert.ok(!/(odpověď|odpoveď) je \d+\.?$/.test(napoveda3.trim()), napoveda3);
      assert.ok(spravna.textKlic);
      assert.equal(
        textMise(jazyk, spravna.textKlic as string, spravna.parametry), cas,
        'nápověda říká totéž jako správná možnost',
      );
    }
  }
  assert.deepEqual([...minutyVideny].sort((x, y) => x - y), [0, 15, 30, 45]);
});

test('audit: nápověda 3 u zápisu zlomku říká celý zlomek, ne jen čitatele', () => {
  for (const seed of SEEDY) {
    const uloha = zlomekZapis(new Nahoda(`audit-zlomek-${seed}`), 'm3-27');
    assert.equal(uloha.zadaniKlic, 'zadani.zlomek.zapis');
    const a = parametr(uloha, 'a');
    const b = parametr(uloha, 'b');
    assert.ok(a >= 1 && a < b, 'oranžová část je vlastní zlomek');
    assert.deepEqual(uloha.vizual, { typ: 'cast', celkem: b, zvyrazneno: a });
    const spravna = spravnaMoznost(uloha);
    assert.equal(spravna.parametry?.a, a);
    assert.equal(spravna.parametry?.b, b);
    for (const jazyk of JAZYKY) {
      const { napoveda3, vysvetleni } = texty(uloha, jazyk);
      // Audit: u 2/5 říkala nápověda „odpověď je 2“.
      assert.ok(napoveda3.includes(`${a}/${b}`), `${jazyk}: ${napoveda3}`);
      assert.ok(!new RegExp(`(odpověď|odpoveď) je ${a}\\.?$`).test(napoveda3.trim()),
        napoveda3);
      assert.ok(vysvetleni.includes(`${a}/${b}`), vysvetleni);
    }
  }
});

test('audit: které z čísel je větší – možnosti jsou jen obě čísla ze zadání', () => {
  for (const jazyk of JAZYKY) {
    for (const seed of SEEDY) {
      const uloha = porovnaniTisice(new Nahoda(`audit-vetsi-${seed}`), 'm3-17', jazyk);
      assert.equal(uloha.zadaniKlic, 'zadani.tisic.vetsi');
      const a = parametr(uloha, 'a');
      const b = parametr(uloha, 'b');
      assert.notEqual(a, b);
      const vetsi = Math.max(a, b);
      // Žádný distraktor nesmí být větší než obě čísla (dřív max+1).
      assert.deepEqual(
        uloha.moznosti.map((m) => m.hodnota).sort((x, y) => (x ?? 0) - (y ?? 0)),
        [Math.min(a, b), vetsi],
      );
      assert.equal(parametr(uloha, 'vysledek'), vetsi);
      assert.equal(uloha.kontrola.vysledek, vetsi);
      assert.equal(spravnaMoznost(uloha).hodnota, vetsi);
      const { zadani, napoveda3 } = texty(uloha, jazyk);
      assert.ok(zadani.includes(String(a)) && zadani.includes(String(b)), zadani);
      assert.ok(napoveda3.includes(String(vetsi)), napoveda3);
    }
  }
});

test('audit: přímky – právě jeden název sedí (kolmice nejsou „různoběžky, které nejsou kolmé“)', () => {
  const geometrie: MiseDefinice | undefined = MISE_DILNY_DOPLNENI
    .find((m) => m.id === 'geometrie-dilny');
  assert.ok(geometrie);
  const druhyVidene = new Set<string>();
  for (const jazyk of JAZYKY) {
    for (const seed of SEEDY) {
      const ulohy: Uloha[] = geometrie.generuj(seed, jazyk)
        .filter((u) => u.zadaniKlic === 'zadani.doplneni3.geometrie.primky');
      assert.equal(ulohy.length, 1, 'jedna úloha o přímkách v misi');
      const uloha = ulohy[0];
      assert.equal(uloha.vizual.typ, 'primky');
      if (uloha.vizual.typ !== 'primky') continue;
      const druh = uloha.vizual.druh;
      druhyVidene.add(druh);
      // Sémantika názvů: rovnoběžky se nepotkají, kolmice svírají
      // pravý úhel, třetí možnost je upřesněná na nekolmé
      // různoběžky – právě jedna možnost je pravdivá.
      const pravdive: Record<string, boolean> = {
        rovnobezky: druh === 'rovnobezky',
        kolmice: druh === 'kolmice',
        ruzne: druh === 'ruzne',
      };
      assert.equal(Object.values(pravdive).filter(Boolean).length, 1);
      assert.equal(uloha.spravnaId, `primky-${druh}`);
      assert.deepEqual(
        uloha.moznosti.map((m) => m.id).sort(),
        ['primky-kolmice', 'primky-rovnobezky', 'primky-ruzne'],
      );
      const { zadani } = texty(uloha, jazyk);
      assert.match(zadani, /(nejpřesnější|najpresnejší)/, zadani);
      const ruzne = uloha.moznosti.find((m) => m.id === 'primky-ruzne');
      assert.ok(ruzne?.textKlic);
      assert.match(
        textMise(jazyk, ruzne.textKlic as string, ruzne.parametry),
        /(nejsou kolmé|nie sú kolmé)/,
        'možnost různoběžek vylučuje kolmice',
      );
    }
  }
  assert.deepEqual([...druhyVidene].sort(), ['kolmice', 'rovnobezky', 'ruzne']);
});

test('audit: poloměr z průměru – text i vizuál říkají kruh a popisek poloměru je skrytý', () => {
  for (const seed of SEEDY) {
    const uloha = kruh5(new Nahoda(`audit-kruh-${seed}`), 'm5-21', 1);
    assert.equal(uloha.zadaniKlic, 'zadani.v5.kruh.polomerZprumeru');
    const prumer = parametr(uloha, 'a');
    const polomer = prumer / 2;
    assert.ok(Number.isInteger(polomer));
    assert.equal(parametr(uloha, 'vysledek'), polomer);
    assert.equal(uloha.kontrola.vysledek, polomer);
    assert.equal(spravnaMoznost(uloha).hodnota, polomer);
    assert.equal(uloha.vizual.typ, 'kruh');
    if (uloha.vizual.typ === 'kruh') {
      // Audit: vizuál kreslil kružnici, text říkal kruh.
      assert.equal(uloha.vizual.druh, 'kruh');
      assert.equal(uloha.vizual.polomer, polomer);
      // Popisek poloměru by prozradil odpověď.
      assert.equal(uloha.vizual.skrytPopisek, true);
    }
    for (const jazyk of JAZYKY) {
      const { zadani, napoveda3 } = texty(uloha, jazyk);
      assert.match(zadani, new RegExp(`^Kruh má (průměr|priemer) ${prumer} cm`), zadani);
      assert.ok(napoveda3.includes(String(polomer)), napoveda3);
    }
  }
});
