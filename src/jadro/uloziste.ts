import { vychoziStav } from './vychoziStav.ts';
import type { StavAplikace } from './typy.ts';
import { overStavOchranyPinu } from './pinOchrana.ts';
import { jeObjekt, overDovednosti, overNastaveni, overProfil, overSbirku } from './validace.ts';

// Rozhrani uloziste: na zarizeni se napoji AsyncStorage, na webu localStorage.
// Jadro o konkretni technologii nevi.
export interface Uloziste {
  nacti(): Promise<string | null>;
  uloz(data: string): Promise<void>;
}

export class PametoveUloziste implements Uloziste {
  private data: string | null = null;
  async nacti(): Promise<string | null> { return this.data; }
  async uloz(data: string): Promise<void> { this.data = data; }
}

export function serializuj(stav: StavAplikace): string {
  return JSON.stringify(stav);
}

// Migrace: kazda polozka se validuje (validace.ts), neplatne se zahodi.
// Poskozena data nesmi aplikaci shodit ani zmenit PIN.
export function migruj(surova: unknown): StavAplikace {
  const zaklad = vychoziStav();
  if (!jeObjekt(surova)) return zaklad;
  const s = surova;
  const profily = Array.isArray(s.profily)
    ? s.profily.flatMap((p) => { const c = overProfil(p); return c ? [c] : []; })
    : [];
  const aktivniProfilId =
    typeof s.aktivniProfilId === 'string' && profily.some((p) => p.id === s.aktivniProfilId)
      ? s.aktivniProfilId
      : (profily[0]?.id ?? null);
  const pin = jeObjekt(s.pin) && typeof s.pin.hash === 'string' && s.pin.hash
    && typeof s.pin.sul === 'string' && s.pin.sul
    ? { sul: s.pin.sul, hash: s.pin.hash }
    : null;
  return {
    verze: 1,
    prvniSpusteniHotovo: s.prvniSpusteniHotovo === true,
    aktivniProfilId,
    profily,
    nastaveni: overNastaveni(s.nastaveni),
    dovednosti: overDovednosti(s.dovednosti),
    sbirka: overSbirku(s.sbirka),
    pin,
    pinOchrana: overStavOchranyPinu(s.pinOchrana),
  };
}

export function deserializuj(text: string | null): StavAplikace {
  if (!text) return vychoziStav();
  try { return migruj(JSON.parse(text)); } catch { return vychoziStav(); }
}

export async function nactiStav(uloziste: Uloziste): Promise<StavAplikace> {
  return deserializuj(await uloziste.nacti());
}

export async function ulozStav(uloziste: Uloziste, stav: StavAplikace): Promise<void> {
  await uloziste.uloz(serializuj(stav));
}
