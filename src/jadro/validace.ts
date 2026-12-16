import type {
  Nastaveni, Odmena, Profil, StavAplikace, ZaznamDovednosti,
} from './typy.ts';
import { vychoziNastaveni } from './vychoziStav.ts';

// Validace dat z uloziste a zalohy (auditni nalez: nevalidovany import
// mohl aplikaci trvale shodit a obejit PIN). Kazda polozka se overi;
// neplatne se zahodi, nikdy se nesaha na neoverena pole.
export function jeObjekt(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function jeCislo(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

export function overProfil(v: unknown): Profil | null {
  if (!jeObjekt(v)) return null;
  if (typeof v.id !== 'string' || !v.id) return null;
  if (typeof v.jmeno !== 'string' || !v.jmeno.trim()) return null;
  if (!jeCislo(v.rocnik) || ![1, 2, 3, 4, 5].includes(v.rocnik)) return null;
  return {
    id: v.id,
    jmeno: v.jmeno,
    rocnik: v.rocnik as Profil['rocnik'],
    vytvoreno: typeof v.vytvoreno === 'string' ? v.vytvoreno : '',
  };
}

export function overNastaveni(v: unknown): Nastaveni {
  const zaklad = vychoziNastaveni();
  if (!jeObjekt(v)) return zaklad;
  return {
    jazyk: v.jazyk === 'sk' ? 'sk' : 'cs',
    mena: v.mena === 'EUR' ? 'EUR' : 'CZK',
    zvuk: typeof v.zvuk === 'boolean' ? v.zvuk : zaklad.zvuk,
    predcitani: typeof v.predcitani === 'boolean' ? v.predcitani : zaklad.predcitani,
    klidnyRezim: typeof v.klidnyRezim === 'boolean' ? v.klidnyRezim : zaklad.klidnyRezim,
    vzhled: v.vzhled === 'tmavy' || v.vzhled === 'oled' ? v.vzhled : 'svetly',
    velikostTextu: v.velikostTextu === 'velka' || v.velikostTextu === 'nejvetsi'
      ? v.velikostTextu : 'bezna',
    kontrast: typeof v.kontrast === 'boolean' ? v.kontrast : zaklad.kontrast,
  };
}

const STAVY = ['nova', 'uci-se', 'zvlada', 'jista'];

export function overDovednosti(
  v: unknown,
): StavAplikace['dovednosti'] {
  if (!jeObjekt(v)) return {};
  const vysledek: StavAplikace['dovednosti'] = {};
  for (const [profilId, zaznamy] of Object.entries(v)) {
    if (!jeObjekt(zaznamy)) continue;
    const ciste: Record<string, ZaznamDovednosti> = {};
    for (const [id, z] of Object.entries(zaznamy)) {
      if (!jeObjekt(z)) continue;
      if (typeof z.stav !== 'string' || !STAVY.includes(z.stav)) continue;
      if (!jeCislo(z.pokusy) || !jeCislo(z.uspesne)) continue;
      ciste[id] = {
        dovednostId: id,
        stav: z.stav as ZaznamDovednosti['stav'],
        pokusy: Math.max(0, Math.floor(z.pokusy)),
        uspesne: Math.max(0, Math.floor(z.uspesne)),
        aktualizovano: typeof z.aktualizovano === 'string' ? z.aktualizovano : '',
      };
    }
    vysledek[profilId] = ciste;
  }
  return vysledek;
}

export function overSbirku(v: unknown): StavAplikace['sbirka'] {
  if (!jeObjekt(v)) return {};
  const vysledek: StavAplikace['sbirka'] = {};
  for (const [profilId, odmeny] of Object.entries(v)) {
    if (!Array.isArray(odmeny)) continue;
    vysledek[profilId] = odmeny.flatMap((o): Odmena[] => {
      if (!jeObjekt(o) || typeof o.id !== 'string' || !o.id) return [];
      const druh = o.druh === 'cast-mapy' || o.druh === 'stavba' ? o.druh : 'nalepka';
      return [{ id: o.id, druh, ziskano: typeof o.ziskano === 'string' ? o.ziskano : '' }];
    });
  }
  return vysledek;
}
