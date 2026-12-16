import type { Odmena, StavAplikace } from './typy.ts';
import { idCastiMapy } from './sbirka.ts';
import type { MiseDefinice } from '../mise/typy.ts';

// Odmeny jsou sberatelské (nalepky, casti mapy, stavba mesta), ne herni mena.
export function pridejOdmenu(stav: StavAplikace, profilId: string, odmena: Odmena): StavAplikace {
  const dosavadni = stav.sbirka[profilId] ?? [];
  if (dosavadni.some((o) => o.id === odmena.id)) return stav;
  return { ...stav, sbirka: { ...stav.sbirka, [profilId]: [...dosavadni, odmena] } };
}

// Dokonceni mise: nalepka mise a po posledni misi sveta i cast mapy.
export function odmenyZaMisi(
  stav: StavAplikace,
  profilId: string,
  mise: MiseDefinice,
  miseSveta: MiseDefinice[],
  ted: Date = new Date(),
): StavAplikace {
  let novy = pridejOdmenu(stav, profilId, {
    id: mise.odmenaId, druh: 'nalepka', ziskano: ted.toISOString(),
  });
  const ziskane = new Set((novy.sbirka[profilId] ?? []).map((o) => o.id));
  const svetHotovy = miseSveta.length > 0
    && miseSveta.every((m) => ziskane.has(m.odmenaId));
  if (svetHotovy) {
    novy = pridejOdmenu(novy, profilId, {
      id: idCastiMapy(mise.svetId), druh: 'cast-mapy', ziskano: ted.toISOString(),
    });
  }
  return novy;
}
