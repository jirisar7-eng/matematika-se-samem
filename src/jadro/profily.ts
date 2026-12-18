import type { Profil, Rocnik, StavAplikace } from './typy.ts';

export function vytvorProfil(jmeno: string, rocnik: Rocnik, ted: Date = new Date()): Profil {
  const ciste = jmeno.trim();
  if (!ciste) throw new Error('Profil musi mit jmeno.');
  return {
    id: `profil-${ted.getTime().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    jmeno: ciste, rocnik, vytvoreno: ted.toISOString(),
  };
}

export function pridejProfil(stav: StavAplikace, profil: Profil): StavAplikace {
  return {
    ...stav,
    profily: [...stav.profily, profil],
    aktivniProfilId: stav.aktivniProfilId ?? profil.id,
  };
}

export function odeberProfil(stav: StavAplikace, profilId: string): StavAplikace {
  const profily = stav.profily.filter((p) => p.id !== profilId);
  const dovednosti = { ...stav.dovednosti }; delete dovednosti[profilId];
  const sbirka = { ...stav.sbirka }; delete sbirka[profilId];
  const odemceni = { ...stav.odemceni }; delete odemceni[profilId];
  const synthesisMapovani = { ...stav.synthesisMapovani }; delete synthesisMapovani[profilId];
  return {
    ...stav, profily, dovednosti, sbirka, odemceni, synthesisMapovani,
    aktivniProfilId: stav.aktivniProfilId === profilId ? (profily[0]?.id ?? null) : stav.aktivniProfilId,
  };
}

export function aktivniProfil(stav: StavAplikace): Profil | null {
  return stav.profily.find((p) => p.id === stav.aktivniProfilId) ?? stav.profily[0] ?? null;
}
