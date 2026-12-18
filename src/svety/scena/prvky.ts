import type { ImageSourcePropType } from 'react-native';
import type { Odmena } from '../../jadro/typy.ts';
import type { MiseDefinice } from '../../mise/typy.ts';

// Spolecny model grafickych scen svetu (mestecko sveta 2 ma vlastni
// starsi model budov; les, dilna, vyprava a kuchyne pouzivaji tenhle).
// Prvek sceny patri skupine misi (obvykle 3) a ma ctyri vzhledy:
// 0 zacatek, 1 po prvni hotove misi, 2 po druhe, 3 hotovo. Stav se
// odvozuje jen z nalepek dokoncenych misi v profilu; pokrok se nikdy
// neztraci a opakovani mise nic neodecita.
export interface PrvekSceny {
  id: string;
  nazevKlic: string;
  poradiMisi: number[];
  akcent: string;
  // Stred x, zakladna y a sirka v % sceny 1152x1536.
  pozice: { x: number; y: number; sirka: number };
  obrazky: ImageSourcePropType[];
}

export type StupenPrvku = 0 | 1 | 2 | 3;

export interface StavPrvku {
  prvek: PrvekSceny;
  mise: MiseDefinice[];
  hotoveMise: MiseDefinice[];
  stupen: StupenPrvku;
  dalsiMise: MiseDefinice | null;
}

export function stavPrvku(
  prvky: PrvekSceny[],
  miseSveta: MiseDefinice[],
  odmeny: Odmena[],
): StavPrvku[] {
  const ziskane = new Set(odmeny.map((o) => o.id));
  const serazene = [...miseSveta].sort((a, b) => a.poradi - b.poradi);
  return prvky.map((prvek) => {
    const mise = prvek.poradiMisi
      .map((poradi) => serazene[poradi - 1])
      .filter((m): m is MiseDefinice => Boolean(m));
    const hotoveMise = mise.filter((m) => ziskane.has(m.odmenaId));
    const stupen = (hotoveMise.length === 0 ? 0 : Math.min(3, Math.ceil((hotoveMise.length * 3) / mise.length))) as StupenPrvku;
    return {
      prvek,
      mise,
      hotoveMise,
      stupen,
      dalsiMise: mise.find((m) => !ziskane.has(m.odmenaId)) ?? null,
    };
  });
}

export function postupSceny(
  miseSveta: MiseDefinice[],
  odmeny: Odmena[],
): { hotovo: number; celkem: number } {
  const ziskane = new Set(odmeny.map((o) => o.id));
  return {
    hotovo: miseSveta.filter((m) => ziskane.has(m.odmenaId)).length,
    celkem: miseSveta.length,
  };
}
