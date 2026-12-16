import { getRandomBytes } from 'expo-crypto';
import { vytvorSul } from './pin.ts';

// Platformni zdroj kryptograficky nahodnych bajtu pres expo-crypto
// (Android i web). Zadny Math.random fallback: kdyby nativni modul
// chybel, vytvoreni PINu selze nahlas misto slabe soli.
export function vytvorNahodnouSul(): string {
  return vytvorSul((pocet) => getRandomBytes(pocet));
}
