// Klientske rozhrani licencniho systemu a Synthesis Controlu.
// Zadne skutecne klice, zadne volani produkce: jen typy a vyhodnoceni stavu.
export type TypLicence = 'rodic' | 'skola';

export interface Prepinace {
  svety: Record<string, boolean>;
  funkce: Record<string, boolean>;
}

export interface StavLicence {
  klicId: string | null;
  typ: TypLicence | null;
  platnostDo: string | null;
  posledniOvereni: string | null;
  prepinace: Prepinace;
}

export const VYCHOZI_STAV_LICENCE: StavLicence = {
  klicId: null,
  typ: null,
  platnostDo: null,
  posledniOvereni: null,
  prepinace: { svety: {}, funkce: {} },
};

// Offline platnost je konfigurovatelna; konecne hodnoty rozhodne Jiri.
export const KONFIGURACE_LICENCE = {
  offlinePlatnostDnu: 30,
};
