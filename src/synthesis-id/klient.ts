import {
  CLIENT_APP, ChybaSynthesisId, VYCHOZI_API,
  type DruhSouhlasu, type SdilenyProfil, type StavUctu, type ZarizeniUctu,
} from './typy.ts';
import type { SessionUloziste } from './session.ts';

export type FetchFn = (url: string, init?: {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
}) => Promise<{ status: number; json(): Promise<unknown> }>;

const vychoziFetch: FetchFn = (url, init) => fetch(url, init);

function jeObjekt(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

// HTTP klient /api/v1/id/*; fetch se da v testech nahradit.
// Bez tokenu se nic neodesila (fail-closed); bez prihlaseni jdou
// jen zapomenute heslo, znovu poslani overeni a stav registrace.
// Registrace v Matematice neni, ucet zaklada Bezpecne se Samem.
// Kontrakt Uctu rodice 18. 12. 2026 (Jiri schvalil smazani celeho
// uctu ve vsech trech aplikacich pres v1).
export class KlientSynthesisId {
  private api: string;
  private session: SessionUloziste;
  private fetchFn: FetchFn;

  constructor(session: SessionUloziste, api: string = VYCHOZI_API, fetchFn: FetchFn = vychoziFetch) {
    this.session = session;
    this.api = api.replace(/\/$/, '');
    this.fetchFn = fetchFn;
  }

  private async volej(cesta: string, init: { method?: string; telo?: unknown; bezTokenu?: boolean } = {}): Promise<Record<string, unknown>> {
    const token = init.bezTokenu ? null : await this.session.nactiToken();
    if (!init.bezTokenu && !token) {
      throw new ChybaSynthesisId(401, 'unauthorized', 'Rodic neni prihlaseny.');
    }
    let odpoved;
    try {
      odpoved = await this.fetchFn(this.api + cesta, {
        method: init.method ?? 'GET',
        headers: {
          'content-type': 'application/json',
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        ...(init.telo !== undefined ? { body: JSON.stringify(init.telo) } : {}),
      });
    } catch {
      throw new ChybaSynthesisId(0, 'offline', 'Server neni dostupny.');
    }
    const data = await odpoved.json().catch(() => null);
    if (odpoved.status >= 200 && odpoved.status < 300 && jeObjekt(data)) return data;
    const code = jeObjekt(data) && typeof data.code === 'string' ? data.code : 'chyba';
    const zprava = jeObjekt(data) && typeof data.error === 'string' ? data.error : 'Server odmitl pozadavek.';
    throw new ChybaSynthesisId(odpoved.status, code, zprava, {
      feature: jeObjekt(data) && typeof data.feature === 'string' ? data.feature : undefined,
      kind: jeObjekt(data) && typeof data.kind === 'string' ? data.kind : undefined,
      retryAfterSeconds: jeObjekt(data) && typeof data.retryAfterSeconds === 'number'
        ? data.retryAfterSeconds : undefined,
    });
  }

  async prihlas(email: string, heslo: string, deviceId?: string): Promise<void> {
    const data = await this.volej('/api/v1/id/login', {
      method: 'POST', bezTokenu: true,
      telo: { email: email.trim().toLowerCase(), password: heslo, clientApp: CLIENT_APP, ...(deviceId ? { deviceId } : {}) },
    });
    if (typeof data.token !== 'string' || !data.token) {
      throw new ChybaSynthesisId(502, 'chyba', 'Server nevratil session.');
    }
    await this.session.ulozToken(data.token);
  }

  async odhlas(): Promise<void> {
    try {
      await this.volej('/api/v1/id/logout', { method: 'POST', telo: {} });
    } catch {
      // Odhlaseni lokalne plati vzdy, i offline.
    } finally {
      await this.session.smazToken();
    }
  }

  async jePrihlaseny(): Promise<boolean> {
    return (await this.session.nactiToken()) !== null;
  }

  async stavUctu(): Promise<StavUctu> {
    const data = await this.volej('/api/v1/id/me');
    const ucet = jeObjekt(data.account) ? data.account : {};
    const consents = jeObjekt(data.consents) ? data.consents : {};
    const sp = jeObjekt(consents.sharedProfiles) ? consents.sharedProfiles : {};
    const cau = jeObjekt(consents.crossAppUnlock) ? consents.crossAppUnlock : {};
    return {
      ucet: {
        id: String(ucet.id ?? ''), email: String(ucet.email ?? ''),
        role: String(ucet.role ?? ''), emailVerified: ucet.emailVerified === true,
      },
      familyId: typeof data.familyId === 'string' ? data.familyId : null,
      clientApp: String(data.clientApp ?? CLIENT_APP),
      flags: jeObjekt(data.flags) ? (data.flags as Record<string, boolean>) : {},
      projectFlags: jeObjekt(data.projectFlags) ? (data.projectFlags as Record<string, boolean>) : {},
      consents: {
        sharedProfiles: {
          granted: sp.granted === true, explicit: sp.explicit === true,
          grandfathered: sp.grandfathered === true,
        },
        crossAppUnlock: { granted: cau.granted === true, explicit: cau.explicit === true },
        projects: jeObjekt(consents.projects)
          ? (consents.projects as Record<string, Record<string, boolean>>) : {},
      },
    };
  }

  // Souhlas udeluje jen zakonny zastupce; prohlaseni posila rodic z UI.
  async nastavSouhlas(druh: DruhSouhlasu, granted: boolean, volby: {
    jazyk: 'cs' | 'sk'; prohlaseni: boolean;
  }): Promise<void> {
    await this.volej(`/api/v1/id/consents/${druh}`, {
      method: 'PUT',
      telo: {
        granted,
        ...(druh === 'sync' ? { projectId: CLIENT_APP } : {}),
        consentVersion: 'matematika-synthesis-id-1',
        language: volby.jazyk,
        country: volby.jazyk === 'sk' ? 'sk' : 'cz',
        parentGuardianDeclaration: volby.prohlaseni,
      },
    });
  }

  // Sdilene jadro profilu; adresa ani Sam cast se nikdy nectou.
  async sdileneProfily(): Promise<SdilenyProfil[]> {
    const data = await this.volej('/api/v1/id/sync/shared/profiles_core');
    const payload = jeObjekt(data.payload) ? data.payload : {};
    const records = Array.isArray(payload.records) ? payload.records : [];
    return records.filter(jeObjekt)
      .filter((r) => typeof r.id === 'string' && typeof r.name === 'string')
      .map((r) => ({
        id: r.id as string,
        name: r.name as string,
        avatar: typeof r.avatar === 'string' ? r.avatar : undefined,
        ageCategory: typeof r.ageCategory === 'string' ? r.ageCategory : undefined,
        audience: typeof r.audience === 'string' ? r.audience : undefined,
        learningMode: typeof r.learningMode === 'string' ? r.learningMode : undefined,
        birthYear: typeof r.birthYear === 'number' ? r.birthYear : null,
        createdAt: typeof r.createdAt === 'string' ? r.createdAt : undefined,
        updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : undefined,
        deletedAt: typeof r.deletedAt === 'string' ? r.deletedAt : null,
      }));
  }

  async nactiDokument(scope: string, docKey: string): Promise<{ version: number; payload: Record<string, unknown> } | null> {
    try {
      const data = await this.volej(`/api/v1/id/sync/${scope}/${docKey}`);
      return {
        version: typeof data.version === 'number' ? data.version : 0,
        payload: jeObjekt(data.payload) ? data.payload : {},
      };
    } catch (e) {
      if (e instanceof ChybaSynthesisId && e.code === 'sync_document_not_found') return null;
      throw e;
    }
  }

  async ulozDokument(scope: string, docKey: string, payload: unknown, baseVersion: number, deviceId: string): Promise<Record<string, unknown>> {
    return this.volej(`/api/v1/id/sync/${scope}/${docKey}`, {
      method: 'PUT', telo: { payload, baseVersion, deviceId },
    });
  }

  async odesliOdemceni(profileId: string, events: unknown[]): Promise<{
    accepted: string[]; rejected: { eventId: string; reason: string }[];
  }> {
    const data = await this.volej('/api/v1/id/unlocks', {
      method: 'POST', telo: { profileId, events },
    });
    return {
      accepted: Array.isArray(data.accepted) ? data.accepted.filter((x): x is string => typeof x === 'string') : [],
      rejected: Array.isArray(data.rejected)
        ? data.rejected.filter(jeObjekt).map((r) => ({
          eventId: String(r.eventId ?? ''), reason: String(r.reason ?? 'invalid_event'),
        }))
        : [],
    };
  }

  // Zapomenute heslo bez PINu i bez prihlaseni. Server odpovida
  // vzdy stejne a neprozradi, jestli ucet existuje; text pro
  // rodice sklada UI lokalizovane, ne ze serverove zpravy.
  async zapomenuteHeslo(email: string): Promise<void> {
    await this.volej('/api/auth/reset-request', {
      method: 'POST', bezTokenu: true,
      telo: { email: email.trim().toLowerCase() },
    });
  }

  // Znovu poslani overovaciho e-mailu; stejne jako reset nikdy
  // neprozradi, jestli ucet existuje nebo uz je overeny.
  async posliOvereniZnovu(email: string): Promise<void> {
    await this.volej('/api/auth/resend-verification', {
      method: 'POST', bezTokenu: true,
      telo: { email: email.trim().toLowerCase() },
    });
  }

  // Stav prepinace registrace bez prihlaseni (GET /api/features).
  // null = nepodarilo se zjistit (offline/chyba), UI to rekne
  // pravdive misto tvrzeni, ze registrace neni otevrena.
  async registraceOtevrena(): Promise<boolean | null> {
    try {
      const data = await this.volej('/api/features', { bezTokenu: true });
      const flags = jeObjekt(data.flags) ? data.flags : {};
      return flags.registration === true;
    } catch {
      return null;
    }
  }

  // Cerstve overeni hesla pro obnovu PINu: nove prihlaseni
  // e-mail+heslo (ulozena session nestaci), stara session se
  // odhlasi. Zamek uctu propadne s retryAfterSeconds.
  async prihlasCerstve(email: string, heslo: string, deviceId?: string): Promise<void> {
    const staryToken = await this.session.nactiToken();
    await this.prihlas(email, heslo, deviceId);
    const novyToken = await this.session.nactiToken();
    if (staryToken && staryToken !== novyToken) {
      try {
        await this.fetchFn(`${this.api}/api/v1/id/logout`, {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${staryToken}`,
          },
          body: '{}',
        });
      } catch {
        // Stara session stejne vyprsi; cerstve prihlaseni plati.
      }
    }
  }

  async zarizeni(): Promise<ZarizeniUctu[]> {
    const data = await this.volej('/api/v1/id/sessions');
    const sessions = Array.isArray(data.sessions) ? data.sessions : [];
    const text = (v: unknown) => (typeof v === 'string' && v ? v : null);
    return sessions.filter(jeObjekt).map((r) => ({
      clientApp: text(r.clientApp),
      deviceId: text(r.deviceId),
      deviceLabel: text(r.deviceLabel),
      createdAt: text(r.createdAt),
      expiresAt: text(r.expiresAt),
      lastSeenAt: text(r.lastSeenAt),
      current: r.current === true,
    }));
  }

  // Odhlasit ostatni zarizeni; vyzaduje heslo (reauth).
  async odhlasOstatni(heslo: string): Promise<number> {
    const data = await this.volej('/api/v1/id/sessions/revoke-others', {
      method: 'POST', telo: { password: heslo },
    });
    return typeof data.revoked === 'number' ? data.revoked : 0;
  }

  // Odhlasit vsude vcetne tohoto zarizeni: nejdriv ostatni
  // (s heslem), pak toto. Kdyz druhy krok selze, ostatni uz
  // jsou odhlasena a staci zopakovat odhlaseni tohoto.
  async odhlasVsude(heslo: string): Promise<number> {
    const odhlaseno = await this.odhlasOstatni(heslo);
    await this.odhlas();
    return odhlaseno;
  }

  // Zmena hesla: soucasne + nove aspon 12 znaku (politika
  // backendu), ostatni zarizeni se odhlasi.
  async zmenHeslo(soucasne: string, nove: string): Promise<number> {
    const data = await this.volej('/api/v1/id/change-password', {
      method: 'POST', telo: { currentPassword: soucasne, newPassword: nove },
    });
    return typeof data.revokedSessions === 'number' ? data.revokedSessions : 0;
  }

  // Export pres v1: session Matematiky nikdy nedostane scope
  // Bezpecne se Samem (adresa a krizove udaje zustavaji v Samovi),
  // server vraci excludedScopes. Nazev v UI to rika pravdive;
  // stary /api/account/export se z Matematiky nikdy nevola.
  async exportUctu(heslo: string): Promise<Record<string, unknown>> {
    return this.volej('/api/v1/id/account/export', {
      method: 'POST', telo: { password: heslo },
    });
  }

  // Smazani celeho uctu pres v1 (Jiri 18. 12. 2026: ve vsech
  // trech aplikacich): reauth heslem + opsany e-mail. Jediny
  // spravce organizace dostane 409 organization_admin_last
  // a vymaz pokracuje az po vyslovnem potvrzeni.
  async smazCelyUcet(heslo: string, confirmEmail: string, potvrzeniOrganizace = false): Promise<void> {
    await this.volej('/api/v1/id/account/delete', {
      method: 'POST',
      telo: {
        password: heslo,
        confirmEmail: confirmEmail.trim().toLowerCase(),
        ...(potvrzeniOrganizace ? { confirmOrganizationWithoutAdmin: true } : {}),
      },
    });
    await this.session.smazToken();
  }
}
