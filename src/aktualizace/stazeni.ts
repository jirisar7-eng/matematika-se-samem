import { Linking, Platform } from 'react-native';
import * as Crypto from 'expo-crypto';
import { File } from 'expo-file-system';
import * as LegacyFS from 'expo-file-system/legacy';
import { shaSedi, type MetadataAktualizace } from './metadata.ts';

// Stazeni APK, overeni SHA-256 a teprve po potvrzeni rodicem spusteni
// systemoveho instalatoru Androidu. Pri neshode SHA se soubor smaze a
// instalace se nenabidne. Mimo Android (web) se nic nestahuje.

export interface PrubehStazeni { stazeno: number; celkem: number }
export type VysledekStazeni =
  | { druh: 'pripraveno'; uri: string }
  | { druh: 'sha-nesedi' }
  | { druh: 'zruseno' }
  | { druh: 'chyba'; duvod: string };

let bezici: { cancelAsync: () => Promise<unknown> } | null = null;

export async function zrusStazeni(): Promise<void> {
  try { await bezici?.cancelAsync(); } catch { /* uz dobehlo */ }
  bezici = null;
}

function hex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function stahniAOver(
  metadata: MetadataAktualizace,
  onPrubeh: (p: PrubehStazeni) => void,
  onOverovani: () => void = () => {},
): Promise<VysledekStazeni> {
  if (Platform.OS !== 'android' || !LegacyFS.cacheDirectory) {
    return { druh: 'chyba', duvod: 'jen-android' };
  }
  const cil = `${LegacyFS.cacheDirectory}matematika-se-samem-${metadata.versionName}.apk`;
  try {
    await LegacyFS.deleteAsync(cil, { idempotent: true });
    const ukol = LegacyFS.createDownloadResumable(
      metadata.apkUrl, cil, {},
      (p) => onPrubeh({
        stazeno: p.totalBytesWritten,
        celkem: p.totalBytesExpectedToWrite > 0 ? p.totalBytesExpectedToWrite : metadata.sizeBytes,
      }),
    );
    bezici = ukol;
    const vysledek = await ukol.downloadAsync();
    bezici = null;
    if (!vysledek) return { druh: 'zruseno' };
    if (vysledek.status !== 200) {
      await LegacyFS.deleteAsync(cil, { idempotent: true });
      return { druh: 'chyba', duvod: `http-${vysledek.status}` };
    }
    onOverovani();
    const info = await LegacyFS.getInfoAsync(cil);
    if (!info.exists || (info.size !== undefined && info.size !== metadata.sizeBytes)) {
      await LegacyFS.deleteAsync(cil, { idempotent: true });
      return { druh: 'sha-nesedi' };
    }
    const obsah = await new File(cil).arrayBuffer();
    const digest = await Crypto.digest(Crypto.CryptoDigestAlgorithm.SHA256, obsah);
    if (!shaSedi(metadata.sha256, hex(digest))) {
      await LegacyFS.deleteAsync(cil, { idempotent: true });
      return { druh: 'sha-nesedi' };
    }
    return { druh: 'pripraveno', uri: cil };
  } catch {
    bezici = null;
    return { druh: 'chyba', duvod: 'stazeni' };
  }
}

// Systemovy instalator + Play Protect jsou posledni krok Androidu;
// vola se jen z tlacitka rodice po overeni SHA.
export async function spustInstalator(uri: string): Promise<boolean> {
  if (Platform.OS !== 'android') return false;
  try {
    const contentUri = await LegacyFS.getContentUriAsync(uri);
    await Linking.sendIntent('android.intent.action.VIEW', [
      { key: 'data', value: contentUri },
      { key: 'type', value: 'application/vnd.android.package-archive' },
      { key: 'flags', value: 1 }, // FLAG_GRANT_READ_URI_PERMISSION
    ]);
    return true;
  } catch {
    return false;
  }
}
