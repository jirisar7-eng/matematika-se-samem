import type { StavAplikace, ZaznamDovednosti } from '../jadro/typy.ts';
import { ChybaSynthesisId } from './typy.ts';
import type { KlientSynthesisId } from './klient.ts';

// Sync pokroku Matematiky ve vlastnim scope (faze 4): progress,
// badges, app_settings podle allowlistu. Klicovano sdilenym profilem,
// starsi zapis pokrok nikdy nesnizi (monotonni merge i na klientu).
const SCOPE = 'matematika-se-samem';
const PORADI_STAVU = ['nova', 'uci-se', 'zvlada', 'jista'];

function jeObjekt(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

export function payloadPokroku(stav: StavAplikace): Record<string, unknown> {
  const byProfile: Record<string, unknown> = {};
  for (const profil of stav.profily) {
    const sdileneId = stav.synthesisMapovani[profil.id];
    if (!sdileneId) continue;
    byProfile[sdileneId] = { dovednosti: stav.dovednosti[profil.id] ?? {} };
  }
  return { schemaVersion: 1, byProfile };
}

export function payloadOdznaku(stav: StavAplikace): Record<string, unknown> {
  const byProfile: Record<string, unknown> = {};
  for (const profil of stav.profily) {
    const sdileneId = stav.synthesisMapovani[profil.id];
    if (!sdileneId) continue;
    byProfile[sdileneId] = (stav.sbirka[profil.id] ?? []).map((o) => o.id);
  }
  return { schemaVersion: 1, byProfile };
}

export function payloadNastaveniAplikace(
  stav: StavAplikace, deviceId: string, ted: Date = new Date(),
): Record<string, unknown> {
  const aktivni = stav.profily.find((p) => p.id === stav.aktivniProfilId);
  return {
    soundEnabled: stav.nastaveni.zvuk,
    ttsEnabled: stav.nastaveni.predcitani,
    showHints: true,
    rewardsEnabled: true,
    grade: aktivni?.rocnik ?? null,
    updatedAt: ted.toISOString(),
    deviceId,
  };
}

// Slouci vzdaleny pokrok do lokalniho monotonne: cisla max, stav
// dovednosti nikdy neklesne, odznaky sjednoceni.
export function slucVzdalenyPokrok(
  stav: StavAplikace, progress: unknown, badges: unknown,
): StavAplikace {
  let novy = stav;
  const byProfile = jeObjekt(progress) && jeObjekt(progress.byProfile)
    ? progress.byProfile : {};
  const odznaky = jeObjekt(badges) && jeObjekt(badges.byProfile)
    ? badges.byProfile : {};
  for (const profil of stav.profily) {
    const sdileneId = stav.synthesisMapovani[profil.id];
    if (!sdileneId) continue;
    const vzdalene = byProfile[sdileneId];
    if (jeObjekt(vzdalene) && jeObjekt(vzdalene.dovednosti)) {
      const lokalni = { ...(novy.dovednosti[profil.id] ?? {}) };
      for (const [id, zaznam] of Object.entries(vzdalene.dovednosti)) {
        if (!jeObjekt(zaznam)) continue;
        const soucasny: ZaznamDovednosti | undefined = lokalni[id];
        const stavDovednosti = typeof zaznam.stav === 'string'
          && PORADI_STAVU.includes(zaznam.stav) ? zaznam.stav : 'nova';
        const pokusy = typeof zaznam.pokusy === 'number' ? zaznam.pokusy : 0;
        const uspesne = typeof zaznam.uspesne === 'number' ? zaznam.uspesne : 0;
        lokalni[id] = {
          dovednostId: id,
          stav: (PORADI_STAVU.indexOf(stavDovednosti)
            > PORADI_STAVU.indexOf(soucasny?.stav ?? 'nova')
            ? stavDovednosti : (soucasny?.stav ?? stavDovednosti)) as ZaznamDovednosti['stav'],
          pokusy: Math.max(soucasny?.pokusy ?? 0, pokusy),
          uspesne: Math.max(soucasny?.uspesne ?? 0, uspesne),
          aktualizovano: typeof zaznam.aktualizovano === 'string'
            ? zaznam.aktualizovano : (soucasny?.aktualizovano ?? ''),
        };
      }
      novy = { ...novy, dovednosti: { ...novy.dovednosti, [profil.id]: lokalni } };
    }
    const vzdaleneOdznaky = odznaky[sdileneId];
    if (Array.isArray(vzdaleneOdznaky)) {
      const lokalni = novy.sbirka[profil.id] ?? [];
      const videna = new Set(lokalni.map((o) => o.id));
      const pridane = vzdaleneOdznaky
        .filter((x): x is string => typeof x === 'string' && !videna.has(x))
        .map((id) => ({ id, druh: 'nalepka' as const, ziskano: '' }));
      if (pridane.length) {
        novy = { ...novy, sbirka: { ...novy.sbirka, [profil.id]: [...lokalni, ...pridane] } };
      }
    }
  }
  return novy;
}

async function synchronizujDokument(
  klient: KlientSynthesisId, docKey: string,
  payload: Record<string, unknown>, deviceId: string,
): Promise<Record<string, unknown> | null> {
  const soucasny = await klient.nactiDokument(SCOPE, docKey);
  try {
    const odpoved = await klient.ulozDokument(
      SCOPE, docKey, payload, soucasny?.version ?? 0, deviceId);
    return jeObjekt(odpoved.payload) ? odpoved.payload : null;
  } catch (e) {
    if (e instanceof ChybaSynthesisId && e.status === 409) {
      // Jine zarizeni mezitim zapsalo: nacti cerstvou verzi a zkus znovu.
      const cerstvy = await klient.nactiDokument(SCOPE, docKey);
      const odpoved = await klient.ulozDokument(
        SCOPE, docKey, payload, cerstvy?.version ?? 0, deviceId);
      return jeObjekt(odpoved.payload) ? odpoved.payload : null;
    }
    throw e;
  }
}

export async function synchronizujPokrok(
  klient: KlientSynthesisId, stav: StavAplikace, deviceId: string,
): Promise<StavAplikace> {
  const progress = await synchronizujDokument(
    klient, 'progress', payloadPokroku(stav), deviceId);
  const badges = await synchronizujDokument(
    klient, 'badges', payloadOdznaku(stav), deviceId);
  await synchronizujDokument(
    klient, 'app_settings', payloadNastaveniAplikace(stav, deviceId), deviceId);
  return slucVzdalenyPokrok(stav, progress, badges);
}
