// Obnova zapomenuteho rodicovskeho PINu (Jiri 18. 12. 2026 07:12,
// kontrakt Uctu rodice 18. 12. 2026): jen cerstvym prihlasenim
// pres Ucet rodice (Synthesis ID) e-mailem a heslem. Ulozena
// session v zarizeni nestaci; bez uctu, offline nebo pri chybe
// serveru obnova nejde (fail-closed) a zadne obejiti v aplikaci
// neni. PIN se nikdy nesynchronizuje ani neuklada na server.
import { ChybaSynthesisId, type StavUctu } from '../synthesis-id/typy.ts';

export interface KlientProObnovuPinu {
  prihlasCerstve(email: string, heslo: string, deviceId?: string): Promise<void>;
  stavUctu(): Promise<StavUctu>;
}

export type VysledekObnovyPinu =
  | { ok: true }
  | { ok: false; duvod: 'spatne' | 'zamceno' | 'offline' | 'vypnuto' | 'chyba'; retryAfterSeconds?: number };

// Cerstve heslo se overi novym prihlasenim na serveru a ucet se
// jeste potvrdi pres /me (e-mail musi sedet s prihlasenim).
// Zamek uctu po neuspesnych pokusech vraci dobu cekani.
export async function overCerstveHesloProObnovuPinu(
  klient: KlientProObnovuPinu,
  email: string,
  heslo: string,
  deviceId?: string,
): Promise<VysledekObnovyPinu> {
  const cistyEmail = email.trim().toLowerCase();
  if (!cistyEmail || !heslo) return { ok: false, duvod: 'spatne' };
  try {
    await klient.prihlasCerstve(cistyEmail, heslo, deviceId);
    const stav = await klient.stavUctu();
    if (!stav.ucet.id || stav.ucet.email.toLowerCase() !== cistyEmail) {
      return { ok: false, duvod: 'chyba' };
    }
    return { ok: true };
  } catch (e) {
    if (e instanceof ChybaSynthesisId) {
      if (e.code === 'offline') return { ok: false, duvod: 'offline' };
      if (e.code === 'feature_disabled') return { ok: false, duvod: 'vypnuto' };
      if (e.status === 423 || e.code === 'account_locked') {
        return { ok: false, duvod: 'zamceno', retryAfterSeconds: e.retryAfterSeconds };
      }
      if (e.status === 401) return { ok: false, duvod: 'spatne' };
    }
    return { ok: false, duvod: 'chyba' };
  }
}
