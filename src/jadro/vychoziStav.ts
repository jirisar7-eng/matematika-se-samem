import type { Jazyk, Nastaveni, StavAplikace } from './typy.ts';
import { VYCHOZI_OCHRANA_PINU } from './pinOchrana.ts';

export function vychoziNastaveni(jazyk: Jazyk = 'cs'): Nastaveni {
  return {
    jazyk,
    mena: jazyk === 'sk' ? 'EUR' : 'CZK',
    zvuk: true,
    predcitani: true,
    klidnyRezim: false,
    vzhled: 'svetly',
    velikostTextu: 'bezna',
    kontrast: false,
    automatickeAktualizace: true,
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
    pinOchrana: { ...VYCHOZI_OCHRANA_PINU },
    propojeniMiniher: false,
    odemceni: {},
    synthesisMapovani: {},
    synthesisZarizeniId: '',
    rozpracovaneMise: {},
  };
}
