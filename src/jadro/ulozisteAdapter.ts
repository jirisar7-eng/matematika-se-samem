import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Uloziste } from './uloziste.ts';

// Platformni adapter uloziste: na Androidu AsyncStorage, na webu tentyz
// balicek pouziva localStorage. Uklada se cely stav aplikace vcetne PINu
// pouze jako hash se soli (viz pin.ts), nikdy v citelne podobe.
const KLIC = 'matematika-se-samem/stav/v1';

export const platformniUloziste: Uloziste = {
  async nacti(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(KLIC);
    } catch {
      return null;
    }
  },
  async uloz(data: string): Promise<void> {
    try {
      await AsyncStorage.setItem(KLIC, data);
    } catch {
      // Ulozeni nesmi shodit aplikaci; stav zustava alespon v pameti.
    }
  },
};
