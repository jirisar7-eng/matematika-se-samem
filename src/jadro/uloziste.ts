import { vychoziNastaveni, vychoziStav } from './vychoziStav.ts';
import type { StavAplikace } from './typy.ts';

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

// Migrace: neznama/chybejici verze -> vychozi stav doplneny o to, co lze zachranit.
export function migruj(surova: unknown): StavAplikace {
  const zaklad = vychoziStav();
  if (typeof surova !== 'object' || surova === null) return zaklad;
  const s = surova as Partial<StavAplikace> & { verze?: number };
  return {
    ...zaklad,
    prvniSpusteniHotovo: s.prvniSpusteniHotovo === true,
    aktivniProfilId: typeof s.aktivniProfilId === 'string' ? s.aktivniProfilId : null,
    profily: Array.isArray(s.profily) ? s.profily : [],
    nastaveni: { ...vychoziNastaveni(), ...(s.nastaveni ?? {}) },
    dovednosti: s.dovednosti ?? {},
    sbirka: s.sbirka ?? {},
    pin: s.pin && typeof s.pin.hash === 'string' && typeof s.pin.sul === 'string' ? s.pin : null,
    verze: 1,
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
