import type { Nahoda } from '../../mise/nahoda.ts';
import type { MiseDefinice, Uloha, Vizual } from '../../mise/typy.ts';
import { cislo, generujSloty, ukazkaZeSlotu, type Zaklad } from './pomocnici.ts';

// Doplneni Samova mestecka a obchodu (2. trida): scitani a odcitani
// do 100 s prechodem pres desitku (47 + 8, 47 + 25 a zpet) a pisemne
// scitani a odcitani dvojcifernych cisel pod sebou bez prechodu.
// Skola hrou: obchodni pribeh, ciselna osa / pisemny zapis presne
// podle zadani, napoveda ve 3 krocich (doplnit k desitce a zbytek,
// u pisemneho jednotky a desitky zvlast). Poradi je docasne
// unikátní v ramci sveta; integraci do indexu dela rodic.

const Z = (
  id: string, dovednostId: string, zadaniKlic: string,
  napovedaPrefix: string, vysvetleniKlic: string,
): Zaklad => ({
  id, dovednostId, zadaniKlic,
  napovedyKlice: [
    `napoveda.${napovedaPrefix}.1`,
    `napoveda.${napovedaPrefix}.2`,
    `napoveda.${napovedaPrefix}.3`,
  ],
  vysvetleniKlic,
});

function mise(
  id: string, poradi: number, dovednostIds: string[], pocetVariaci: number,
  vytvor: (nahoda: Nahoda, slot: number) => Uloha,
): MiseDefinice {
  return {
    id,
    svetId: 'mestecko-obchod',
    poradi,
    dovednostIds,
    nazevKlic: `mise.${id}.nazev`,
    pribehKlic: `mise.${id}.pribeh`,
    cilKlic: `mise.${id}.cil`,
    pocetKroku: 6,
    odmenaId: `nalepka-${id}`,
    pocetVariaci,
    generuj: (seed) => generujSloty(seed, 6, vytvor),
    generujUkazku: (seed) => ukazkaZeSlotu(seed, vytvor),
  };
}

const KONTEXTY = ['rohliky', 'knihy', 'balonky'] as const;

// Osa kolem startovniho cisla: dite vidi dalsi desitku, ke ktere
// se doplnuje / od ktere se ubira zbytek.
function osaKolem(a: number, smer: 'tam' | 'zpet'): Vizual {
  const desitka = Math.floor(a / 10) * 10;
  const min = smer === 'tam' ? desitka : Math.max(0, desitka - 20);
  return { typ: 'osa', min, max: min + 30, krok: 5, oznacene: [a] };
}

// --- 1. Pres desitku do sta tam: 47 + 8 i 47 + 25 --------------------

function prechodTamUloha(
  nahoda: Nahoda, dvojciferny: boolean, zapis: boolean,
): Uloha {
  // Jednotky scitancu prejdou pres desitku, soucet do 100.
  const jednotkyA = nahoda.cele(4, 9);
  const desitkyA = nahoda.cele(2, 7);
  const a = desitkyA * 10 + jednotkyA;
  let b: number;
  if (dvojciferny) {
    const desitkyB = nahoda.cele(1, Math.min(4, 8 - desitkyA));
    const jednotkyB = nahoda.cele(11 - jednotkyA, 9);
    b = desitkyB * 10 + jednotkyB;
  } else {
    b = nahoda.cele(11 - jednotkyA, 9);
  }
  const doplnek = 10 - jednotkyA;
  const zbytek = b - doplnek;
  const vysledek = a + b;
  const kontext = nahoda.vyber(KONTEXTY);
  return cislo(nahoda, Z('mestD-tam', 'mestecko-prechod-do-sta',
    zapis ? 'zadani.mestD.tam.zapis' : `zadani.mestD.tam.${kontext}`,
    'mestD.tam', 'vysvetleni.mestD.tam'),
  { a, b, doplnek, zbytek, vysledek }, osaKolem(a, 'tam'),
  { operace: 'plus', a, b, vysledek }, 100,
  [vysledek - 10, a + 10, Math.abs(a - b)]);
}

function tamUloha(nahoda: Nahoda, slot: number): Uloha {
  // Stridani: jednociferny / dvojciferny scitanec, pribeh i zapis.
  const dvojciferny = slot % 2 === 1;
  const zapis = slot === 3 || slot === 4;
  return prechodTamUloha(nahoda, dvojciferny, zapis);
}

// --- 2. Pres desitku do sta zpet: 55 - 8 i 55 - 28 -------------------

