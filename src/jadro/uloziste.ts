import { vychoziStav } from './vychoziStav.ts';
import type { StavAplikace } from './typy.ts';
import { overStavOchranyPinu } from './pinOchrana.ts';
import { jeObjekt, overDovednosti, overNastaveni, overProfily, overSbirku, overOdemceni, overSynthesisMapovani, overRozpracovaneMise } from './validace.ts';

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
  const profily = overProfily(s.profily);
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
    // Invariant prvniho spusteni (blok 2): hotovo jen s PINem a aspon
    // jednim profilem. Jinak by poskozeny stav nechal rodicovskou cast
    // bez PINu nebo aplikaci bez profilu; prvni spusteni je bezpecna
    // cesta obnovy (data dovednosti a sbirky zustavaji).
    prvniSpusteniHotovo: s.prvniSpusteniHotovo === true
      && pin !== null && profily.length > 0,
    aktivniProfilId,
    profily,
    nastaveni: overNastaveni(s.nastaveni),
    dovednosti: overDovednosti(s.dovednosti),
    sbirka: overSbirku(s.sbirka),
    pin,
    pinOchrana: overStavOchranyPinu(s.pinOchrana),
    propojeniMiniher: s.propojeniMiniher === true,
    odemceni: overOdemceni(s.odemceni),
    synthesisMapovani: overSynthesisMapovani(s.synthesisMapovani),
    synthesisZarizeniId: typeof s.synthesisZarizeniId === 'string' && s.synthesisZarizeniId.length <= 128 ? s.synthesisZarizeniId : '',
    rozpracovaneMise: overRozpracovaneMise(s.rozpracovaneMise),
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
