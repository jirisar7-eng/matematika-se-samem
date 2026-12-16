// Vlastni generovane tony zvukovy efektu (zadne cizi soubory ani licence):
// kratke klidne melodie syntetizovane do WAV (PCM 16 bit, mono).
// Cista funkce, testovatelna bez platformy.
export type NazevEfektu = 'uspech' | 'povzbuzeni' | 'tuknuti';

const MELODIE: Record<NazevEfektu, { frekvence: number; delkaMs: number }[]> = {
  // Dva stoupajici tony (C5 -> G5), jemna oslava bez fanfar.
  uspech: [
    { frekvence: 523.25, delkaMs: 140 },
    { frekvence: 783.99, delkaMs: 220 },
  ],
  // Jeden mekky ton (E5), povzbuzeni po chybe bez trestu.
  povzbuzeni: [{ frekvence: 659.25, delkaMs: 200 }],
  tuknuti: [{ frekvence: 880, delkaMs: 60 }],
};

const VZORKOVANI = 22050;

export function vytvorWavBajty(efekt: NazevEfektu): Uint8Array {
  const noty = MELODIE[efekt];
  const vzorky: number[] = [];
  for (const nota of noty) {
    const pocet = Math.round((nota.delkaMs / 1000) * VZORKOVANI);
    for (let i = 0; i < pocet; i += 1) {
      // Obalka: nabeh a dozneni, zadne praskani.
      const obalka = Math.min(1, i / (VZORKOVANI * 0.01), (pocet - i) / (VZORKOVANI * 0.05));
      const hodnota = Math.sin((2 * Math.PI * nota.frekvence * i) / VZORKOVANI) * 0.35 * obalka;
      vzorky.push(Math.max(-1, Math.min(1, hodnota)));
    }
  }
  const dataBajty = vzorky.length * 2;
  const buffer = new ArrayBuffer(44 + dataBajty);
  const pohled = new DataView(buffer);
  const zapisText = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i += 1) pohled.setUint8(offset + i, text.charCodeAt(i));
  };
  zapisText(0, 'RIFF');
  pohled.setUint32(4, 36 + dataBajty, true);
  zapisText(8, 'WAVEfmt ');
  pohled.setUint32(16, 16, true);
  pohled.setUint16(20, 1, true);
  pohled.setUint16(22, 1, true);
  pohled.setUint32(24, VZORKOVANI, true);
  pohled.setUint32(28, VZORKOVANI * 2, true);
  pohled.setUint16(32, 2, true);
  pohled.setUint16(34, 16, true);
  zapisText(36, 'data');
  pohled.setUint32(40, dataBajty, true);
  vzorky.forEach((v, i) => pohled.setInt16(44 + i * 2, Math.round(v * 32767), true));
  return new Uint8Array(buffer);
}

const BASE64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

export function bajtyNaBase64(bajty: Uint8Array): string {
  let vysledek = '';
  for (let i = 0; i < bajty.length; i += 3) {
    const a = bajty[i];
    const b = bajty[i + 1] ?? 0;
    const c = bajty[i + 2] ?? 0;
    vysledek += BASE64[a >> 2];
    vysledek += BASE64[((a & 3) << 4) | (b >> 4)];
    vysledek += i + 1 < bajty.length ? BASE64[((b & 15) << 2) | (c >> 6)] : '=';
    vysledek += i + 2 < bajty.length ? BASE64[c & 63] : '=';
  }
  return vysledek;
}

export function efektJakoDataUri(efekt: NazevEfektu): string {
  return `data:audio/wav;base64,${bajtyNaBase64(vytvorWavBajty(efekt))}`;
}
