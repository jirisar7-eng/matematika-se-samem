import * as Speech from 'expo-speech';
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import type { ZvukovyAdapter } from './zvuk.ts';
import { efektJakoDataUri, type NazevEfektu } from './tony.ts';

// Predcitani pres expo-speech (na webu Web Speech API, na Androidu systemove
// TTS). Efekty jsou vlastni generovane tony (tony.ts) prehravane pres
// expo-audio; prepinace zvuku a klidneho rezimu je vypinaji v zvuk.ts.
const hraci: Partial<Record<NazevEfektu, AudioPlayer>> = {};

function prehraj(efekt: NazevEfektu): void {
  try {
    let hrac = hraci[efekt];
    if (!hrac) {
      hrac = createAudioPlayer({ uri: efektJakoDataUri(efekt) });
      hraci[efekt] = hrac;
    }
    void hrac.seekTo(0).then(() => hrac.play()).catch(() => hrac.play());
  } catch {
    // Zvuk nesmi shodit aplikaci; kdyz prehravac selze, zustane ticho.
  }
}

export const platformniZvukovyAdapter: ZvukovyAdapter = {
  prehrajEfekt: prehraj,
  prectiNahlas: (text, jazyk) => {
    Speech.stop();
    Speech.speak(text, { language: jazyk === 'sk' ? 'sk-SK' : 'cs-CZ' });
  },
  zastav: () => {
    Speech.stop();
  },
};
