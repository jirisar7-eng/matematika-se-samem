import type { Odmena } from '../../jadro/typy.ts';
import type { MiseDefinice } from '../../mise/typy.ts';

// Graficke mestecko sveta 2: 9 budov po 3 misich. Kazda budova ma
// ctyri vzhledy (0 rozpadla, 1 po prvni misi, 2 po druhe, 3 opravena),
// takze kazda dokoncena mise viditelne opravi kousek domecku.
// Stav se odvozuje jen z nalepek dokoncenych misi v profilu; oprava
// se nikdy neztraci a opakovani mise nic neodecita.
export interface BudovaMestecka {
  id: string;
  nazevKlic: string;
  // Poradi misi uvnitr sveta (1-30); skupina muze mit vic misi.
  poradiMisi: number[];
  akcent: string;
}

export const BUDOVY_MESTECKA: BudovaMestecka[] = [
  { id: 'brana-z-lesa', nazevKlic: 'budovaBranaZLesa', poradiMisi: [1, 2, 3], akcent: '#C6533B' },
  { id: 'dilna-stavitelu', nazevKlic: 'budovaDilnaStavitelu', poradiMisi: [4, 5, 6], akcent: '#2E7FB8' },
  { id: 'ulice-sta-cisel', nazevKlic: 'budovaUliceStaCisel', poradiMisi: [7, 8, 9], akcent: '#3E9B6F' },
  { id: 'trznice-s-vezou', nazevKlic: 'budovaTrzniceSVezou', poradiMisi: [10, 11, 12], akcent: '#D97742' },
  { id: 'mericsky-dum', nazevKlic: 'budovaMericskyDum', poradiMisi: [13, 14, 15], akcent: '#7A5FBF' },
  { id: 'obchudek', nazevKlic: 'budovaObchudek', poradiMisi: [16, 17, 18, 19, 20, 21], akcent: '#C6536B' },
  { id: 'pekarna', nazevKlic: 'budovaPekarna', poradiMisi: [22, 23, 24], akcent: '#B7791F' },
  { id: 'slavnostni-radnice', nazevKlic: 'budovaSlavnostniRadnice', poradiMisi: [25, 26, 27], akcent: '#D9A441' },
  { id: 'samuv-obchod', nazevKlic: 'budovaSamuvObchod', poradiMisi: [28, 29, 30, 31], akcent: '#1F6FB2' },
];

export type StupenOpravy = 0 | 1 | 2 | 3;

export interface StavBudovy {
  budova: BudovaMestecka;
  mise: MiseDefinice[];
  hotoveMise: MiseDefinice[];
  stupen: StupenOpravy;
  dalsiMise: MiseDefinice | null;
}

export function stavBudov(
  miseSveta: MiseDefinice[],
  odmeny: Odmena[],
  budovy: BudovaMestecka[] = BUDOVY_MESTECKA,
): StavBudovy[] {
  const ziskane = new Set(odmeny.map((o) => o.id));
  return budovy.map((budova) => {
    const serazene = [...miseSveta].sort((a, b) => a.poradi - b.poradi);
    const mise = budova.poradiMisi
      .map((poradi) => serazene[poradi - 1])
      .filter((m): m is MiseDefinice => Boolean(m));
    const hotoveMise = mise.filter((m) => ziskane.has(m.odmenaId));
    const stupen = (hotoveMise.length === 0 ? 0 : Math.min(3, Math.ceil((hotoveMise.length * 3) / mise.length))) as StupenOpravy;
    return {
      budova,
      mise,
      hotoveMise,
      stupen,
      dalsiMise: mise.find((m) => !ziskane.has(m.odmenaId)) ?? null,
    };
  });
}

export function postupMestecka(
  miseSveta: MiseDefinice[],
  odmeny: Odmena[],
  budovy: BudovaMestecka[] = BUDOVY_MESTECKA,
): { hotovo: number; celkem: number; opravenychBudov: number } {
  const ziskane = new Set(odmeny.map((o) => o.id));
  return {
    hotovo: miseSveta.filter((m) => ziskane.has(m.odmenaId)).length,
    celkem: miseSveta.length,
    opravenychBudov: stavBudov(miseSveta, odmeny, budovy)
      .filter((s) => s.stupen === 3).length,
  };
}
