import type { StavDovednosti, ZaznamDovednosti } from '../jadro/typy.ts';
import type { KlicTextu } from '../lokalizace/index.ts';
import { vsechnyDovednosti } from '../mise/typy.ts';
import { SVETY } from '../svety/svety.ts';

// Rodicovsky prehled dovednosti v slovech (audit V6): zadna surova
// data (pokusy, procenta, ID, enumy), jen nazev, slovni stav a veta
// vysvetleni. Zahrnuje i nezacate dovednosti svetu s obsahem, aby
// rodic videl cely obraz, seskupene podle sveta v poradi uciva.
export const KLIC_STAVU: Record<StavDovednosti, KlicTextu> = {
  nova: 'stavNova',
  'uci-se': 'stavUciSe',
  zvlada: 'stavZvlada',
  jista: 'stavJista',
};

export const KLIC_VYSVETLENI_STAVU: Record<StavDovednosti, KlicTextu> = {
  nova: 'stavNovaVysvetleni',
  'uci-se': 'stavUciSeVysvetleni',
  zvlada: 'stavZvladaVysvetleni',
  jista: 'stavJistaVysvetleni',
};

export interface RadekPrehledu {
  nazevKlic: KlicTextu;
  stavKlic: KlicTextu;
  vysvetleniKlic: KlicTextu;
  stav: StavDovednosti;
}

export interface SkupinaPrehledu {
  svetId: string;
  svetNazevKlic: KlicTextu;
  radky: RadekPrehledu[];
}

export function prehledDovednosti(
  zaznamy: Record<string, ZaznamDovednosti>,
  // Jen svety do rocniku ditete, aby rodic nevidel zahlceni budoucim ucivem.
  maxRocnik: number = 5,
): SkupinaPrehledu[] {
  const dovednosti = vsechnyDovednosti();
  return SVETY.filter((svet) => svet.rocnik <= maxRocnik).flatMap((svet) => {
    const radky = dovednosti
      .filter((d) => d.svetId === svet.id)
      .map((d): RadekPrehledu => {
        const stav = zaznamy[d.id]?.stav ?? 'nova';
        return {
          nazevKlic: d.nazevKlic as KlicTextu,
          stavKlic: KLIC_STAVU[stav],
          vysvetleniKlic: KLIC_VYSVETLENI_STAVU[stav],
          stav,
        };
      });
    return radky.length > 0
      ? [{ svetId: svet.id, svetNazevKlic: svet.nazevKlic as KlicTextu, radky }]
      : [];
  });
}

// Souhrn poctu dovednosti v kazdem stavu (ne pokusu ditete).
export function souhrnStavu(
  skupiny: SkupinaPrehledu[],
): Record<StavDovednosti, number> {
  const souhrn: Record<StavDovednosti, number> = {
    nova: 0, 'uci-se': 0, zvlada: 0, jista: 0,
  };
  for (const skupina of skupiny) {
    for (const radek of skupina.radky) souhrn[radek.stav] += 1;
  }
  return souhrn;
}
