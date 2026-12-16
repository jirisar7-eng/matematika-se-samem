import { sha256Hex } from './sha256.ts';
import type { PinZaznam } from './typy.ts';

// PIN se nikdy neuklada v plaintextu, nikdy nejde do zalohy ani synchronizace.
// Sul musi byt kryptograficky nahodna; zdroj bajtu dodava platforma
// (nahoda.ts pres expo-crypto). Hermes/React Native nema Web Crypto
// globalThis.crypto, proto se tu nepouziva (pad APK 0.3.0 po zadani PINu).
export function jePlatnyFormatPinu(pin: string): boolean {
  return /^\d{4,6}$/.test(pin);
}

export function vytvorSul(ziskejNahodneBajty: (pocet: number) => Uint8Array): string {
  const pole = ziskejNahodneBajty(16);
  if (pole.length !== 16) throw new Error('Nahodna sul musi mit 16 bajtu.');
  return [...pole].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function vytvorPinZaznam(pin: string, sul: string): PinZaznam {
  if (!jePlatnyFormatPinu(pin)) throw new Error('PIN musi mit 4 az 6 cislic.');
  if (!sul) throw new Error('PIN zaznam vyzaduje nahodnou sul.');
  return { sul, hash: sha256Hex(`${sul}:${pin}`) };
}

export function overPin(pin: string, zaznam: PinZaznam | null): boolean {
  if (!zaznam || !jePlatnyFormatPinu(pin)) return false;
  return sha256Hex(`${zaznam.sul}:${pin}`) === zaznam.hash;
}
