import type { Profil } from './typy.ts';
import { SVETY, svetPodleId, type Svet } from '../svety/svety.ts';

// Vyber sveta neni za PINem (Jiri 17. 12. 2026): dite vidi vsechny
// svety vsech rocniku a muze zkoumat vyssi i opakovat nizsi. Vlastni
// rocnik je jen doporuceny a razeny prvni. Omezeni jen na vlastni
// rocnik je dobrovolne nastaveni rodice, vychozi vypnute.
export function viditelneSvety(profil: Profil | null): Svet[] {
  if (!profil) return SVETY;
  if (profil.jenVlastniRocnik) {
    return SVETY.filter((s) => s.rocnik === profil.rocnik);
  }
  return [
    ...SVETY.filter((s) => s.rocnik === profil.rocnik),
    ...SVETY.filter((s) => s.rocnik !== profil.rocnik),
  ];
}

// Prijima i puvodni id sveta rocniku (stare odmeny a udalosti odemceni).
export function jeSvetViditelny(profil: Profil | null, svetId: string): boolean {
  const viditelne = viditelneSvety(profil);
  if (viditelne.some((s) => s.id === svetId)) return true;
  return viditelne.some((s) => s.scenaId === svetId);
}

export function jeDoporucenySvet(profil: Profil | null, svetId: string): boolean {
  if (!profil) return false;
  return svetPodleId(svetId)?.rocnik === profil.rocnik;
}

export function svetRocniku(profil: Profil | null): Svet | undefined {
  if (!profil) return undefined;
  return SVETY.find((s) => s.rocnik === profil.rocnik);
}
