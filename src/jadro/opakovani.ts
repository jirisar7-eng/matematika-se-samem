import type { StavDovednosti, ZaznamDovednosti } from './typy.ts';

// Klidne opakovani (spaced repetition bez tlaku): dovednost se po
// intervalu podle stavu vrati v pribehu. Zadny odpočet, serie ani
// trest za vynechani; navrh jde vzdy preskocit.
export const INTERVALY_OPAKOVANI_DNU: Record<StavDovednosti, number | null> = {
  nova: null, // jeste nezacata se neopakuje, teprve se uci
  'uci-se': 2,
  zvlada: 5,
  jista: 14, // i jista se obcas jemne pripomene, nikdy neklesa
};

export function dnuOdAktivity(zaznam: ZaznamDovednosti, ted: Date): number {
  const cas = new Date(zaznam.aktualizovano).getTime();
  if (!Number.isFinite(cas)) return 0;
  return (ted.getTime() - cas) / 86_400_000;
}

export function jeZralaNaOpakovani(
  zaznam: ZaznamDovednosti, ted: Date = new Date(),
): boolean {
  const interval = INTERVALY_OPAKOVANI_DNU[zaznam.stav];
  if (interval === null || zaznam.pokusy === 0) return false;
  return dnuOdAktivity(zaznam, ted) >= interval;
}

// Nejdele neprocvicovana zrala dovednost, nebo null. Poradi je
// klidne a deterministicke (nejstarsi aktivita prvni).
export function navrhOpakovani(
  zaznamy: Record<string, ZaznamDovednosti>, ted: Date = new Date(),
): ZaznamDovednosti | null {
  const zrale = Object.values(zaznamy)
    .filter((z) => jeZralaNaOpakovani(z, ted))
    .sort((a, b) => dnuOdAktivity(b, ted) - dnuOdAktivity(a, ted));
  return zrale[0] ?? null;
}
