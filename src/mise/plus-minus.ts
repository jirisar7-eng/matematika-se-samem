import type { Rocnik } from '../jadro/typy.ts';
import { ciselneMoznosti } from './distraktory.ts';
import { Nahoda, type Seed } from './nahoda.ts';
import type { MiseDefinice, Uloha } from './typy.ts';
import { generujSloty, ukazkaZeSlotu } from '../svety/01-samuv-les/pomocnici.ts';

// Scitani a odcitani ve vsech tvarech (Jiri 17. 12. 2026):
// a+b, a-b, a+?=r, ?+b=r, a-?=r, ?-b=r, a+(b+c), (a+b)-c,
// a-(b-c), tri cisla bez zavorek, chybejici cislo v zavorce,
// porovnani vysledku a slovni ulohy. Jedna mise na rocnik na
// konci skolniho roku; tvary se diteti stridaji po slotech a
// posun podle seedu zajisti, ze pri opakovani uvidi i dalsi tvary.
// Rozsahy: 1. trida do 20 (zavorky az od 2. tridy podle uciva),
// 2. do 100, 3. do 1 000, 4. velka cisla do 10 000,
// 5. velka cisla do 100 000. Mezi-vysledky nikdy zaporne.
export type TvarPlusMinus =
  | 'plus' | 'minus'
  | 'plusChybiDruhy' | 'plusChybiPrvni'
  | 'minusChybiDruhy' | 'minusChybiPrvni'
  | 'zavorkaPlus' | 'zavorkaMinusPlus' | 'zavorkaMinusMinus'
  | 'triBezZavorek' | 'chybiVZavorce'
  | 'porovnaniVysledku' | 'slovniPlus' | 'slovniMinus';

const TVARY_ZAKLAD: TvarPlusMinus[] = [
  'plus', 'minus', 'plusChybiDruhy', 'plusChybiPrvni',
  'minusChybiDruhy', 'minusChybiPrvni', 'triBezZavorek',
  'porovnaniVysledku', 'slovniPlus', 'slovniMinus',
];
const TVARY_SE_ZAVORKAMI: TvarPlusMinus[] = [
  'plus', 'minus', 'plusChybiDruhy', 'plusChybiPrvni',
  'minusChybiDruhy', 'minusChybiPrvni',
  'zavorkaPlus', 'zavorkaMinusPlus', 'zavorkaMinusMinus',
  'triBezZavorek', 'chybiVZavorce',
  'porovnaniVysledku', 'slovniPlus', 'slovniMinus',
];

export const PLUS_MINUS_ROCNIKY: Record<Rocnik, { max: number; tvary: TvarPlusMinus[] }> = {
  1: { max: 20, tvary: TVARY_ZAKLAD },
  2: { max: 100, tvary: TVARY_SE_ZAVORKAMI },
  3: { max: 1000, tvary: TVARY_SE_ZAVORKAMI },
  4: { max: 10000, tvary: TVARY_SE_ZAVORKAMI },
  5: { max: 100000, tvary: TVARY_SE_ZAVORKAMI },
};

function dolniMez(max: number): number {
  if (max <= 20) return 1;
  if (max <= 100) return 2;
  if (max <= 1000) return 11;
  if (max <= 10000) return 101;
  return 1001;
}

// Dvojice s souctem nejvyse max.
function dvojice(nahoda: Nahoda, max: number): [number, number] {
  const lo = dolniMez(max);
  const a = nahoda.cele(lo, max - lo);
  const b = nahoda.cele(lo, Math.max(lo, max - a));
  return [a, b];
}

// Trojice se souctem nejvyse max.
function trojice(nahoda: Nahoda, max: number): [number, number, number] {
  const lo = dolniMez(max);
  const a = nahoda.cele(lo, max - 2 * lo);
  const b = nahoda.cele(lo, Math.max(lo, max - a - lo));
  const c = nahoda.cele(lo, Math.max(lo, max - a - b));
  return [a, b, c];
}

// a - b = vysledek, vse v rozsahu, vysledek kladny.
function rozdil(nahoda: Nahoda, max: number): [number, number, number] {
  const lo = dolniMez(max);
  const vysledek = nahoda.cele(lo, max - lo);
  const b = nahoda.cele(lo, Math.max(lo, max - vysledek));
  return [vysledek + b, b, vysledek];
}

interface Priklad {
  vyraz: string;
  rovnice: string;
  zadaniKlic: string;
  a: number;
  b: number;
  c: number;
  // Vysledek rovnice (u chybejiciho cisla prava strana,
  // u porovnani leva strana).
  vysledek: number;
  odpoved: number;
  znamenko?: '<' | '=' | '>';
}

