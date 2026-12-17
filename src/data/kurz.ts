import {
  nactiZCache, ulozDoCache, vychoziStahovac,
  type CacheUloziste, type Stahovac,
} from './cache.ts';

// Kurz EUR/CZK z verejnych zdroju bez klice. Primarni je Frankfurter
// (data ECB, CORS * pro web i APK); zaloha je denni kurz CNB (oficialni,
// ale CORS omezeny jen na apl.cnb.cz, takze na webu nemusi projit).
// Offline: posledni znamy kurz z cache s datem platnosti.
export const KURZ_URL_FRANKFURTER =
  'https://api.frankfurter.dev/v1/latest?base=EUR&symbols=CZK';
export const KURZ_URL_CNB =
  'https://www.cnb.cz/cs/financni-trhy/devizovy-trh/kurzy-devizoveho-trhu/'
  + 'kurzy-devizoveho-trhu/denni_kurz.txt';

// Vzorovy kurz pro deterministicke mise (offline fallback, jako
// VZOROVE_POCASI): zaokrouhleny na cele koruny pro deti a v zadani
// vzdy oznaceny jako Samuv herni kurz, ne zivy kurz. Ziva data
// z nactiKurz umi stejny tvar uloh pres ulohyZKurzu v kuchyni.
export const VZOROVY_KURZ_CZK_ZA_EUR = 25;

export interface KurzEurCzk {
  kurz: number; // kolik CZK za 1 EUR
  datum: string; // datum platnosti kurzu (ISO)
  zdrojNazev: 'ECB (Frankfurter)' | 'ČNB';
}

export function parsujKurzFrankfurter(surove: unknown): KurzEurCzk | null {
  if (typeof surove !== 'object' || surove === null) return null;
  const s = surove as { date?: unknown; rates?: { CZK?: unknown } };
  const kurz = s.rates?.CZK;
  if (typeof kurz !== 'number' || !Number.isFinite(kurz) || kurz <= 0) return null;
  if (typeof s.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s.date)) return null;
  return { kurz, datum: s.date, zdrojNazev: 'ECB (Frankfurter)' };
}

export function parsujKurzCnb(text: string): KurzEurCzk | null {
  const radky = text.split(/\r?\n/);
  const hlavicka = radky[0]?.match(/^(\d{2})\.(\d{2})\.(\d{4})/);
  if (!hlavicka) return null;
  const datum = `${hlavicka[3]}-${hlavicka[2]}-${hlavicka[1]}`;
  for (const radek of radky) {
    const casti = radek.split('|');
    if (casti.length === 5 && casti[3] === 'EUR') {
      const mnozstvi = Number(casti[2]);
      const kurz = Number(casti[4].replace(',', '.'));
      if (mnozstvi > 0 && Number.isFinite(kurz) && kurz > 0) {
        return { kurz: kurz / mnozstvi, datum, zdrojNazev: 'ČNB' };
      }
    }
  }
  return null;
}

export interface VysledekKurzu {
  kurz: KurzEurCzk | null;
  zdroj: 'sit' | 'cache' | 'zadny';
  stazeno: string | null;
}

const KLIC_CACHE = 'kurz-eur-czk-v1';

export async function nactiKurz(
  cache: CacheUloziste,
  stahovac: Stahovac = vychoziStahovac,
  ted: Date = new Date(),
): Promise<VysledekKurzu> {
  try {
    const odpoved = await stahovac(KURZ_URL_FRANKFURTER);
    if (odpoved.ok) {
      const kurz = parsujKurzFrankfurter(await odpoved.json());
      if (kurz) {
        const zaznam = await ulozDoCache(cache, KLIC_CACHE, kurz, ted);
        return { kurz, zdroj: 'sit', stazeno: zaznam.stazeno };
      }
    }
  } catch {
    // Zkusime zalohu CNB.
  }
  try {
    const odpoved = await stahovac(KURZ_URL_CNB);
    if (odpoved.ok) {
      const kurz = parsujKurzCnb(await odpoved.text());
      if (kurz) {
        const zaznam = await ulozDoCache(cache, KLIC_CACHE, kurz, ted);
        return { kurz, zdroj: 'sit', stazeno: zaznam.stazeno };
      }
    }
  } catch {
    // Offline: padame na cache.
  }
  const zCache = await nactiZCache<KurzEurCzk>(cache, KLIC_CACHE);
  if (zCache?.hodnota && zCache.hodnota.kurz > 0) {
    return { kurz: zCache.hodnota, zdroj: 'cache', stazeno: zCache.stazeno };
  }
  return { kurz: null, zdroj: 'zadny', stazeno: null };
}
