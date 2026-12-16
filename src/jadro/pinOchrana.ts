// Ochrana rodicovskeho PINu proti hadani (auditni vysoky nalez):
// po 3 neuspesnych pokusech prodleva 30 s, kazdy dalsi neuspech ji
// zdvojnasobi az do 5 minut. Stav se uklada, takze restart aplikace
// prodlevu neobejde. Uspesne odemceni pocitadlo vynuluje.
export interface StavOchranyPinu {
  neuspesnePokusy: number;
  zamcenoDo: number | null;
}

export const VYCHOZI_OCHRANA_PINU: StavOchranyPinu = {
  neuspesnePokusy: 0,
  zamcenoDo: null,
};

export function prodlevaPoPokusech(pokusy: number): number {
  if (pokusy < 3) return 0;
  return Math.min(30 * 2 ** (pokusy - 3), 300);
}

export function zaznamenejNeuspesnyPin(
  ochrana: StavOchranyPinu,
  ted: number = Date.now(),
): StavOchranyPinu {
  const pokusy = ochrana.neuspesnePokusy + 1;
  const prodleva = prodlevaPoPokusech(pokusy);
  return {
    neuspesnePokusy: pokusy,
    zamcenoDo: prodleva > 0 ? ted + prodleva * 1000 : null,
  };
}

export function zbyvaZamceniSekund(
  ochrana: StavOchranyPinu,
  ted: number = Date.now(),
): number {
  if (!ochrana.zamcenoDo || ochrana.zamcenoDo <= ted) return 0;
  return Math.ceil((ochrana.zamcenoDo - ted) / 1000);
}

export function jePinZamceny(ochrana: StavOchranyPinu, ted: number = Date.now()): boolean {
  return zbyvaZamceniSekund(ochrana, ted) > 0;
}

export function overStavOchranyPinu(surova: unknown): StavOchranyPinu {
  if (typeof surova !== 'object' || surova === null) return { ...VYCHOZI_OCHRANA_PINU };
  const s = surova as Partial<StavOchranyPinu>;
  return {
    neuspesnePokusy:
      typeof s.neuspesnePokusy === 'number' && Number.isFinite(s.neuspesnePokusy)
        ? Math.max(0, Math.floor(s.neuspesnePokusy))
        : 0,
    zamcenoDo:
      typeof s.zamcenoDo === 'number' && Number.isFinite(s.zamcenoDo) ? s.zamcenoDo : null,
  };
}