function sestavPriklad(nahoda: Nahoda, rocnik: Rocnik, tvar: TvarPlusMinus): Priklad {
  const { max } = PLUS_MINUS_ROCNIKY[rocnik];
  switch (tvar) {
    case 'plus':
    case 'slovniPlus': {
      const [a, b] = dvojice(nahoda, max);
      return {
        vyraz: `${a} + ${b}`, rovnice: `${a} + ${b} = ${a + b}`,
        zadaniKlic: tvar === 'plus' ? 'zadani.pm.primo' : 'zadani.pm.slovniPlus',
        a, b, c: 0, vysledek: a + b, odpoved: a + b,
      };
    }
    case 'minus':
    case 'slovniMinus': {
      const [a, b, r] = rozdil(nahoda, max);
      return {
        vyraz: `${a} − ${b}`, rovnice: `${a} − ${b} = ${r}`,
        zadaniKlic: tvar === 'minus' ? 'zadani.pm.primo' : 'zadani.pm.slovniMinus',
        a, b, c: 0, vysledek: r, odpoved: r,
      };
    }
    case 'plusChybiDruhy': {
      const [a, b] = dvojice(nahoda, max);
      return {
        vyraz: `${a} + ?`, rovnice: `${a} + ${b} = ${a + b}`,
        zadaniKlic: 'zadani.pm.chybi',
        a, b, c: 0, vysledek: a + b, odpoved: b,
      };
    }
    case 'plusChybiPrvni': {
      const [a, b] = dvojice(nahoda, max);
      return {
        vyraz: `? + ${b}`, rovnice: `${a} + ${b} = ${a + b}`,
        zadaniKlic: 'zadani.pm.chybi',
        a, b, c: 0, vysledek: a + b, odpoved: a,
      };
    }
    case 'minusChybiDruhy': {
      const [a, b, r] = rozdil(nahoda, max);
      return {
        vyraz: `${a} − ?`, rovnice: `${a} − ${b} = ${r}`,
        zadaniKlic: 'zadani.pm.chybi',
        a, b, c: 0, vysledek: r, odpoved: b,
      };
    }
    case 'minusChybiPrvni': {
      const [a, b, r] = rozdil(nahoda, max);
      return {
        vyraz: `? − ${b}`, rovnice: `${a} − ${b} = ${r}`,
        zadaniKlic: 'zadani.pm.chybi',
        a, b, c: 0, vysledek: r, odpoved: a,
      };
    }
    case 'zavorkaPlus': {
      const [a, b, c] = trojice(nahoda, max);
      const r = a + b + c;
      return {
        vyraz: `${a} + (${b} + ${c})`, rovnice: `${a} + (${b} + ${c}) = ${r}`,
        zadaniKlic: 'zadani.pm.primo',
        a, b, c, vysledek: r, odpoved: r,
      };
    }
    case 'zavorkaMinusPlus': {
      const [a, b] = dvojice(nahoda, max);
      const c = nahoda.cele(dolniMez(max), a + b - 1);
      const r = a + b - c;
      return {
        vyraz: `(${a} + ${b}) − ${c}`, rovnice: `(${a} + ${b}) − ${c} = ${r}`,
        zadaniKlic: 'zadani.pm.primo',
        a, b, c, vysledek: r, odpoved: r,
      };
    }
    case 'zavorkaMinusMinus': {
      const [b, c] = dvojice(nahoda, max);
      const d = b - c > 0 ? b - c : 1;
      const bb = c + d;
      const r = nahoda.cele(1, Math.max(1, max - bb));
      const a = r + d;
      return {
        vyraz: `${a} − (${bb} − ${c})`, rovnice: `${a} − (${bb} − ${c}) = ${r}`,
        zadaniKlic: 'zadani.pm.primo',
        a, b: bb, c, vysledek: r, odpoved: r,
      };
    }
    case 'triBezZavorek': {
      if (nahoda.dalsi() < 0.5) {
        const [a, b] = dvojice(nahoda, max);
        const c = nahoda.cele(dolniMez(max), a + b - 1);
        const r = a + b - c;
        return {
          vyraz: `${a} + ${b} − ${c}`, rovnice: `${a} + ${b} − ${c} = ${r}`,
          zadaniKlic: 'zadani.pm.primo',
          a, b, c, vysledek: r, odpoved: r,
        };
      }
      const [a, b, r1] = rozdil(nahoda, max);
      const c = nahoda.cele(dolniMez(max), Math.max(dolniMez(max), max - r1));
      const r = r1 + c;
      return {
        vyraz: `${a} − ${b} + ${c}`, rovnice: `${a} − ${b} + ${c} = ${r}`,
        zadaniKlic: 'zadani.pm.primo',
        a, b, c, vysledek: r, odpoved: r,
      };
    }
    case 'chybiVZavorce': {
      const [a, b, c] = trojice(nahoda, max);
      const r = a + b + c;
      // Chybejici cislo stridave uvnitr zavorky na obou mistech.
      if (nahoda.dalsi() < 0.5) {
        return {
          vyraz: `${a} + (? + ${c})`, rovnice: `${a} + (${b} + ${c}) = ${r}`,
          zadaniKlic: 'zadani.pm.chybi',
          a, b, c, vysledek: r, odpoved: b,
        };
      }
      const cc = Math.min(c, a + b - 1);
      return {
        vyraz: `(${a} + ?) − ${cc}`, rovnice: `(${a} + ${b}) − ${cc} = ${a + b - cc}`,
        zadaniKlic: 'zadani.pm.chybi',
        a, b, c: cc, vysledek: a + b - cc, odpoved: b,
      };
    }
    case 'porovnaniVysledku': {
      const [a, b] = dvojice(nahoda, max);
      const leva = a + b;
      // Prava strana: nekdy stejne, jinak mensi/vetsi rozdil.
      const lo = dolniMez(max);
      const druh = nahoda.cele(0, 2);
      let prava: number;
      if (druh === 0 || leva > max - lo) {
        prava = Math.min(leva, max - lo);
      } else if (druh === 1) {
        prava = Math.max(lo, leva - nahoda.cele(1, Math.max(1, leva - lo)));
      } else {
        prava = Math.min(max - lo, leva + nahoda.cele(1, Math.max(1, max - lo - leva)));
      }
      const d = nahoda.cele(lo, Math.max(lo, max - prava));
      const c = prava + d;
      const znamenko = leva < prava ? '<' : leva > prava ? '>' : '=';
      return {
        vyraz: `${a} + ${b} ? ${c} − ${d}`,
        rovnice: `${leva} ${znamenko} ${prava}`,
        zadaniKlic: 'zadani.pm.porovnani',
        a, b, c: d, vysledek: leva, odpoved: 0, znamenko,
      };
    }
  }
}

