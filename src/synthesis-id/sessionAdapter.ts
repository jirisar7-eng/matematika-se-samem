import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import type { SessionUloziste } from './session.ts';

// Na Androidu SecureStore (Keystore). Na webu SecureStore neni;
// token jde do localStorage pres AsyncStorage pod vlastnim klicem
// (web verze je doplnek, hlavni je APK). Nikdy do zalohy/syncu.
const KLIC = 'matematika-se-samem/synthesis-id/session';

export const platformniSession: SessionUloziste = {
  async nactiToken(): Promise<string | null> {
    try {
      if (Platform.OS === 'web') return await AsyncStorage.getItem(KLIC);
      return await SecureStore.getItemAsync(KLIC);
    } catch {
      return null;
    }
  },
  async ulozToken(token: string): Promise<void> {
    if (Platform.OS === 'web') { await AsyncStorage.setItem(KLIC, token); return; }
    await SecureStore.setItemAsync(KLIC, token);
  },
  async smazToken(): Promise<void> {
    try {
      if (Platform.OS === 'web') { await AsyncStorage.removeItem(KLIC); return; }
      await SecureStore.deleteItemAsync(KLIC);
    } catch {
      // Odhlaseni nesmi shodit aplikaci.
    }
  },
};
