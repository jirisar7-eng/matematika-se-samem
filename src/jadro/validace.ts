import type {
  Nastaveni, Odmena, Profil, StavAplikace, UdalostOdemceni, ZaznamDovednosti,
} from './typy.ts';
import { vychoziNastaveni } from './vychoziStav.ts';

// Validace dat z uloziste a zalohy (auditni nalez: nevalidovany import
// mohl aplikaci trvale shodit a obejit PIN). Kazda polozka se overi;
// neplatne se zahodi, nikdy se nesaha na neoverena pole.
// Blok 2 (audit 16. 12. 2026): limity velikosti a deduplikace, aby
// poskozena nebo cizi zaloha nemohla nafouknout stav (obri jmeno,
// tisice zaznamu, duplicitni profily a nalepky, uspesne > pokusy).
export const LIMITY_VALIDACE = {
  maxProfily: 10,
  maxDelkaJmena: 40,
  maxDelkaId: 80,
  maxDovednostiNaProfil: 200,
  maxOdmenNaProfil: 500,
  maxPokusy: 1_000_000,
} as const;

export function jeObjekt(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function jeCislo(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function jeKratkyRetezec(v: unknown): v is string {
  return typeof v === 'string' && v.length > 0 && v.length <= LIMITY_VALIDACE.maxDelkaId;
}

export function overProfil(v: unknown): Profil | null {
  if (!jeObjekt(v)) return null;
  if (!jeKratkyRetezec(v.id)) return null;
  if (typeof v.jmeno !== 'string' || !v.jmeno.trim()) return null;
  if (!jeCislo(v.rocnik) || ![1, 2, 3, 4, 5].includes(v.rocnik)) return null;
  return {
    id: v.id,
    jmeno: v.jmeno.trim().slice(0, LIMITY_VALIDACE.maxDelkaJmena),
    rocnik: v.rocnik as Profil['rocnik'],
    jenVlastniRocnik: v.jenVlastniRocnik === true,
    vytvoreno: typeof v.vytvoreno === 'string' ? v.vytvoreno.slice(0, 40) : '',
  };
}

// Profily: platne, bez duplicitnich ID, s limitem poctu.
export function overProfily(v: unknown): Profil[] {
  if (!Array.isArray(v)) return [];
  const videna = new Set<string>();
  const vysledek: Profil[] = [];
  for (const polozka of v) {
    if (vysledek.length >= LIMITY_VALIDACE.maxProfily) break;
    const profil = overProfil(polozka);
    if (!profil || videna.has(profil.id)) continue;
    videna.add(profil.id);
    vysledek.push(profil);
  }
  return vysledek;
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
    automatickeAktualizace: typeof v.automatickeAktualizace === 'boolean'
      ? v.automatickeAktualizace : zaklad.automatickeAktualizace,
  };
}

const STAVY = ['nova', 'uci-se', 'zvlada', 'jista'];

export function overDovednosti(
  v: unknown,
): StavAplikace['dovednosti'] {
  if (!jeObjekt(v)) return {};
  const vysledek: StavAplikace['dovednosti'] = {};
  for (const [profilId, zaznamy] of Object.entries(v)) {
    if (!jeKratkyRetezec(profilId) || !jeObjekt(zaznamy)) continue;
    const ciste: Record<string, ZaznamDovednosti> = {};
    for (const [id, z] of Object.entries(zaznamy)) {
      if (Object.keys(ciste).length >= LIMITY_VALIDACE.maxDovednostiNaProfil) break;
      if (!jeKratkyRetezec(id) || !jeObjekt(z)) continue;
      if (typeof z.stav !== 'string' || !STAVY.includes(z.stav)) continue;
      if (!jeCislo(z.pokusy) || !jeCislo(z.uspesne)) continue;
      const pokusy = Math.min(
        LIMITY_VALIDACE.maxPokusy, Math.max(0, Math.floor(z.pokusy)));
      ciste[id] = {
        dovednostId: id,
        stav: z.stav as ZaznamDovednosti['stav'],
        pokusy,
        // Uspesne nikdy vic nez pokusy (poskozena zaloha).
        uspesne: Math.min(pokusy, Math.max(0, Math.floor(z.uspesne))),
        aktualizovano: typeof z.aktualizovano === 'string'
          ? z.aktualizovano.slice(0, 40) : '',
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
    if (!jeKratkyRetezec(profilId) || !Array.isArray(odmeny)) continue;
    const videna = new Set<string>();
    const ciste: Odmena[] = [];
    for (const o of odmeny) {
      if (ciste.length >= LIMITY_VALIDACE.maxOdmenNaProfil) break;
      if (!jeObjekt(o) || !jeKratkyRetezec(o.id) || videna.has(o.id)) continue;
      videna.add(o.id);
      const druh = o.druh === 'cast-mapy' || o.druh === 'stavba' ? o.druh : 'nalepka';
      ciste.push({
        id: o.id,
        druh,
        ziskano: typeof o.ziskano === 'string' ? o.ziskano.slice(0, 40) : '',
      });
    }
    vysledek[profilId] = ciste;
  }
  return vysledek;
}

export function overOdemceni(v: unknown): StavAplikace['odemceni'] {
  if (!jeObjekt(v)) return {};
  const vysledek: StavAplikace['odemceni'] = {};
  for (const [profilId, udalosti] of Object.entries(v)) {
    if (!jeKratkyRetezec(profilId) || !Array.isArray(udalosti)) continue;
    const videna = new Set<string>(); const ciste: UdalostOdemceni[] = [];
    for (const u of udalosti) {
      if (ciste.length >= 200 || !jeObjekt(u) || !jeKratkyRetezec(u.id) || videna.has(u.id)) continue;
      if (u.druh !== 'prvek' && u.druh !== 'svet') continue;
      if (!jeKratkyRetezec(u.svetId) || !jeKratkyRetezec(u.minihraKlic)) continue;
      videna.add(u.id);
      ciste.push({ id: u.id, druh: u.druh, svetId: u.svetId,
        prvekId: jeKratkyRetezec(u.prvekId) ? u.prvekId : null,
        minihraKlic: u.minihraKlic,
        vytvoreno: typeof u.vytvoreno === 'string' ? u.vytvoreno.slice(0, 40) : '',
        odeslano: u.odeslano === true,
        ...(jeKratkyRetezec(u.odmitnuti) ? { odmitnuti: u.odmitnuti } : {}) });
    }
    vysledek[profilId] = ciste;
  }
  return vysledek;
}

const SDILENY_PROFIL_RE = /^SYN-SAM-PROFILE-[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

// Mapovani na sdilene jadro: jen platna SYN-SAM-PROFILE id, bez duplicit.
export function overSynthesisMapovani(v: unknown): Record<string, string> {
  if (!jeObjekt(v)) return {};
  const vysledek: Record<string, string> = {};
  const pouzita = new Set<string>();
  for (const [lokalniId, sdileneId] of Object.entries(v)) {
    if (!jeKratkyRetezec(lokalniId) || typeof sdileneId !== 'string') continue;
    if (!SDILENY_PROFIL_RE.test(sdileneId) || pouzita.has(sdileneId)) continue;
    pouzita.add(sdileneId);
    vysledek[lokalniId] = sdileneId;
  }
  return vysledek;
}

// Rozehrana mise: jen platne tvary, omezeny pocet odpovedi a delky,
// aby poskozena zaloha nemohla nafouknout stav ani shodit prubeh.
export function overRozpracovaneMise(
  v: unknown,
): StavAplikace['rozpracovaneMise'] {
  if (!jeObjekt(v)) return {};
  const vysledek: StavAplikace['rozpracovaneMise'] = {};
  for (const [profilId, p] of Object.entries(v)) {
    if (!jeKratkyRetezec(profilId) || !jeObjekt(p)) continue;
    if (!jeKratkyRetezec(p.miseId) || !jeKratkyRetezec(p.svetId)) continue;
    if (typeof p.seed !== 'string' || !p.seed || p.seed.length > 200) continue;
    if (p.faze !== 'ukazka' && p.faze !== 'uloha') continue;
    if (!jeCislo(p.index) || p.index < 0 || p.index > 50) continue;
    const odpovedi: Record<string, string> = {};
    if (jeObjekt(p.odpovedi)) {
      for (const [klic, hodnota] of Object.entries(p.odpovedi)) {
        if (Object.keys(odpovedi).length >= 50) break;
        if (!/^\d{1,2}$/.test(klic) || !jeKratkyRetezec(hodnota)) continue;
        odpovedi[klic] = hodnota;
      }
    }
    vysledek[profilId] = {
      miseId: p.miseId,
      svetId: p.svetId,
      seed: p.seed,
      faze: p.faze,
      index: Math.floor(p.index),
      odpovedi,
      aktualizovano: typeof p.aktualizovano === 'string'
        ? p.aktualizovano.slice(0, 40) : '',
    };
  }
  return vysledek;
}