export function plusMinusUloha(
  nahoda: Nahoda, rocnik: Rocnik, tvar: TvarPlusMinus, dovednostId: string,
): Uloha {
  const { max } = PLUS_MINUS_ROCNIKY[rocnik];
  const p = sestavPriklad(nahoda, rocnik, tvar);
  const zaklad = {
    id: `pm${rocnik}`,
    dovednostId,
    zadaniKlic: p.zadaniKlic,
    parametry: {
      tvar, vyraz: p.vyraz, rovnice: p.rovnice,
      a: p.a, b: p.b, c: p.c, vysledek: p.vysledek,
      odpoved: p.znamenko ?? p.odpoved,
    },
    vizual: { typ: 'zadny' as const },
    napovedyKlice: ['napoveda.pm.1', 'napoveda.pm.2', 'napoveda.pm.3'] as [string, string, string],
    vysvetleniKlic: 'vysvetleni.pm',
    kontrola: {
      operace: 'plusMinus' as const,
      a: p.a, b: p.b, c: p.c,
      // U porovnani je vysledek kod znamenka: 0 = <, 1 = =, 2 = >.
      vysledek: p.znamenko ? (p.znamenko === '<' ? 0 : p.znamenko === '>' ? 2 : 1) : p.odpoved,
    },
  };
  if (p.znamenko) {
    const klice = { '<': 'moznost.znamenko.mensi', '=': 'moznost.znamenko.rovna', '>': 'moznost.znamenko.vetsi' } as const;
    const moznosti = nahoda.zamichej(['<', '=', '>'] as const).map((z) => ({
      id: `znamenko-${z}`, textKlic: klice[z],
    }));
    return { ...zaklad, moznosti, spravnaId: `znamenko-${p.znamenko}` };
  }
  const { hodnoty } = ciselneMoznosti(
    nahoda, p.odpoved, 3, max, [p.a, p.b, p.vysledek],
  );
  return {
    ...zaklad,
    moznosti: hodnoty.map((hodnota) => ({ id: `cislo-${hodnota}`, hodnota })),
    spravnaId: `cislo-${p.odpoved}`,
  };
}

// Mise jednoho rocniku; dovednost se bere z existujicich
// dovednosti rocniku (scitani/odcitani/zavorky), nove se nezakladaji.
export function misePlusMinus(rocnik: Rocnik, dovednostIds: string[]): MiseDefinice {
  const { tvary } = PLUS_MINUS_ROCNIKY[rocnik];
  const vytvor = (posun: number) => (nahoda: Nahoda, slot: number): Uloha => {
    const tvar = tvary[(slot + posun) % tvary.length];
    return plusMinusUloha(nahoda, rocnik, tvar, dovednostIds[slot % dovednostIds.length]);
  };
  const posunZeSeedu = (seed: Seed): number =>
    new Nahoda(`${seed}:pm-posun`).cele(0, tvary.length - 1);
  return {
    id: `plus-minus-${rocnik}`,
    svetId: '',
    poradi: 0,
    dovednostIds,
    nazevKlic: `mise.plus-minus-${rocnik}.nazev`,
    pribehKlic: `mise.plus-minus-${rocnik}.pribeh`,
    cilKlic: `mise.plus-minus-${rocnik}.cil`,
    pocetKroku: 7,
    odmenaId: `nalepka-plus-minus-${rocnik}`,
    // Dolozeno testem plus-minus.test.ts (distinct signatury).
    pocetVariaci: 1000,
    generuj: (seed) => generujSloty(seed, 7, vytvor(posunZeSeedu(seed))),
    generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor(posunZeSeedu(seed))),
  };
}
