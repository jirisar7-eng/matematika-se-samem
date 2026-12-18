import type { StavAplikace, UdalostOdemceni } from '../jadro/typy.ts';
import { ChybaSynthesisId } from './typy.ts';
import type { KlientSynthesisId } from './klient.ts';

// Kontrakt faze 5: sest poli 1:1, zadny pokrok, adresa ani PIN.
export function udalostNaServer(u: UdalostOdemceni): Record<string, unknown> {
  return {
    eventId: u.id,
    kind: u.druh,
    worldId: u.svetId,
    elementId: u.prvekId,
    unlockKey: u.minihraKlic,
    createdAt: u.vytvoreno || new Date(0).toISOString(),
  };
}

export interface VysledekOdeslani {
  stav: StavAplikace;
  odeslano: number;
  odmitnuto: number;
  // Brana (vypnuty prepinac / chybejici souhlas / offline): fronta beze zmeny.
  zastaveno?: string;
}

// Odesle frontu namapovanych profilu po davkach max 200. Prijate
// oznaci odeslane, odmitnute necha s duvodem. Pri 403 fronta zustava.
export async function odesliFrontu(
  klient: KlientSynthesisId, stav: StavAplikace,
): Promise<VysledekOdeslani> {
  let novy = stav;
  let odeslano = 0;
  let odmitnuto = 0;
  for (const profil of stav.profily) {
    const sdileneId = stav.synthesisMapovani[profil.id];
    if (!sdileneId) continue;
    const cekajici = (novy.odemceni[profil.id] ?? []).filter((u) => !u.odeslano);
    for (let i = 0; i < cekajici.length; i += 200) {
      const davka = cekajici.slice(i, i + 200);
      let vysledek;
      try {
        vysledek = await klient.odesliOdemceni(sdileneId, davka.map(udalostNaServer));
      } catch (e) {
        if (e instanceof ChybaSynthesisId && (e.jeBrana || e.code === 'offline')) {
          return { stav: novy, odeslano, odmitnuto, zastaveno: e.code };
        }
        throw e;
      }
      const prijate = new Set(vysledek.accepted);
      const duvody = new Map(vysledek.rejected.map((r) => [r.eventId, r.reason]));
      odeslano += prijate.size;
      odmitnuto += duvody.size;
      novy = {
        ...novy,
        odemceni: {
          ...novy.odemceni,
          [profil.id]: (novy.odemceni[profil.id] ?? []).map((u) => {
            if (prijate.has(u.id)) {
              const { odmitnuti: _odmitnuti, ...zbytek } = u;
              return { ...zbytek, odeslano: true };
            }
            const duvod = duvody.get(u.id);
            return duvod ? { ...u, odmitnuti: duvod } : u;
          }),
        },
      };
    }
  }
  return { stav: novy, odeslano, odmitnuto };
}
