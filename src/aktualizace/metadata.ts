// Automaticke aktualizace APK podle spolecneho navrhu obrazovky aktualizace
// (17. 12. 2026). Metadata i APK jen z vlastniho serveru pres HTTPS,
// aktualizace jen pri vyssim versionCode, SHA-256 musi sedet pred
// spustenim systemoveho instalatoru. Dite aktualizaci nikdy nespousti.

export const AKTUALNI_VERZE = '0.9.7';
export const AKTUALNI_VERSION_CODE = 19;
export const METADATA_URL =
  'https://soubory.tatovacesta.cz/matematika-se-samem/metadata.json';
const POVOLENY_PREFIX = 'https://soubory.tatovacesta.cz/matematika-se-samem/';

export interface MetadataAktualizace {
  productId: 'matematika-se-samem';
  versionName: string;
  versionCode: number;
  apkUrl: string;
  sha256: string;
  sizeBytes: number;
  waveId: string | null;
  releaseNotes: { cs: string[]; sk: string[] };
  minSupportedVersionCode: number | null;
}

export type VysledekKontroly =
  | { druh: 'aktualni'; metadata: MetadataAktualizace }
  | { druh: 'nova-verze'; metadata: MetadataAktualizace }
  | { druh: 'chyba'; duvod: string };

function texty(hodnota: unknown): string[] {
  if (!Array.isArray(hodnota)) return [];
  return hodnota.filter((x): x is string => typeof x === 'string' && x.trim() !== '')
    .map((x) => x.trim()).slice(0, 5);
}

// Prisna validace kontraktu; cokoli mimo tvar = zadna nabidka aktualizace.
export function overMetadata(data: unknown): MetadataAktualizace | null {
  if (typeof data !== 'object' || data === null) return null;
  const d = data as Record<string, unknown>;
  if (d.productId !== 'matematika-se-samem') return null;
  if (typeof d.versionName !== 'string' || !/^\d+\.\d+\.\d+$/.test(d.versionName)) return null;
  if (typeof d.versionCode !== 'number' || !Number.isInteger(d.versionCode) || d.versionCode <= 0) return null;
  if (typeof d.apkUrl !== 'string' || !d.apkUrl.startsWith(POVOLENY_PREFIX)
    || !d.apkUrl.endsWith('.apk')
    || !d.apkUrl.includes(`matematika-se-samem-${d.versionName}.apk`)) return null;
  if (typeof d.sha256 !== 'string' || !/^[0-9a-fA-F]{64}$/.test(d.sha256)) return null;
  if (typeof d.sizeBytes !== 'number' || !Number.isInteger(d.sizeBytes) || d.sizeBytes <= 0) return null;
  const notes = (typeof d.releaseNotes === 'object' && d.releaseNotes !== null)
    ? d.releaseNotes as Record<string, unknown> : {};
  const cs = texty(notes.cs);
  const sk = texty(notes.sk);
  return {
    productId: 'matematika-se-samem',
    versionName: d.versionName,
    versionCode: d.versionCode,
    apkUrl: d.apkUrl,
    sha256: d.sha256.toLowerCase(),
    sizeBytes: d.sizeBytes,
    // Spolecny kontrakt: waveId jen SYN-VLNA-RRRR-MM-NN, jinak null;
    // chybejici jazyk poznamek se nahradi druhym, ne prazdnem.
    waveId: typeof d.waveId === 'string'
      && /^SYN-VLNA-\d{4}-\d{2}-\d{2}$/.test(d.waveId.trim())
      ? d.waveId.trim() : null,
    releaseNotes: { cs: cs.length ? cs : sk, sk: sk.length ? sk : cs },
    minSupportedVersionCode:
      typeof d.minSupportedVersionCode === 'number' && Number.isInteger(d.minSupportedVersionCode)
        ? d.minSupportedVersionCode : null,
  };
}

export async function zkontrolujAktualizaci(
  fetchFn: typeof fetch = fetch,
  url: string = METADATA_URL,
  soucasnyCode: number = AKTUALNI_VERSION_CODE,
): Promise<VysledekKontroly> {
  try {
    const res = await fetchFn(url, { cache: 'no-store' });
    if (!res.ok) return { druh: 'chyba', duvod: `http-${res.status}` };
    const metadata = overMetadata(await res.json());
    if (!metadata) return { druh: 'chyba', duvod: 'neplatna-metadata' };
    return metadata.versionCode > soucasnyCode
      ? { druh: 'nova-verze', metadata }
      : { druh: 'aktualni', metadata };
  } catch {
    return { druh: 'chyba', duvod: 'sit' };
  }
}

export function shaSedi(ocekavany: string, skutecny: string): boolean {
  return /^[0-9a-f]{64}$/.test(ocekavany.toLowerCase())
    && ocekavany.toLowerCase() === skutecny.toLowerCase();
}
