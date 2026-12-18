import type { StavAplikace } from '../jadro/typy.ts';
import type { SdilenyProfil } from './typy.ts';

export const SDILENY_PROFIL_RE =
  /^SYN-SAM-PROFILE-[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

// Mapovani lokalnich profilu na sdilene jadro potvrzuje rodic za PINem.
// Lokalni ID server neprijme; odemceni jde jen pro namapovany zivy profil.
export function namapujProfil(
  stav: StavAplikace, lokalniId: string, sdileneId: string | null,
): StavAplikace {
  const mapovani = { ...stav.synthesisMapovani };
  if (sdileneId === null) {
    delete mapovani[lokalniId];
    return { ...stav, synthesisMapovani: mapovani };
  }
  if (!SDILENY_PROFIL_RE.test(sdileneId)) return stav;
  if (!stav.profily.some((p) => p.id === lokalniId)) return stav;
  // Sdileny profil muze byt namapovany nejvyse na jeden lokalni.
  for (const [klic, hodnota] of Object.entries(mapovani)) {
    if (hodnota === sdileneId && klic !== lokalniId) delete mapovani[klic];
  }
  mapovani[lokalniId] = sdileneId;
  return { ...stav, synthesisMapovani: mapovani };
}

export function ziveSdileneProfily(profily: SdilenyProfil[]): SdilenyProfil[] {
  return profily.filter((p) => !p.deletedAt && SDILENY_PROFIL_RE.test(p.id));
}

// Navrh podle shody jmena; rozhodnuti vzdy potvrzuje rodic.
export function navrhMapovani(
  stav: StavAplikace, sdilene: SdilenyProfil[],
): Record<string, string> {
  const navrh: Record<string, string> = {};
  const zive = ziveSdileneProfily(sdilene);
  for (const lokalni of stav.profily) {
    if (stav.synthesisMapovani[lokalni.id]) continue;
    const shoda = zive.filter(
      (s) => s.name.trim().toLowerCase() === lokalni.jmeno.trim().toLowerCase());
    if (shoda.length === 1) navrh[lokalni.id] = shoda[0].id;
  }
  return navrh;
}
