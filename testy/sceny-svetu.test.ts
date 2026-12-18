import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import '../src/mise/index.ts';
import { miseProSvet } from '../src/mise/typy.ts';
import { stavPrvku, type PrvekSceny } from '../src/svety/scena/prvky.ts';
import { cs, sk } from '../src/lokalizace/index.ts';
import type { Odmena } from '../src/jadro/typy.ts';

// Konfigurace scen obsahuji require() obrazku (Metro), ktere node test
// neumi nacist; proto se data prvku ctou ze zdrojoveho textu a existence
// obrazku se overuje na disku.
const SVETY_SCEN: Array<[string, string, number]> = [
  ['samuv-les', 'src/svety/01-samuv-les/scena.ts', 19],
  ['samova-dilna', 'src/svety/03-samova-dilna/scena.ts', 34],
  ['samova-vyprava', 'src/svety/04-samova-vyprava/scena.ts', 37],
  ['kuchyne-laborator', 'src/svety/05-kuchyne-a-laborator/scena.ts', 37],
];

function nactiPrvky(cesta: string): PrvekSceny[] {
  const text = readFileSync(new URL(`../${cesta}`, import.meta.url), 'utf8');
  const prvky: PrvekSceny[] = [];
  const bloky = text.split(/id:\s*'/).slice(1);
  for (const blok of bloky) {
    const id = blok.slice(0, blok.indexOf("'"));
    const nazevKlic = /nazevKlic:\s*'([^']+)'/.exec(blok)?.[1] ?? '';
    const poradiMisi = (/poradiMisi:\s*\[([0-9,\s]+)\]/.exec(blok)?.[1] ?? '')
      .split(',').map((s) => Number(s.trim())).filter(Boolean);
    const pozice = /pozice:\s*\{\s*x:\s*([0-9.]+),\s*y:\s*([0-9.]+),\s*sirka:\s*([0-9.]+)\s*\}/
      .exec(blok);
    const obrazky = [...blok.matchAll(/require\('([^']+)'\)/g)]
      .map((m) => m[1]).slice(0, 4);
    prvky.push({
      id, nazevKlic, poradiMisi, akcent: '#000000',
      pozice: {
        x: Number(pozice?.[1]), y: Number(pozice?.[2]), sirka: Number(pozice?.[3]),
      },
      obrazky: obrazky as unknown as PrvekSceny['obrazky'],
    });
  }
  return prvky;
}

for (const [svetId, cesta, pocetMisi] of SVETY_SCEN) {
  test(`scena ${svetId}: prvky pokryvaji vsechny mise prave jednou a v poradi`, () => {
    const mise = miseProSvet(svetId);
    const prvky = nactiPrvky(cesta);
    assert.equal(mise.length, pocetMisi);
    assert.ok(prvky.length >= 3);
    assert.deepEqual(
      prvky.flatMap((p) => p.poradiMisi),
      Array.from({ length: pocetMisi }, (_, i) => i + 1));
    for (const prvek of prvky) {
      assert.equal(prvek.obrazky.length, 4, prvek.id);
      for (const obrazek of prvek.obrazky as unknown as string[]) {
        const soubor = new URL(
          `../${cesta.replace(/scena\.ts$/, '')}${obrazek}`, import.meta.url);
        assert.ok(existsSync(soubor), `${prvek.id}: ${obrazek}`);
      }
      assert.ok(cs[prvek.nazevKlic as keyof typeof cs].length > 3, prvek.nazevKlic);
      assert.ok(sk[prvek.nazevKlic as keyof typeof sk].length > 3, prvek.nazevKlic);
      assert.ok(prvek.pozice.x >= 0 && prvek.pozice.x <= 100, prvek.id);
      assert.ok(prvek.pozice.y >= 0 && prvek.pozice.y <= 100, prvek.id);
      assert.ok(prvek.pozice.sirka >= 15, prvek.id);
    }
  });

  test(`scena ${svetId}: kazda hotova mise zvedne stupen prvku, pokrok se neztraci`, () => {
    const mise = [...miseProSvet(svetId)].sort((a, b) => a.poradi - b.poradi);
    const prvky = nactiPrvky(cesta);
    const odmena = (index: number): Odmena => ({
      id: mise[index].odmenaId, druh: 'nalepka', ziskano: '2026-12-17T15:30:00.000Z',
    });
    assert.ok(stavPrvku(prvky, mise, []).every((s) => s.stupen === 0));
    assert.equal(stavPrvku(prvky, mise, [odmena(0)])[0].stupen, 1);
    // Stupen roste umerne poctu hotovych misi ve skupine prvku
    // (skupina muze mit vic nez 3 mise) a nikdy neklesa.
    const prvni = prvky[0].poradiMisi.length;
    const stupne = Array.from({ length: prvni + 1 }, (_, k) =>
      stavPrvku(prvky, mise,
        Array.from({ length: k }, (_, i) => odmena(i)))[0].stupen);
    assert.equal(stupne[0], 0);
    assert.equal(stupne[prvni], 3);
    for (let k = 1; k <= prvni; k++) assert.ok(stupne[k] >= stupne[k - 1]);
    const vsechny = mise.map((_, i) => odmena(i));
    assert.ok(stavPrvku(prvky, mise, vsechny).every((s) => s.stupen === 3));
  });
}
