// Rozhrani zvuku a predcitani bez skutecnych souboru; adapter doda platforma
// (expo-av / expo-speech na zarizeni, Web Speech API na webu).
export interface ZvukovyAdapter {
  prehrajEfekt(nazev: 'uspech' | 'povzbuzeni' | 'tuknuti'): void;
  prectiNahlas(text: string, jazyk: 'cs' | 'sk'): void;
  zastav(): void;
}

export const tichyAdapter: ZvukovyAdapter = {
  prehrajEfekt: () => undefined,
  prectiNahlas: () => undefined,
  zastav: () => undefined,
};

export class Zvuk {
  constructor(
    private adapter: ZvukovyAdapter,
    private povoleno: () => { zvuk: boolean; predcitani: boolean },
  ) {}

  efekt(nazev: 'uspech' | 'povzbuzeni' | 'tuknuti'): void {
    if (this.povoleno().zvuk) this.adapter.prehrajEfekt(nazev);
  }

  precti(text: string, jazyk: 'cs' | 'sk'): void {
    if (this.povoleno().predcitani) this.adapter.prectiNahlas(text, jazyk);
  }
}
