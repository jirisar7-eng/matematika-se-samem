import {
  nactiZCache, ulozDoCache, vychoziStahovac,
  type CacheUloziste, type Stahovac,
} from './cache.ts';

// Pocasi z Open-Meteo (zdarma, bez klice, CORS *). Obecne souradnice
// Prahy, nikdy nezjistujeme polohu ditete. Data poslouzi budoucim misim
// o datech/grafech a zapornych cislech (teploty). Offline: posledni
// stazena data z cache, jinak vzorova data jasne oznacena jako vzorova.
export const POCASI_SOURADNICE = { sirka: 50.0755, delka: 14.4378, misto: 'Praha' };
export const POCASI_URL =
  'https://api.open-meteo.com/v1/forecast'
  + `?latitude=${POCASI_SOURADNICE.sirka}&longitude=${POCASI_SOURADNICE.delka}`
  + '&current=temperature_2m'
  + '&daily=temperature_2m_max,temperature_2m_min'
  + '&timezone=Europe%2FPrague&forecast_days=7';

export interface DenTeploty {
  datum: string;
  max: number;
  min: number;
}

export interface Pocasi {
  misto: string;
  aktualniTeplota: number;
  dny: DenTeploty[];
  vzorove: boolean;
}

export const VZOROVE_POCASI: Pocasi = {
  misto: POCASI_SOURADNICE.misto,
  aktualniTeplota: 2,
  dny: [
    { datum: '2026-01-05', max: 3, min: -2 },
    { datum: '2026-01-06', max: 1, min: -4 },
    { datum: '2026-01-07', max: 4, min: 0 },
    { datum: '2026-01-08', max: 6, min: 2 },
    { datum: '2026-01-09', max: 5, min: 1 },
    { datum: '2026-01-10', max: 2, min: -3 },
    { datum: '2026-01-11', max: 0, min: -5 },
  ],
  vzorove: true,
};

function jeCislo(h: unknown): h is number {
  return typeof h === 'number' && Number.isFinite(h);
}

export function parsujPocasi(surove: unknown): Pocasi | null {
  if (typeof surove !== 'object' || surove === null) return null;
  const s = surove as {
    current?: { temperature_2m?: unknown };
    daily?: {
      time?: unknown;
      temperature_2m_max?: unknown;
      temperature_2m_min?: unknown;
    };
  };
  const aktualni = s.current?.temperature_2m;
  const casy = s.daily?.time;
  const maxima = s.daily?.temperature_2m_max;
  const minima = s.daily?.temperature_2m_min;
  if (!jeCislo(aktualni) || !Array.isArray(casy)
    || !Array.isArray(maxima) || !Array.isArray(minima)) return null;
  const dny: DenTeploty[] = [];
  for (let i = 0; i < casy.length; i++) {
    if (typeof casy[i] !== 'string' || !jeCislo(maxima[i]) || !jeCislo(minima[i])) {
      return null;
    }
    dny.push({ datum: casy[i] as string, max: maxima[i], min: minima[i] });
  }
  if (dny.length === 0) return null;
  return {
    misto: POCASI_SOURADNICE.misto,
    aktualniTeplota: aktualni,
    dny,
    vzorove: false,
  };
}

export interface VysledekPocasi {
  pocasi: Pocasi;
  zdroj: 'sit' | 'cache' | 'vzor';
  stazeno: string | null;
}

const KLIC_CACHE = 'pocasi-praha-v1';

export async function nactiPocasi(
  cache: CacheUloziste,
  stahovac: Stahovac = vychoziStahovac,
  ted: Date = new Date(),
): Promise<VysledekPocasi> {
  try {
    const odpoved = await stahovac(POCASI_URL);
    if (odpoved.ok) {
      const pocasi = parsujPocasi(await odpoved.json());
      if (pocasi) {
        const zaznam = await ulozDoCache(cache, KLIC_CACHE, pocasi, ted);
        return { pocasi, zdroj: 'sit', stazeno: zaznam.stazeno };
      }
    }
  } catch {
    // Offline nebo chyba site: padame na cache / vzor.
  }
  const zCache = await nactiZCache<Pocasi>(cache, KLIC_CACHE);
  if (zCache?.hodnota?.dny?.length && !zCache.hodnota.vzorove) {
    return { pocasi: zCache.hodnota, zdroj: 'cache', stazeno: zCache.stazeno };
  }
  return { pocasi: VZOROVE_POCASI, zdroj: 'vzor', stazeno: null };
}
