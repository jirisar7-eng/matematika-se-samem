import type { StavAplikace } from '../jadro/typy.ts';
import { KlientSynthesisId } from './klient.ts';
import { odesliFrontu } from './odeslani.ts';
import { synchronizujPokrok } from './pokrok.ts';
import { ChybaSynthesisId, type StavUctu } from './typy.ts';
import type { KlicTextu } from '../lokalizace/cs.ts';

export interface VysledekSynchronizace {
  stav: StavAplikace;
  odeslano: number;
  odmitnuto: number;
  pokrok: boolean;
  zastaveno?: string;
}

// Fail-closed: bez prihlaseni, s vypnutym prepinacem nebo bez souhlasu
// se nic neodesila a fronta zustava v zarizeni. Bez uctu aplikace
// funguje plne lokalne offline jako dosud.
export async function synchronizuj(
  klient: KlientSynthesisId, stav: StavAplikace, deviceId: string,
): Promise<VysledekSynchronizace> {
  const zaklad = { stav, odeslano: 0, odmitnuto: 0, pokrok: false };
  if (!stav.propojeniMiniher) return { ...zaklad, zastaveno: 'propojeni_vypnuto' };
  if (!(await klient.jePrihlaseny())) return { ...zaklad, zastaveno: 'neprihlaseno' };
  let ucet: StavUctu;
  try {
    ucet = await klient.stavUctu();
  } catch (e) {
    if (e instanceof ChybaSynthesisId && (e.jeBrana || e.code === 'offline')) {
      return { ...zaklad, zastaveno: e.code };
    }
    throw e;
  }
  const flags = { ...ucet.flags, ...ucet.projectFlags };
  if (flags.synthesisId !== true) return { ...zaklad, zastaveno: 'feature_disabled' };
  if (!ucet.consents.sharedProfiles.granted) {
    return { ...zaklad, zastaveno: 'consent_required' };
  }
  let novy = stav;
  let odeslano = 0;
  let odmitnuto = 0;
  let pokrok = false;
  if (flags.crossAppUnlock === true && ucet.consents.crossAppUnlock.granted) {
    const vysledek = await odesliFrontu(klient, novy);
    novy = vysledek.stav;
    odeslano = vysledek.odeslano;
    odmitnuto = vysledek.odmitnuto;
    if (vysledek.zastaveno) {
      return { stav: novy, odeslano, odmitnuto, pokrok, zastaveno: vysledek.zastaveno };
    }
  }
  const syncSouhlas = ucet.consents.projects['matematika-se-samem']?.sync === true;
  if (syncSouhlas) {
    try {
      novy = await synchronizujPokrok(klient, novy, deviceId);
      pokrok = true;
    } catch (e) {
      if (e instanceof ChybaSynthesisId && (e.jeBrana || e.code === 'offline')) {
        return { stav: novy, odeslano, odmitnuto, pokrok, zastaveno: e.code };
      }
      throw e;
    }
  }
  return { stav: novy, odeslano, odmitnuto, pokrok };
}

export function zajistiIdZarizeni(stav: StavAplikace, nahoda: () => string): StavAplikace {
  if (stav.synthesisZarizeniId) return stav;
  return { ...stav, synthesisZarizeniId: `matematika-${nahoda()}` };
}

// Lidsky duvod zastavene synchronizace pro rodice (kontrakt Uctu
// rodice): surove kody serveru se v UI nikdy neukazuji.
export function klicDuvoduSynchronizace(duvod: string): KlicTextu {
  switch (duvod) {
    case 'propojeni_vypnuto': return 'syncDuvodPropojeniVypnuto';
    case 'neprihlaseno': return 'syncDuvodNeprihlaseno';
    case 'feature_disabled': return 'syncDuvodVypnutoServer';
    case 'consent_required': return 'syncDuvodSouhlas';
    case 'offline': return 'syncDuvodOffline';
    default: return 'syncDuvodJiny';
  }
}
