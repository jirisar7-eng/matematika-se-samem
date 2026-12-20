// Zobrazeni odpovedi v misi (Jiri 20. 12. 2026: „Ukazuje se
// vysledek“). Spravna odpoved ani vysvetleni se diteti nikdy
// neukazou pred jeho odpovedi — plati pro ukazku i ulohy vsech
// misi. Tady je pravidlo na jednom miste, UI ho jen pouziva.

export type StavMoznosti = 'bezna' | 'spravna' | 'vybranaSpatne';

// Zvyrazneni spravne moznosti az po spravne odpovedi ditete.
// Pred odpovedi jsou vsechny moznosti stejne, po spatne volbe se
// oznacuje jen vybrana (spravna zustava skryta).
export function stavMoznosti(
  moznostId: string,
  spravnaId: string,
  vybranaId: string | null,
  spravneZodpovezeno: boolean,
): StavMoznosti {
  if (spravneZodpovezeno && moznostId === spravnaId) return 'spravna';
  if (!spravneZodpovezeno && vybranaId === moznostId) return 'vybranaSpatne';
  return 'bezna';
}

// Napoveda ve 3 krocich: treti krok v textech misi casto primo
// rika vysledek („spolecne dopocitani“). Pred spravnou odpovedi
// se proto treti krok neukazuje doslova, UI misto nej zobrazi
// obecne povzbuzeni k pocitani spolecne bez cisla vysledku.
// Vraci index klice napovedy, nebo null pro obecny text.
export function krokNapovedyPredOdpovedi(napoveda: number): number | null {
  if (napoveda <= 0 || napoveda >= 3) return null;
  return napoveda - 1;
}

export function jeObecnaNapoveda(napoveda: number): boolean {
  return napoveda >= 3;
}
