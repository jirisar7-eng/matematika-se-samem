// Klient Synthesis ID (faze 6 pilotu, jen lokalne). Kontrakty podle
// backendu fazi 2, 4, 5: /api/v1/id/*, clientApp Matematiky.
// Adresa ani Sam cast profilu se v Matematice nikdy neobjevi; PIN,
// hesla a tokeny se nikdy nesynchronizuji.
export const CLIENT_APP = 'matematika-se-samem';
export const VYCHOZI_API = 'https://zachranar.tatovacesta.cz';

export interface Ucet {
  id: string;
  email: string;
  role: string;
  emailVerified: boolean;
}

export interface StavSouhlasu {
  sharedProfiles: { granted: boolean; explicit: boolean; grandfathered: boolean };
  crossAppUnlock: { granted: boolean; explicit: boolean };
  projects: Record<string, Record<string, boolean>>;
}

export interface StavUctu {
  ucet: Ucet;
  familyId: string | null;
  clientApp: string;
  flags: Record<string, boolean>;
  projectFlags: Record<string, boolean>;
  consents: StavSouhlasu;
}

// Sdilene jadro profilu (shared/profiles_core): jen tato pole.
export interface SdilenyProfil {
  id: string;
  name: string;
  avatar?: string;
  ageCategory?: string;
  audience?: string;
  learningMode?: string;
  birthYear?: number | null;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
}

export type DruhSouhlasu = 'shared_profiles' | 'cross_app_unlock' | 'sync';

// Prihlasene zarizeni z GET /api/v1/id/sessions: aplikace, nazev
// zarizeni a casy, nikdy token ani jeho otisk.
export interface ZarizeniUctu {
  clientApp: string | null;
  deviceId: string | null;
  deviceLabel: string | null;
  createdAt: string | null;
  expiresAt: string | null;
  lastSeenAt: string | null;
  current: boolean;
}

export class ChybaSynthesisId extends Error {
  status: number;
  code: string;
  feature?: string;
  kind?: string;
  // Zamek uctu po neuspesnych pokusech (423 account_locked):
  // za kolik sekund to smi rodic zkusit znovu.
  retryAfterSeconds?: number;
  constructor(status: number, code: string, zprava: string, extra?: {
    feature?: string; kind?: string; retryAfterSeconds?: number;
  }) {
    super(zprava);
    this.status = status;
    this.code = code;
    this.feature = extra?.feature;
    this.kind = extra?.kind;
    this.retryAfterSeconds = extra?.retryAfterSeconds;
  }
  // Vypnuty prepinac nebo chybejici souhlas: fronta zustava v zarizeni.
  get jeBrana(): boolean {
    return this.status === 403
      && (this.code === 'feature_disabled' || this.code === 'consent_required');
  }
}
