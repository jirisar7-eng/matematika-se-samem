import { sha256Hex } from './sha256.ts';
import type { PinZaznam } from './typy.ts';

// PIN se nikdy neuklada v plaintextu, nikdy nejde do zalohy ani synchronizace.
export function jePlatnyFormatPinu(pin: string): boolean {
  return /^\d{4,6}$/.test(pin);
}

export function vytvorSul(): string {
  const pole = new Uint8Array(16);
  globalThis.crypto.getRandomValues(pole);
  return [...pole].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function vytvorPinZaznam(pin: string, sul: string = vytvorSul()): PinZaznam {
  if (!jePlatnyFormatPinu(pin)) throw new Error('PIN musi mit 4 az 6 cislic.');
  return { sul, hash: sha256Hex(`${sul}:${pin}`) };
}

export function overPin(pin: string, zaznam: PinZaznam | null): boolean {
  if (!zaznam || !jePlatnyFormatPinu(pin)) return false;
  return sha256Hex(`${zaznam.sul}:${pin}`) === zaznam.hash;
}
