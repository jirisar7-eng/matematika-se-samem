import * as Speech from 'expo-speech';
import type { ZvukovyAdapter } from './zvuk.ts';

// Predcitani pres expo-speech (na webu Web Speech API, na Androidu systemove
// TTS). Zvukove efekty zatim nemaji soubory, proto jsou tiche; ramec a
// vypinani v nastaveni uz existuji (zvuk.ts).
export const platformniZvukovyAdapter: ZvukovyAdapter = {
  prehrajEfekt: () => undefined,
  prectiNahlas: (text, jazyk) => {
    Speech.stop();
    Speech.speak(text, { language: jazyk === 'sk' ? 'sk-SK' : 'cs-CZ' });
  },
  zastav: () => {
    Speech.stop();
  },
};
