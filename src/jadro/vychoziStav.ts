import type { Jazyk, Nastaveni, StavAplikace } from './typy.ts';

export function vychoziNastaveni(jazyk: Jazyk = 'cs'): Nastaveni {
  return {
    jazyk,
    mena: jazyk === 'sk' ? 'EUR' : 'CZK',
    zvuk: true,
    predcitani: true,
    klidnyRezim: false,
    vzhled: 'svetly',
  };
}

export function vychoziStav(): StavAplikace {
  return {
    verze: 1,
    prvniSpusteniHotovo: false,
    aktivniProfilId: null,
    profily: [],
    nastaveni: vychoziNastaveni(),
    dovednosti: {},
    sbirka: {},
    pin: null,
  };
}