function prechodZpetUloha(
  nahoda: Nahoda, dvojciferny: boolean, zapis: boolean,
): Uloha {
  // Jednotky mensitele jsou vetsi nez jednotky mensence:
  // ubira se pres desitku, vysledek zustava kladny a dvojciferny.
  const jednotkyA = nahoda.cele(1, 5);
  const desitkyA = nahoda.cele(4, 9);
  const a = desitkyA * 10 + jednotkyA;
  let b: number;
  if (dvojciferny) {
    const desitkyB = nahoda.cele(1, Math.min(4, desitkyA - 2));
    const jednotkyB = nahoda.cele(jednotkyA + 1, 9);
    b = desitkyB * 10 + jednotkyB;
  } else {
    b = nahoda.cele(jednotkyA + 1, 9);
  }
  const doplnek = jednotkyA;
  const zbytek = b - doplnek;
  const vysledek = a - b;
  const kontext = nahoda.vyber(KONTEXTY);
  return cislo(nahoda, Z('mestD-zpet', 'mestecko-prechod-do-sta',
    zapis ? 'zadani.mestD.zpet.zapis' : `zadani.mestD.zpet.${kontext}`,
    'mestD.zpet', 'vysvetleni.mestD.zpet'),
  { a, b, doplnek, zbytek, vysledek }, osaKolem(a, 'zpet'),
  { operace: 'minus', a, b, vysledek }, 100,
  [vysledek + 10, a - 10, b]);
}

function zpetUloha(nahoda: Nahoda, slot: number): Uloha {
  const dvojciferny = slot % 2 === 1;
  const zapis = slot === 3 || slot === 4;
  return prechodZpetUloha(nahoda, dvojciferny, zapis);
}

// --- 3. Pisemne pod sebou bez prechodu (plus i minus) ----------------

function pisemneUloha(nahoda: Nahoda, slot: number): Uloha {
  const plus = slot % 2 === 0;
  const zapis = slot < 4;
  let a: number;
  let b: number;
  if (plus) {
    const desitkyA = nahoda.cele(2, 6);
    const desitkyB = nahoda.cele(1, 9 - desitkyA);
    const jednotkyA = nahoda.cele(1, 7);
    const jednotkyB = nahoda.cele(1, 9 - jednotkyA);
    a = desitkyA * 10 + jednotkyA;
    b = desitkyB * 10 + jednotkyB;
  } else {
    const desitkyA = nahoda.cele(4, 9);
    const desitkyB = nahoda.cele(1, desitkyA - 1);
    const jednotkyA = nahoda.cele(2, 9);
    const jednotkyB = nahoda.cele(1, jednotkyA);
    a = desitkyA * 10 + jednotkyA;
    b = desitkyB * 10 + jednotkyB;
  }
  const vysledek = plus ? a + b : a - b;
  const parametry = {
    a, b, vysledek,
    da: Math.floor(a / 10), db: Math.floor(b / 10),
    ja: a % 10, jb: b % 10,
    dvysledek: Math.floor(vysledek / 10), jvysledek: vysledek % 10,
  };
  return cislo(nahoda, Z('mestD-pisemne', 'mestecko-pisemne-bez-prechodu',
    zapis
      ? (plus ? 'zadani.mestD.pisemne.plus' : 'zadani.mestD.pisemne.minus')
      : (plus ? 'zadani.mestD.pisemne.pribehPlus' : 'zadani.mestD.pisemne.pribehMinus'),
    plus ? 'mestD.pisemnePlus' : 'mestD.pisemneMinus',
    plus ? 'vysvetleni.mestD.pisemne.plus' : 'vysvetleni.mestD.pisemne.minus'),
  parametry,
  { typ: 'pisemne', a, b, operace: plus ? 'plus' : 'minus' },
  { operace: plus ? 'plus' : 'minus', a, b, vysledek }, 100,
  [vysledek + 10, vysledek - 10, plus ? Math.abs(a - b) : b]);
}

export const MISE_MESTECKA_DOPLNENI: MiseDefinice[] = [
  mise('pres-desitku-do-sta-tam', 128, ['mestecko-prechod-do-sta'], 600, tamUloha),
  mise('pres-desitku-do-sta-zpet', 129, ['mestecko-prechod-do-sta'], 600, zpetUloha),
  mise('pisemne-pod-sebou', 130, ['mestecko-pisemne-bez-prechodu'], 800, pisemneUloha),
];
