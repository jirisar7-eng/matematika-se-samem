// Ulozeni session: Bearer token v bezpecnem ulozisti aplikace
// (expo-secure-store, Android Keystore), nikdy ve stavu aplikace,
// zaloze ani synchronizaci. Cookie pro APK nedava smysl: aplikace
// neni prohlizec, backend vydava Bearer token a session je vazana
// na clientApp. Heslo se nikam neuklada.
export interface SessionUloziste {
  nactiToken(): Promise<string | null>;
  ulozToken(token: string): Promise<void>;
  smazToken(): Promise<void>;
}

export class PametovaSession implements SessionUloziste {
  private token: string | null = null;
  async nactiToken(): Promise<string | null> { return this.token; }
  async ulozToken(token: string): Promise<void> { this.token = token; }
  async smazToken(): Promise<void> { this.token = null; }
}
