import type { RezimVzhledu, VelikostTextu } from '../jadro/typy.ts';
import { TOKENY, type Tokeny } from './tokeny.ts';

// Pristupnost: meritko textu a kontrastni palety. Kontrastni rezim
// drzi pomer kontrastu textu vuci pozadi aspon 7:1 a primarniho
// tlacitka aspon 4,5:1 (overuje test pristupnost.test.ts).
export const MERITKA_TEXTU: Record<VelikostTextu, number> = {
  bezna: 1,
  velka: 1.2,
  nejvetsi: 1.45,
};

const KONTRASTNI: Record<RezimVzhledu, Omit<Tokeny, 'meritkoTextu'>> = {
  svetly: {
    pozadi: '#FFFFFF', povrch: '#FFFFFF', povrchZtlumeny: '#E8E8E8',
    text: '#000000', textZtlumeny: '#333333', okraj: '#000000',
    primarni: '#0B4F8A', naPrimarni: '#FFFFFF', akcent: '#8A5A00',
  },
  tmavy: {
    pozadi: '#000000', povrch: '#000000', povrchZtlumeny: '#222222',
    text: '#FFFFFF', textZtlumeny: '#E8E8E8', okraj: '#FFFFFF',
    primarni: '#FFD23F', naPrimarni: '#000000', akcent: '#FFD23F',
  },
  oled: {
    pozadi: '#000000', povrch: '#000000', povrchZtlumeny: '#222222',
    text: '#FFFFFF', textZtlumeny: '#E8E8E8', okraj: '#FFFFFF',
    primarni: '#FFD23F', naPrimarni: '#000000', akcent: '#FFD23F',
  },
};

export function tokenyPro(
  vzhled: RezimVzhledu,
  kontrast: boolean,
  velikostTextu: VelikostTextu,
): Tokeny {
  const zaklad = kontrast ? KONTRASTNI[vzhled] : TOKENY[vzhled];
  return { ...zaklad, meritkoTextu: MERITKA_TEXTU[velikostTextu] };
}

function luminance(hex: string): number {
  const kanal = (i: number) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * kanal(1) + 0.7152 * kanal(3) + 0.0722 * kanal(5);
}

// Pomer kontrastu podle WCAG (1 az 21).
export function pomerKontrastu(a: string, b: string): number {
  const [vyssi, nizsi] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (vyssi + 0.05) / (nizsi + 0.05);
}
