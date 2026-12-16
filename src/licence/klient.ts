import { VYCHOZI_STAV_LICENCE, type StavLicence } from './typy.ts';

// Stub klienta Controlu: skutecne napojeni (registrace instalace, stazeni
// prepinacu) vznikne az s backendem; tady se nic nevola po siti.
export interface KlientControlu {
  nactiStavLicence(): Promise<StavLicence>;
}

export const stubKlientControlu: KlientControlu = {
  async nactiStavLicence(): Promise<StavLicence> {
    return VYCHOZI_STAV_LICENCE;
  },
};
