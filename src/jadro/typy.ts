export type Jazyk = 'cs' | 'sk';
export type Rocnik = 1 | 2 | 3 | 4 | 5;
export type RezimVzhledu = 'svetly' | 'tmavy' | 'oled';
export type Mena = 'CZK' | 'EUR';
export type VelikostTextu = 'bezna' | 'velka' | 'nejvetsi';

export interface Profil {
  id: string;
  jmeno: string;
  rocnik: Rocnik;
  vytvoreno: string;
}

export interface Nastaveni {
  jazyk: Jazyk;
  mena: Mena;
  zvuk: boolean;
  predcitani: boolean;
  klidnyRezim: boolean;
  vzhled: RezimVzhledu;
  // Pristupnost: volitelna velikost textu a kontrastni rezim.
  velikostTextu: VelikostTextu;
  kontrast: boolean;
}

export type StavDovednosti = 'nova' | 'uci-se' | 'zvlada' | 'jista';

export interface ZaznamDovednosti {
  dovednostId: string;
  stav: StavDovednosti;
  pokusy: number;
  uspesne: number;
  aktualizovano: string;
}

export interface Odmena {
  id: string;
  druh: 'nalepka' | 'cast-mapy' | 'stavba';
  ziskano: string;
}

import type { StavOchranyPinu } from './pinOchrana.ts';

export interface UdalostOdemceni {
  id: string;
  druh: 'prvek' | 'svet';
  svetId: string;
  prvekId: string | null;
  minihraKlic: string;
  vytvoreno: string;
  odeslano: boolean;
}

export interface PinZaznam {
  sul: string;
  hash: string;
}

export interface StavAplikace {
  verze: 1;
  prvniSpusteniHotovo: boolean;
  aktivniProfilId: string | null;
  profily: Profil[];
  nastaveni: Nastaveni;
  dovednosti: Record<string, Record<string, ZaznamDovednosti>>;
  sbirka: Record<string, Odmena[]>;
  pin: PinZaznam | null;
  pinOchrana: StavOchranyPinu;
  // Propojeni pres ucet: rodicovsky prepinac a offline fronta odemceni.
  propojeniMiniher: boolean;
  odemceni: Record<string, UdalostOdemceni[]>;
}
