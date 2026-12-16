import type { Jazyk } from '../jadro/typy.ts';
import type { MiseDefinice, Moznost, Uloha } from '../mise/typy.ts';
import { textMise } from '../svety/texty.ts';

// Pracovni list k tisku pro rodice: ulohy z overenych sablon mise
// (deterministicky seed), bez jmena a jakychkoli dat ditete.
// Odpovedi jsou zvlast jako klic jen pro rodice za PINem.
export interface PolozkaListu {
  zadani: string;
  odpoved: string;
}

export interface PracovniList {
  miseNazev: string;
  polozky: PolozkaListu[];
}

function textMoznosti(jazyk: Jazyk, moznost: Moznost): string {
  if (moznost.hodnota !== undefined) return String(moznost.hodnota);
  if (moznost.textKlic) return textMise(jazyk, moznost.textKlic, moznost.parametry);
  if (moznost.cara) return textMise(jazyk, `cara.${moznost.cara}`);
  if (moznost.teleso) return textMise(jazyk, `teleso.${moznost.teleso}`);
  return textMise(jazyk, `tvar.${moznost.tvar}`);
}

function polozka(jazyk: Jazyk, uloha: Uloha): PolozkaListu {
  const spravna = uloha.moznosti.find((m) => m.id === uloha.spravnaId);
  return {
    zadani: textMise(jazyk, uloha.zadaniKlic, uloha.parametry),
    odpoved: spravna ? textMoznosti(jazyk, spravna) : '',
  };
}

// List z ukazky a uloh mise; opakovane generovani s jinym seedem
// da jine cisla ze stejne overene sablony.
export function sestavPracovniList(
  mise: MiseDefinice, jazyk: Jazyk, seed: string,
): PracovniList {
  const ulohy = [mise.generujUkazku(`${seed}-ukazka`), ...mise.generuj(seed)];
  return {
    miseNazev: textMise(jazyk, mise.nazevKlic),
    polozky: ulohy.map((u) => polozka(jazyk, u)),
  };
}
