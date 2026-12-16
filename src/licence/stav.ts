import { KONFIGURACE_LICENCE, type StavLicence } from './typy.ts';

export type HodnoceniLicence = 'aktivni' | 'offline-grace' | 'expirovana' | 'neaktivni';

export function vyhodnotLicenci(
  licence: StavLicence,
  ted: Date = new Date(),
  offlineDnu: number = KONFIGURACE_LICENCE.offlinePlatnostDnu,
): HodnoceniLicence {
  if (!licence.klicId) return 'neaktivni';
  if (licence.platnostDo && new Date(licence.platnostDo) < ted) return 'expirovana';
  if (!licence.posledniOvereni) return 'offline-grace';
  const dnuOdOvereni = (ted.getTime() - new Date(licence.posledniOvereni).getTime()) / 86_400_000;
  return dnuOdOvereni <= offlineDnu ? 'aktivni' : 'offline-grace';
}

// Prepinac vynuceny v aplikaci: explicitni false znamena zakazano,
// chybejici hodnota znamena povoleno (licence nikdy neblokuje uceni uprostred mise).
export function jeSvetPovoleny(licence: StavLicence, svetId: string): boolean {
  return licence.prepinace.svety[svetId] !== false;
}

export function jeFunkcePovolena(licence: StavLicence, funkceId: string): boolean {
  return licence.prepinace.funkce[funkceId] !== false;
}
