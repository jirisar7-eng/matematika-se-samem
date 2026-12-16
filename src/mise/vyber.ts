import { doporucenaPodpora, jeZralaNaOpakovani, type UrovenPodpory } from '../jadro/adaptace.ts';
import type { ZaznamDovednosti } from '../jadro/typy.ts';
import { miseProSvet, type MiseDefinice } from './typy.ts';

// Adaptace vyberu mise: nejdriv dovednost zrala na opakovani
// (vraci se v jinem pribehu, idealne pribehove misi), pak prvni
// mise, jejiz dovednosti dite jeste nezvlada, jinak posledni mise.
export function doporucenaMise(
  svetId: string,
  zaznamy: Record<string, ZaznamDovednosti>,
  ted: Date = new Date(),
): MiseDefinice | undefined {
  const mise = miseProSvet(svetId);
  if (mise.length === 0) return undefined;

  const zrale = new Set(
    Object.values(zaznamy)
      .filter((z) => jeZralaNaOpakovani(z, ted))
      .map((z) => z.dovednostId),
  );
  if (zrale.size > 0) {
    // Pribehova mise (vic dovednosti) je nejlepsi opakovaci pribeh.
    const opakovaci = [...mise].reverse()
      .find((m) => m.dovednostIds.some((id) => zrale.has(id)));
    if (opakovaci) return opakovaci;
  }

  const nedokoncena = mise.find((m) => m.dovednostIds.some((id) => {
    const zaznam = zaznamy[id];
    return !zaznam || zaznam.stav === 'nova' || zaznam.stav === 'uci-se';
  }));
  return nedokoncena ?? mise[mise.length - 1];
}

// Mira podpory pro misi podle nejslabsi dovednosti mise.
export function podporaProMisi(
  mise: MiseDefinice,
  zaznamy: Record<string, ZaznamDovednosti>,
): UrovenPodpory {
  const urovne = mise.dovednostIds.map((id) => doporucenaPodpora(zaznamy[id]));
  return Math.max(...urovne) as UrovenPodpory;
}

// Mise navrzena ke klidnemu opakovani na Domove: pribehova mise
// obsahujici nejdele neprocvicovanou zralou dovednost, jinak null.
export function miseKOpakovani(
  svetId: string,
  zaznamy: Record<string, ZaznamDovednosti>,
  ted: Date = new Date(),
): MiseDefinice | null {
  const mise = miseProSvet(svetId);
  const zrale = Object.values(zaznamy)
    .filter((z) => jeZralaNaOpakovani(z, ted))
    .sort((a, b) => a.aktualizovano.localeCompare(b.aktualizovano));
  for (const zaznam of zrale) {
    const kandidati = mise.filter((m) => m.dovednostIds.includes(zaznam.dovednostId));
    if (kandidati.length > 0) {
      // Pribehova mise (vic dovednosti) je nejjemnejsi opakovani.
      return [...kandidati].sort(
        (a, b) => b.dovednostIds.length - a.dovednostIds.length || b.poradi - a.poradi,
      )[0];
    }
  }
  return null;
}
