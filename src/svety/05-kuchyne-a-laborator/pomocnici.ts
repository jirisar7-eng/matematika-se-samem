import { ciselnaUloha } from '../01-samuv-les/pomocnici.ts';
import type { Nahoda } from '../../mise/nahoda.ts';
import type {
  KontrolaUlohy, Moznost, Uloha, Vizual,
} from '../../mise/typy.ts';

// Spolecni pomocnici Samovy kuchyne a laboratore (5. trida).
// Stejne vzory jako predchozi svety: overene sablony, deterministicky
// seed, distraktorova pravidla, napoveda ve 3 krocich. Desetinna
// cisla se vnitrne pocitaji v setinach (cele cislo), aby nevznikly
// chyby plovouci carky; do textu jdou formatovana s carkou.
export {
  generujSloty, ukazkaZeSlotu, podpisUlohy,
} from '../01-samuv-les/pomocnici.ts';

export type Zaklad = Pick<
  Uloha, 'id' | 'dovednostId' | 'zadaniKlic' | 'napovedyKlice' | 'vysvetleniKlic'
>;

export function napovedy(prefix: string): Uloha['napovedyKlice'] {
  return [`napoveda.${prefix}.1`, `napoveda.${prefix}.2`, `napoveda.${prefix}.3`];
}

export function Z(
  id: string, dovednostId: string, zadaniKlic: string,
  napovedaPrefix: string, vysvetleniKlic: string,
): Zaklad {
  return {
    id, dovednostId, zadaniKlic,
    napovedyKlice: napovedy(`v5.${napovedaPrefix}`), vysvetleniKlic,
  };
}

// Formatovani desetinnych cisel v setinach: 235 -> "2,35", 230 -> "2,3"
// pri mista=1, 200 -> "2" pri mista=0. Ceska i slovenska carka.
export function formatDesetinne(setiny: number, mista: 0 | 1 | 2 = 2): string {
  if (mista === 0) return String(Math.round(setiny / 100));
  const cele = Math.floor(setiny / 100);
  const zbytek = setiny % 100;
  if (mista === 1) return `${cele},${Math.round(zbytek / 10)}`;
  return `${cele},${String(zbytek).padStart(2, '0')}`;
}

// Samocinne mista: cele cislo bez carky, jinak desetiny/setiny.
export function formatAuto(setiny: number): string {
  if (setiny % 100 === 0) return formatDesetinne(setiny, 0);
  if (setiny % 10 === 0) return formatDesetinne(setiny, 1);
  return formatDesetinne(setiny, 2);
}

export function formatVelke(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

// Uloha s ciselneymi moznostmi (4 odpovedi, distraktory v oboru).
export function cislo(
  nahoda: Nahoda,
  zaklad: Zaklad,
  parametry: Record<string, number | string>,
  vizual: Vizual,
  kontrola: KontrolaUlohy,
  maxOboru: number,
  kandidatiNavic: number[] = [],
): Uloha {
  return ciselnaUloha(
    { ...zaklad, parametry, vizual, kontrola },
    nahoda, 4, maxOboru, kandidatiNavic,
  );
}

// Uloha s velkym cislem: moznosti formatovane po trojicich
// (7 445 906 029), jinak se dlouhe cislo v tlacitku slije.
export function velkeCisloUloha(
  nahoda: Nahoda,
  zaklad: Zaklad,
  parametry: Record<string, number | string>,
  vizual: Vizual,
  kontrola: KontrolaUlohy,
  vysledek: number,
  kandidati: number[],
): Uloha {
  const hodnoty = [...new Set([vysledek, ...kandidati])]
    .filter((h) => h > 0).slice(0, 4);
  const moznosti: Moznost[] = hodnoty.map((hodnota) => ({
    id: `cislo-${hodnota}`, popisek: formatVelke(hodnota),
    parametry: { hodnota },
  }));
  return vyber(nahoda, zaklad, parametry, vizual, kontrola,
    moznosti, `cislo-${vysledek}`);
}

// Uloha s textovymi / obrazkovymi moznostmi (poradi zamichane seedem).
export function vyber(
  nahoda: Nahoda,
  zaklad: Zaklad,
  parametry: Record<string, number | string>,
  vizual: Vizual,
  kontrola: KontrolaUlohy,
  moznosti: Moznost[],
  spravnaId: string,
): Uloha {
  return {
    ...zaklad, parametry, vizual, kontrola,
    moznosti: nahoda.zamichej(moznosti), spravnaId,
  };
}

// Moznosti desetinnych cisel: spravna + distraktory v setinach
// (sousedni desetina/setina, zamena radu, kandidati ze sablony).
export function desetinneMoznosti(
  spravneSetiny: number,
  mista: 1 | 2,
  kandidatiNavic: number[] = [],
): { moznosti: Moznost[]; spravnaId: string } {
  const krok = mista === 1 ? 10 : 1;
  const kandidati = [
    ...kandidatiNavic,
    spravneSetiny + krok, spravneSetiny - krok,
    spravneSetiny + 10 * krok, spravneSetiny - 10 * krok,
    spravneSetiny + 2 * krok, spravneSetiny - 2 * krok,
    spravneSetiny + 100, spravneSetiny - 100,
  ];
  const hodnoty = [spravneSetiny];
  for (const k of kandidati) {
    if (hodnoty.length >= 4) break;
    if (k < 0 || hodnoty.includes(k)) continue;
    // Distraktor musi jit zapsat stejnym poctem mist.
    if (mista === 1 && k % 10 !== 0) continue;
    hodnoty.push(k);
  }
  for (let k = spravneSetiny + 3 * krok; hodnoty.length < 4; k += krok) {
    if (!hodnoty.includes(k)) hodnoty.push(k);
  }
  return {
    moznosti: hodnoty.map((setiny) => ({
      id: `desetinne-${setiny}`,
      popisek: formatDesetinne(setiny, mista),
      parametry: { setiny },
    })),
    spravnaId: `desetinne-${spravneSetiny}`,
  };
}

export function desetinneUloha(
  nahoda: Nahoda,
  zaklad: Zaklad,
  parametry: Record<string, number | string>,
  vizual: Vizual,
  kontrola: KontrolaUlohy,
  mista: 1 | 2,
  kandidatiNavic: number[] = [],
): Uloha {
  const { moznosti, spravnaId } = desetinneMoznosti(
    kontrola.vysledek, mista, kandidatiNavic,
  );
  return vyber(nahoda, zaklad, parametry, vizual, kontrola, moznosti, spravnaId);
}

// Moznosti zlomku bez duplicit.
export function zlomekMoznost(a: number, b: number): Moznost {
  return {
    id: `zlomek-${a}-${b}`, textKlic: 'moznost.v5.zlomek',
    parametry: { a, b },
  };
}

export function zlomekMoznosti(
  kandidati: Array<[number, number]>,
): Moznost[] {
  const videne = new Set<string>();
  const moznosti: Moznost[] = [];
  for (const [a, b] of kandidati) {
    const id = `zlomek-${a}-${b}`;
    if (a >= 1 && b >= 2 && a <= b && !videne.has(id) && moznosti.length < 4) {
      videne.add(id);
      moznosti.push(zlomekMoznost(a, b));
    }
  }
  return moznosti;
}

export type { Nahoda, Uloha };
