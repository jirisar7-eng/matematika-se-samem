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

// Podpis prikladu tak, jak ho vidi dite: stejny text a cisla jsou
// stejny priklad, i kdyz se lisi jen druh kreslenych predmetu
// (jablka vs zaludy) nebo poradi minci. Vizual, ktery je samotnym
// obsahem ulohy (tvary, stavba, sit, mince hodnoty), v podpisu zustava.
function normalizovanyVizual(uloha: Uloha): string {
  const vizual = uloha.vizual;
  if (vizual.typ === 'skupiny') {
    return JSON.stringify({
      typ: vizual.typ,
      skupiny: vizual.skupiny.map((s) => ({
        pocet: s.pocet,
        preskrtnuto: s.preskrtnuto ?? 0,
        jinaBarva: s.jinaBarva ?? false,
      })),
    });
  }
  if (vizual.typ === 'mince') {
    return JSON.stringify({
      typ: vizual.typ,
      hodnoty: [...vizual.hodnoty].sort((x, y) => x - y),
    });
  }
  return JSON.stringify(vizual);
}

export function podpisUlohy(uloha: Uloha): string {
  return [
    uloha.zadaniKlic,
    JSON.stringify(uloha.parametry),
    normalizovanyVizual(uloha),
  ].join('|');
}

// Vizualy, ktere jsou samotnym obsahem ulohy a parametry je
// nekoduji (rada tvaru, stavba, cesta siti...): stejny text
// a cisla s jinym takovym vizualem jsou jiny priklad. U ostatnich
// vizualu staci shoda textu a cisel, aby slo o stejny priklad
// (napr. stejna otazka jednou bez obrazku a jednou s kalendarem).
const OBSAHOVE_VIZUALY = new Set([
  'tvary', 'telesa', 'cary', 'stavba', 'sit', 'soumernost',
  'primky', 'mince',
]);

function kliceUlohy(uloha: Uloha): string[] {
  const klice = [podpisUlohy(uloha)];
  if (!OBSAHOVE_VIZUALY.has(uloha.vizual.typ)) {
    klice.push(`text|${uloha.zadaniKlic}|${JSON.stringify(uloha.parametry)}`);
  }
  return klice;
}

// Vygeneruje ulohy podle slotu; kdyz se podpis v misi opakuje,
// zkusi dalsi pokus seedu (deterministicky, max 100 pokusu na slot).
// Podpis ukazky (Sam ji resi pred ditetem, stejny seed jako
// ukazkaZeSlotu) je rezervovany, aby se zadny ukol s ukazkou
// neshodoval; dite by ho jinak videlo dvakrat.
export function generujSloty(
  seed: Seed,
  pocetSlotu: number,
  vytvor: (nahoda: Nahoda, slot: number) => Uloha,
): Uloha[] {
  const ulohy: Uloha[] = [];
  // Ukazka je ze slotu 0, vyjimecne ze slotu 1 (prazdny kosik
  // v misi 2 lesa); rezervuji se obe moznosti.
  const podpisy = new Set<string>([
    ...kliceUlohy(vytvor(new Nahoda(`${seed}:ukazka`), 0)),
    ...kliceUlohy(vytvor(new Nahoda(`${seed}:ukazka`), 1)),
  ]);
  for (let slot = 0; slot < pocetSlotu; slot++) {
    let uloha = vytvor(new Nahoda(`${seed}:${slot}:0`), slot);
    for (
      let pokus = 1;
      kliceUlohy(uloha).some((k) => podpisy.has(k)) && pokus <= 100;
      pokus++
    ) {
      uloha = vytvor(new Nahoda(`${seed}:${slot}:${pokus}`), slot);
    }
    for (const klic of kliceUlohy(uloha)) podpisy.add(klic);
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
