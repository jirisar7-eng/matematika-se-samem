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

export interface PovoleniZvuku {
  zvuk: boolean;
  predcitani: boolean;
  klidnyRezim: boolean;
}

// Prepinace skutecne ridi chovani (auditni nalez mrtvych prepinacu):
// - zvuk vypnuty nebo klidny rezim: zadne efekty,
// - predcitani vypnute: tlacitko cteni se v misi nezobrazi a precti()
//   nic neudela; v klidnem rezimu cteni zustava jen na vyslovne tuknuti
//   ditete/rodice (zadne automaticke prehravani v aplikaci neni).
export class Zvuk {
  private adapter: ZvukovyAdapter;
  private povoleno: () => PovoleniZvuku;

  constructor(adapter: ZvukovyAdapter, povoleno: () => PovoleniZvuku) {
    this.adapter = adapter;
    this.povoleno = povoleno;
  }

  efekt(nazev: 'uspech' | 'povzbuzeni' | 'tuknuti'): void {
    const p = this.povoleno();
    if (p.zvuk && !p.klidnyRezim) this.adapter.prehrajEfekt(nazev);
  }

  precti(text: string, jazyk: 'cs' | 'sk'): void {
    if (this.povoleno().predcitani) this.adapter.prectiNahlas(text, jazyk);
  }

  zastav(): void {
    this.adapter.zastav();
  }
}
