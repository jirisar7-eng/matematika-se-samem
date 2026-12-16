import type { Nahoda } from './nahoda.ts';

// Distraktorova pravidla (overene sablony, zadna nahodna cisla z AI):
// 1. soused na ciselne ose (spravna +/- 1),
// 2. druhy soused (spravna +/- 2),
// 3. zamena operace (u scitani a-b, u odcitani a+b), kdyz dava smysl,
// 4. jeden ze scitancu / mensence (dite odpovi jen cast ulohy).
// Distraktory zustavaji v oboru mise (0..max), nikdy zaporne a nikdy
// stejne jako spravna odpoved ani mezi sebou.
export interface MoznostiCisel {
  hodnoty: number[];
  spravnyIndex: number;
}

export function ciselneMoznosti(
  nahoda: Nahoda,
  spravna: number,
  pocet: 3 | 4,
  max: number,
  kandidatiNavic: number[] = [],
): MoznostiCisel {
  // Kandidati z pravidel ulohy (zamena operace, druhe cislo
  // z porovnani) maji prednost pred prostymi sousedy.
  const kandidati = [
    ...kandidatiNavic,
    spravna + 1, spravna - 1, spravna + 2, spravna - 2,
    spravna + 3, spravna - 3,
  ];
  const distraktory: number[] = [];
  for (const k of kandidati) {
    if (distraktory.length >= pocet - 1) break;
    if (k < 0 || k > max || k === spravna || distraktory.includes(k)) continue;
    distraktory.push(k);
  }
  // Pojistka pro okrajove obory (napr. spravna = max): dopln z oboru.
  for (let k = 0; distraktory.length < pocet - 1 && k <= max; k++) {
    if (k !== spravna && !distraktory.includes(k)) distraktory.push(k);
  }
  const hodnoty = nahoda.zamichej([spravna, ...distraktory]);
  return { hodnoty, spravnyIndex: hodnoty.indexOf(spravna) };
}
