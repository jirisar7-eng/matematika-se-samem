import type { RozpracovanaMise, StavAplikace } from './typy.ts';

// Rozehrana mise se uklada na zarizeni (Jiri 20. 12. 2026: „Chybi
// moznost pokracovat“). Seed urcuje ulohy deterministicky, takze po
// ukonceni mise, zavreni aplikace i restartu dite pokracuje presne
// tam, kde skoncilo, vcetne svych odpovedi. Po dokonceni mise se
// ulozeny postup maze. Postup je jen na zarizeni, nikdy se
// nesynchronizuje ani neposila na server.

export function jeRozpracovana(postup: RozpracovanaMise | null | undefined): boolean {
  if (!postup) return false;
  return postup.faze === 'uloha'
    || postup.index > 0
    || Object.keys(postup.odpovedi).length > 0;
}

// Ulozi (nebo smaze, postup === null) rozehranou misi profilu.
export function ulozPostupMise(
  stav: StavAplikace,
  profilId: string,
  postup: RozpracovanaMise | null,
): StavAplikace {
  const rozpracovaneMise = { ...stav.rozpracovaneMise };
  if (postup === null) delete rozpracovaneMise[profilId];
  else rozpracovaneMise[profilId] = postup;
  return { ...stav, rozpracovaneMise };
}

// Postup jen pro konkretni misi; jina rozehrana mise se nenabizi.
export function postupProMisi(
  stav: StavAplikace,
  profilId: string | null,
  miseId: string,
): RozpracovanaMise | null {
  if (!profilId) return null;
  const postup = stav.rozpracovaneMise[profilId];
  return postup && postup.miseId === miseId && jeRozpracovana(postup)
    ? postup
    : null;
}

// Index prvni ulohy, ktera jeste neni spravne zodpovezena.
// -1 = vsechny ulohy hotove (mise se ma uzavrit oslavou).
export function prvniNedokoncenyIndex(
  pocetUloh: number,
  odpovedi: Record<string, string>,
  spravneIdUloh: string[],
): number {
  for (let i = 0; i < pocetUloh; i += 1) {
    if (odpovedi[String(i)] !== spravneIdUloh[i]) return i;
  }
  return -1;
}
