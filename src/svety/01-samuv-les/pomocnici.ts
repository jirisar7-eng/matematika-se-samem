import { ciselneMoznosti } from '../../mise/distraktory.ts';
import { Nahoda, type Seed } from '../../mise/nahoda.ts';
import type { Moznost, Uloha } from '../../mise/typy.ts';

// Spolecni pomocnici generatoru Samova lesa: sestaveni ulohy
// s ciselneymi moznostmi a opakovani bez duplicit v jedne misi.

export function ciselnaUloha(
  zaklad: Omit<Uloha, 'moznosti' | 'spravnaId'>,
  nahoda: Nahoda,
  pocetMoznosti: 3 | 4,
  maxOboru: number,
  kandidatiNavic: number[] = [],
): Uloha {
  const { hodnoty } = ciselneMoznosti(
    nahoda, zaklad.kontrola.vysledek, pocetMoznosti, maxOboru, kandidatiNavic,
  );
  const moznosti: Moznost[] = hodnoty.map((hodnota) => ({
    id: `cislo-${hodnota}`, hodnota,
  }));
  return { ...zaklad, moznosti, spravnaId: `cislo-${zaklad.kontrola.vysledek}` };
}

export function podpisUlohy(uloha: Uloha): string {
  return [
    uloha.zadaniKlic,
    JSON.stringify(uloha.parametry),
    JSON.stringify(uloha.vizual),
  ].join('|');
}

// Vygeneruje ulohy podle slotu; kdyz se podpis v misi opakuje,
// zkusi dalsi pokus seedu (deterministicky, max 20 pokusu na slot).
export function generujSloty(
  seed: Seed,
  pocetSlotu: number,
  vytvor: (nahoda: Nahoda, slot: number) => Uloha,
): Uloha[] {
  const ulohy: Uloha[] = [];
  const podpisy = new Set<string>();
  for (let slot = 0; slot < pocetSlotu; slot++) {
    let uloha = vytvor(new Nahoda(`${seed}:${slot}:0`), slot);
    for (let pokus = 1; podpisy.has(podpisUlohy(uloha)) && pokus <= 20; pokus++) {
      uloha = vytvor(new Nahoda(`${seed}:${slot}:${pokus}`), slot);
    }
    podpisy.add(podpisUlohy(uloha));
    ulohy.push({ ...uloha, id: `${uloha.id}-${slot}` });
  }
  return ulohy;
}

// Ukazka pro Sama: stejna sablona, jiny podseed, prvni slot.
export function ukazkaZeSlotu(
  seed: Seed,
  vytvor: (nahoda: Nahoda, slot: number) => Uloha,
): Uloha {
  return vytvor(new Nahoda(`${seed}:ukazka`), 0);
}
