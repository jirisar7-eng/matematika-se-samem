import { migruj } from './uloziste.ts';
import type { StavAplikace } from './typy.ts';
import { jeObjekt, overProfily } from './validace.ts';

// Zaloha nikdy neobsahuje PIN, jeho hash, sul ani ochranu PINu.
export interface Zaloha {
  format: 'matematika-se-samem-zaloha';
  verze: 1;
  exportovano: string;
  data: Omit<StavAplikace, 'pin' | 'pinOchrana' | 'synthesisMapovani' | 'synthesisZarizeniId'>;
}

export function vytvorZalohu(stav: StavAplikace, ted: Date = new Date()): Zaloha {
  const { pin: _pin, pinOchrana: _ochrana, synthesisMapovani: _mapovani, synthesisZarizeniId: _zarizeni, ...bezPinu } = stav;
  return { format: 'matematika-se-samem-zaloha', verze: 1, exportovano: ted.toISOString(), data: bezPinu };
}

export function exportujZalohu(stav: StavAplikace): string {
  return JSON.stringify(vytvorZalohu(stav), null, 2);
}

export class ChybaZalohy extends Error {}

// Obnova zachova soucasny PIN i jeho ochranu; cizi PIN ze zalohy se
// nikdy neprebira. Poskozena zaloha se odmitne chybou, aplikace nespadne
// a soucasny stav zustane nedotceny (auditni nalez).
export function obnovZeZalohy(text: string, soucasny: StavAplikace): StavAplikace {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new ChybaZalohy('Zaloha neni platny JSON.');
  }
  if (!jeObjekt(parsed)) throw new ChybaZalohy('Neplatny format zalohy.');
  if (parsed.format !== 'matematika-se-samem-zaloha') {
    throw new ChybaZalohy('Neplatny format zalohy.');
  }
  if (parsed.verze !== 1) throw new ChybaZalohy('Nepodporovana verze zalohy.');
  if (typeof parsed.exportovano !== 'string') {
    throw new ChybaZalohy('Zalohy chybi datum exportu.');
  }
  if (!jeObjekt(parsed.data)) throw new ChybaZalohy('Zalohy chybi data.');
  const data = parsed.data;
  if (!Array.isArray(data.profily)) throw new ChybaZalohy('Zaloha ma poskozene profily.');
  if (data.dovednosti !== undefined && !jeObjekt(data.dovednosti)) {
    throw new ChybaZalohy('Zaloha ma poskozene dovednosti.');
  }
  if (data.sbirka !== undefined && !jeObjekt(data.sbirka)) {
    throw new ChybaZalohy('Zaloha ma poskozenou sbirku.');
  }
  // Zaloha bez jedineho platneho profilu se odmitne (blok 2): obnova
  // nesmi nechat aplikaci bez profilu ani znovu otevrit prvni spusteni,
  // kde by kdokoli s telefonem nastavil novy PIN a obesel soucasny.
  if (overProfily(data.profily).length === 0) {
    throw new ChybaZalohy('Zaloha neobsahuje zadny platny profil.');
  }
  // PIN a ochrana ze zalohy se zahodi jeste pred migraci a prvni
  // spusteni se ze zalohy nikdy neprebira.
  const { pin: _ciziPin, pinOchrana: _ciziOchrana, synthesisMapovani: _ciziMapovani, synthesisZarizeniId: _ciziZarizeni, ...bezPinu } = data;
  const obnoveny = migruj({
    ...bezPinu, pin: soucasny.pin, prvniSpusteniHotovo: true,
  });
  return {
    ...obnoveny,
    prvniSpusteniHotovo: soucasny.pin !== null,
    pin: soucasny.pin,
    pinOchrana: soucasny.pinOchrana,
    synthesisMapovani: soucasny.synthesisMapovani,
    synthesisZarizeniId: soucasny.synthesisZarizeniId,
  };
}
