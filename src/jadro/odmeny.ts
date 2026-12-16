import type { Odmena, StavAplikace } from './typy.ts';

// Odmeny jsou sberatelské (nalepky, casti mapy, stavba mesta), ne herni mena.
export function pridejOdmenu(stav: StavAplikace, profilId: string, odmena: Odmena): StavAplikace {
  const dosavadni = stav.sbirka[profilId] ?? [];
  if (dosavadni.some((o) => o.id === odmena.id)) return stav;
  return { ...stav, sbirka: { ...stav.sbirka, [profilId]: [...dosavadni, odmena] } };
}
