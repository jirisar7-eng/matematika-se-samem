import type { RezimVzhledu } from '../jadro/typy.ts';

// Spolecny design system aplikaci se Samem: Sam zluty, modra vesta,
// svetle pozadi, mekke zaoblene karty, zlaty akcent.
export interface Tokeny {
  pozadi: string;
  povrch: string;
  povrchZtlumeny: string;
  text: string;
  textZtlumeny: string;
  okraj: string;
  primarni: string;
  naPrimarni: string;
  akcent: string;
  // Meritko volitelne velikosti textu (1 = bezna); nasobi fontSize.
  meritkoTextu: number;
}

export const TOKENY: Record<RezimVzhledu, Omit<Tokeny, 'meritkoTextu'>> = {
  svetly: {
    pozadi: '#FFF9F0', povrch: '#FFFFFF', povrchZtlumeny: '#F3E9D7',
    text: '#2B2118', textZtlumeny: '#6B5D4F', okraj: '#E7D9C4',
    primarni: '#1F6FB2', naPrimarni: '#FFFFFF', akcent: '#E8A93D',
  },
  tmavy: {
    pozadi: '#1C1712', povrch: '#2A211A', povrchZtlumeny: '#3A2E24',
    text: '#F7EFE3', textZtlumeny: '#C9B8A3', okraj: '#4A3A2C',
    primarni: '#4FA3DC', naPrimarni: '#10222F', akcent: '#F2BC5C',
  },
  oled: {
    pozadi: '#000000', povrch: '#0A0A0A', povrchZtlumeny: '#161616',
    text: '#FFFFFF', textZtlumeny: '#B8B8B8', okraj: '#2A2A2A',
    primarni: '#4FA3DC', naPrimarni: '#000000', akcent: '#F2BC5C',
  },
};

export const ROZMERY = {
  // Detsky text min 17, vedlejsi min 15; dotykove cile velke a klidne.
  textDite: 19,
  textDiteVelky: 26,
  textVedlejsi: 15,
  nadpis: 30,
  dotykMin: 56,
  radiusKarty: 24,
  radiusTlacitka: 999,
  mezera: 16,
  mezeraVelka: 24,
} as const;
