// Deterministicka nahoda ze seedu: stejny seed = stejne ulohy.
// Zadna volna AI generace; ulohy vznikaji jen z overenych sablon a pravidel.
export type Seed = string | number;

function hashSeedu(seed: Seed): number {
  const text = String(seed);
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export class Nahoda {
  private stav: number;

  constructor(seed: Seed) {
    this.stav = hashSeedu(seed) || 1;
  }

  // mulberry32: maly, rychly a stabilni napric platformami.
  dalsi(): number {
    this.stav = (this.stav + 0x6d2b79f5) >>> 0;
    let t = this.stav;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  cele(min: number, max: number): number {
    return min + Math.floor(this.dalsi() * (max - min + 1));
  }

  vyber<T>(polozky: readonly T[]): T {
    return polozky[Math.floor(this.dalsi() * polozky.length)];
  }

  zamichej<T>(polozky: readonly T[]): T[] {
    const kopie = [...polozky];
    for (let i = kopie.length - 1; i > 0; i--) {
      const j = Math.floor(this.dalsi() * (i + 1));
      [kopie[i], kopie[j]] = [kopie[j], kopie[i]];
    }
    return kopie;
  }
}
