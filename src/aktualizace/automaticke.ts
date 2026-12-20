// Automaticke aktualizace (Jiri 20. 12. 2026 22:26, jako u Sama):
// kontrola pri spusteni a pak pravidelne, nabidka bez PINu, instalaci
// vzdy potvrzuje rodic v systemovem instalatoru. Web se po zjisteni
// nove verze sam obnovi (jednou na verzi, bez smycky).
import { zkontrolujAktualizaci, type MetadataAktualizace } from './metadata.ts';

export const INTERVAL_KONTROLY_MS = 6 * 60 * 60 * 1000;

export function jeCasKontroly(posledniKontrola: number | null, ted: number): boolean {
  return posledniKontrola === null || ted - posledniKontrola >= INTERVAL_KONTROLY_MS;
}

// Odlozena nabidka se znovu ukaze az pri dalsi pravidelne kontrole,
// ne pri kazdem prekresleni; novejsi verze se nabidne hned.
export function maSeNabidnout(
  metadata: MetadataAktualizace,
  odlozenaVerze: number | null,
): boolean {
  return odlozenaVerze === null || metadata.versionCode > odlozenaVerze;
}

export interface ZavislostiAutomaticke {
  fetchFn?: typeof fetch;
  jeWeb: boolean;
  obnovWeb: () => void;
  uzObnovenoProVerzi: (versionCode: number) => boolean;
  oznacObnoveno: (versionCode: number) => void;
}

export type VysledekAutomaticke =
  | { druh: 'vypnuto' }
  | { druh: 'aktualni' }
  | { druh: 'chyba' }
  | { druh: 'nabidka'; metadata: MetadataAktualizace }
  | { druh: 'web-obnoveni'; metadata: MetadataAktualizace };

// Jedna automaticka kontrola. Vypnute nastaveni = zadna sit.
// Na webu nova verze znamena obnoveni stranky (novejsi bundle),
// ale jen jednou pro danou verzi, aby nevznikla smycka obnovovani.
export async function automatickaKontrola(
  zapnuto: boolean,
  zavislosti: ZavislostiAutomaticke,
): Promise<VysledekAutomaticke> {
  if (!zapnuto) return { druh: 'vypnuto' };
  const v = await zkontrolujAktualizaci(zavislosti.fetchFn);
  if (v.druh === 'chyba') return { druh: 'chyba' };
  if (v.druh === 'aktualni') return { druh: 'aktualni' };
  if (zavislosti.jeWeb) {
    if (zavislosti.uzObnovenoProVerzi(v.metadata.versionCode)) {
      return { druh: 'aktualni' };
    }
    zavislosti.oznacObnoveno(v.metadata.versionCode);
    zavislosti.obnovWeb();
    return { druh: 'web-obnoveni', metadata: v.metadata };
  }
  return { druh: 'nabidka', metadata: v.metadata };
}
