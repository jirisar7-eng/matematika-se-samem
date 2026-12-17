// Jednoducha cache pro verejna data (pocasi, kurz). Uklada jen verejne
// hodnoty a cas stazeni, zadna data deti. Platformni adapter doda
// AsyncStorage / localStorage (cacheAdapter.ts), testy pametovou verzi.
export interface CacheUloziste {
  nacti(klic: string): Promise<string | null>;
  uloz(klic: string, data: string): Promise<void>;
}

export class PametovaCache implements CacheUloziste {
  private data = new Map<string, string>();
  async nacti(klic: string): Promise<string | null> {
    return this.data.get(klic) ?? null;
  }
  async uloz(klic: string, data: string): Promise<void> {
    this.data.set(klic, data);
  }
}

export interface ZaznamCache<T> {
  hodnota: T;
  stazeno: string; // ISO cas stazeni
}

export async function nactiZCache<T>(
  cache: CacheUloziste, klic: string,
): Promise<ZaznamCache<T> | null> {
  try {
    const text = await cache.nacti(klic);
    if (!text) return null;
    const zaznam = JSON.parse(text) as ZaznamCache<T>;
    return typeof zaznam.stazeno === 'string' && zaznam.hodnota != null
      ? zaznam : null;
  } catch {
    return null;
  }
}

export async function ulozDoCache<T>(
  cache: CacheUloziste, klic: string, hodnota: T, ted: Date,
): Promise<ZaznamCache<T>> {
  const zaznam: ZaznamCache<T> = { hodnota, stazeno: ted.toISOString() };
  try {
    await cache.uloz(klic, JSON.stringify(zaznam));
  } catch {
    // Cache nesmi shodit aplikaci.
  }
  return zaznam;
}

// Typ fetch funkce pro testovatelnost bez site.
export type Stahovac = (url: string) => Promise<{
  ok: boolean;
  text(): Promise<string>;
  json(): Promise<unknown>;
}>;

// Stahovani verejnych dat ma casovy limit (blok 2): bez nej by
// zavesene spojeni nechalo rodicovskou kartu nacitat donekonecna
// misto offline fallbacku na cache / vzorova data.
export const LIMIT_STAHOVANI_MS = 8000;

export const vychoziStahovac: Stahovac = async (url) => {
  const ovladac = new AbortController();
  const casovac = setTimeout(() => ovladac.abort(), LIMIT_STAHOVANI_MS);
  try {
    return await fetch(url, { signal: ovladac.signal });
  } finally {
    clearTimeout(casovac);
  }
};
