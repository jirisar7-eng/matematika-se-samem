import type { StavDovednosti, ZaznamDovednosti } from './typy.ts';

// Dovednostni model: nova -> uci se -> zvlada -> jista. Stav nikdy viditelne neklesa.
export function novyZaznam(dovednostId: string, ted: Date = new Date()): ZaznamDovednosti {
  return { dovednostId, stav: 'nova', pokusy: 0, uspesne: 0, aktualizovano: ted.toISOString() };
}

function dalsiStav(z: ZaznamDovednosti): StavDovednosti {
  const uspesnost = z.pokusy === 0 ? 0 : z.uspesne / z.pokusy;
  if (z.pokusy >= 10 && uspesnost >= 0.9) return 'jista';
  if (z.pokusy >= 5 && uspesnost >= 0.8) return 'zvlada';
  if (z.pokusy >= 1) return 'uci-se';
  return 'nova';
}

const poradi: Record<StavDovednosti, number> = { nova: 0, 'uci-se': 1, zvlada: 2, jista: 3 };

export function zaznamenejPokus(
  zaznam: ZaznamDovednosti, uspesny: boolean, ted: Date = new Date(),
): ZaznamDovednosti {
  const aktualizovany: ZaznamDovednosti = {
    ...zaznam,
    pokusy: zaznam.pokusy + 1,
    uspesne: zaznam.uspesne + (uspesny ? 1 : 0),
    aktualizovano: ted.toISOString(),
  };
  const navrzeny = dalsiStav(aktualizovany);
  aktualizovany.stav = poradi[navrzeny] > poradi[zaznam.stav] ? navrzeny : zaznam.stav;
  return aktualizovany;
}
