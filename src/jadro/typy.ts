export type Jazyk = 'cs' | 'sk';
export type Rocnik = 1 | 2 | 3 | 4 | 5;
export type RezimVzhledu = 'svetly' | 'tmavy' | 'oled';
export type Mena = 'CZK' | 'EUR';
export type VelikostTextu = 'bezna' | 'velka' | 'nejvetsi';

export interface Profil {
  id: string;
  jmeno: string;
  rocnik: Rocnik;
  // Vsechny svety jsou diteti pristupne bez PINu (Jiri 17. 12. 2026);
  // rodic muze dobrovolne zapnout omezeni jen na vlastni rocnik.
  // Vychozi (undefined/false) = bez omezeni. Stare pole vsechnySvety
  // se ignoruje, aby se drivejsi vychozi omezeni nezachovalo.
  jenVlastniRocnik?: boolean;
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
  // Automaticke aktualizace: kontrola pri spusteni a pravidelne,
  // nabidka bez PINu; rodic muze vypnout v rodicovske sekci.
  automatickeAktualizace: boolean;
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
  // Duvod odmitnuti serverem (faze 5), jen na zarizeni k vyreseni.
  odmitnuti?: string;
}

// Rozehrana mise ulozene na zarizeni: seed urcuje ulohy, index je
// aktualni uloha a odpovedi drzi vybrane moznosti podle indexu ulohy.
export interface RozpracovanaMise {
  miseId: string;
  svetId: string;
  seed: string;
  faze: 'ukazka' | 'uloha';
  index: number;
  odpovedi: Record<string, string>;
  aktualizovano: string;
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
  // Synthesis ID: mapovani lokalni profil -> sdilene jadro a id zarizeni.
  // Token sem nikdy nepatri (SecureStore), mapovani se nezalohuje.
  synthesisMapovani: Record<string, string>;
  synthesisZarizeniId: string;
  // Rozehrana mise per profil (jen zarizeni, bez synchronizace).
  rozpracovaneMise: Record<string, RozpracovanaMise>;
}
