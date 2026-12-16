import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CacheUloziste } from './cache.ts';

// Cache verejnych dat (pocasi, kurz) v AsyncStorage; na webu localStorage.
// Klice maji vlastni prefix a nikdy neobsahuji data deti ani PIN.
const PREFIX = 'matematika-se-samem/cache/';

export const platformniCache: CacheUloziste = {
  async nacti(klic) {
    try {
      return await AsyncStorage.getItem(PREFIX + klic);
    } catch {
      return null;
    }
  },
  async uloz(klic, data) {
    try {
      await AsyncStorage.setItem(PREFIX + klic, data);
    } catch {
      // Cache nesmi shodit aplikaci.
    }
  },
};
