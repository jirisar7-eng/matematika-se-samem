import type { Odmena } from './typy.ts';
import { vsechnyMise, type MiseDefinice } from '../mise/typy.ts';

// Funkcni sbirka: nalepky se vazou na mise (nazev vidi dite),
// dokonceni vsech misi sveta slozi cast mapy. Zadna mena, loot
// boxy ani zebricky; surove ID odmeny se nikdy nezobrazuje.
export interface PolozkaSbirky {
  odmenaId: string;
  druh: Odmena['druh'];
  // Klic nazvu mise do obsahovych textu; null = obecna nalepka.
  miseNazevKlic: string | null;
  svetId: string | null;
  ziskano: string;
}

export interface PostupMapy {
  svetId: string;
  ziskane: number;
  celkem: number;
  hotova: boolean;
}

function misePodleOdmeny(odmenaId: string): MiseDefinice | undefined {
  return vsechnyMise().find((m) => m.odmenaId === odmenaId);
}

export function polozkySbirky(odmeny: Odmena[]): PolozkaSbirky[] {
  return odmeny.map((odmena) => {
    const mise = odmena.druh === 'cast-mapy'
      ? undefined
      : misePodleOdmeny(odmena.id);
    const svetId = odmena.druh === 'cast-mapy'
      ? odmena.id.replace(/^cast-mapy-/, '')
      : (mise?.svetId ?? null);
    return {
      odmenaId: odmena.id,
      druh: odmena.druh,
      miseNazevKlic: mise?.nazevKlic ?? null,
      svetId,
      ziskano: odmena.ziskano,
    };
  });
}

// Postup mapy kazdeho sveta s misemi podle ziskanych nalepek.
export function postupMap(odmeny: Odmena[]): PostupMapy[] {
  const ziskaneIds = new Set(odmeny.map((o) => o.id));
  const svety = [...new Set(vsechnyMise().map((m) => m.svetId))];
  return svety.map((svetId) => {
    const mise = vsechnyMise().filter((m) => m.svetId === svetId);
    const ziskane = mise.filter((m) => ziskaneIds.has(m.odmenaId)).length;
    return {
      svetId,
      ziskane,
      celkem: mise.length,
      hotova: mise.length > 0 && ziskane === mise.length,
    };
  });
}

export function idCastiMapy(svetId: string): string {
  return `cast-mapy-${svetId}`;
}
