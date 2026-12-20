import type { Jazyk, Rocnik } from '../jadro/typy.ts';
import { SVETY } from '../svety/svety.ts';
import { Nahoda, type Seed } from './nahoda.ts';

// Ramec misi a dovednosti. Ulohy vznikaji z overenych sablon
// s deterministickym seedem (viz nahoda.ts a distraktory.ts),
// nikdy volnou AI generaci. Texty misi jsou lokalizovane klice
// do obsahovych textu sveta (CZ/SK samostatne), ne syrove retezce.
export interface DovednostDefinice {
  id: string;
  svetId: string;
  rocnik: Rocnik;
  // Klic do lokalizace nazvu dovednosti pro rodice; dite vidi hru, ne ucivo.
  nazevKlic: string;
}

// Predmety kreslene kodem; pocet vykreslenych kusu vzdy presne
// odpovida zadani (inventura poctu je v testech).
export type PredmetDruh =
  | 'jablko' | 'houba' | 'list' | 'siska' | 'zalud' | 'kvet'
  | 'rohlik' | 'balonek' | 'kostka' | 'mince' | 'auticko' | 'kniha'
  | 'sroubek' | 'prkno' | 'hrebik';
export type TvarDruh = 'kruh' | 'ctverec' | 'trojuhelnik' | 'obdelnik';
// Druhy car a teles (2. trida): kreslene kodem, nazev je textovy klic.
export type CaraDruh = 'prima' | 'krivka' | 'lomena' | 'usecka' | 'poloprima';
export type TelesoDruh = 'krychle' | 'jehlan' | 'kuzel' | 'koule' | 'valec';

export interface VizualniSkupina {
  predmet: PredmetDruh;
  pocet: number;
  // Kolik kusu je preskrtnutych (ubirani); stale se kresli, jen jinak.
  preskrtnuto?: number;
  // Druha barva skupiny (rozklad cisla na dve casti).
  jinaBarva?: boolean;
}

export type Vizual =
  | { typ: 'skupiny'; skupiny: VizualniSkupina[] }
  | { typ: 'tvary'; tvary: TvarDruh[] }
  // Desitkove svazky a jednotky: pocet presne = desitky*10 + jednotky.
  // U scitani/odcitani se kresli obe cisla ze zadani zvlast
  // (druhe + operace), nikdy jen vysledek (Jiri 20. 12. 2026:
  // 45 + 33 musi ukazat 45 a 33, ne 78).
  | {
      typ: 'desitky'; desitky: number; jednotky: number;
      druhe?: { desitky: number; jednotky: number };
      operace?: 'plus' | 'minus';
    }
  // Ciselna osa min..max po kroku; oznacene = zvyraznene hodnoty.
  | { typ: 'osa'; min: number; max: number; krok: number; oznacene: number[] }
  // Stavba z krychli: vysky sloupcu, soucet = pocet krychli.
  | { typ: 'stavba'; sloupce: number[] }
  | { typ: 'cary'; cary: CaraDruh[]; body?: number }
  | { typ: 'hodiny'; hodina: number; minuta: number }
  // Usecky: delky v cm, kreslene ve stejnem meritku.
  | { typ: 'usecky'; delky: number[]; popisky?: boolean }
  // Ctvercova sit s cestou: kroky 'R' vpravo, 'L' vlevo, 'D' dolu, 'U' nahoru.
  | { typ: 'sit'; sirka: number; vyska: number; start: [number, number]; kroky: string }
  // Mince s hodnotami (CZ koruny / SK centy podle lokalizace textu).
  | { typ: 'mince'; hodnoty: number[] }
  // Cast celku: celkem dilku, z toho zvyrazneno.
  | { typ: 'cast'; celkem: number; zvyrazneno: number }
  | { typ: 'telesa'; telesa: TelesoDruh[] }
  // Dilna (3. trida): stovkove desky, desitkove svazky a jednotky;
  // pocet presne = tisice*1000 + stovky*100 + desitky*10 + jednotky
  // (tisice jen ve slovenskem rozsireni do 10 000).
  | { typ: 'stovky'; tisice?: number; stovky: number; desitky: number; jednotky: number }
  // Pisemne scitani/odcitani pod sebou (cisla presne ze zadani).
  | { typ: 'pisemne'; a: number; b: number; operace: 'plus' | 'minus' }
  // Obdelnik s delkami stran (obvod); jednotka popisku (cm/m).
  | { typ: 'obvod'; sirka: number; vyska: number; jednotka?: string }
  // Plocha ve ctvercove siti: sirka*vyska jednotkovych ctvercu.
  | { typ: 'plocha'; sirka: number; vyska: number; jednotka?: string }
  // Vyprava (4. trida): velke cislo po radech (cislice presne),
  // pisemne nasobeni/deleni pod sebou bez vysledku,
  // dva zlomky jako pruhy (dilky presne), tabulka a sloupcovy graf
  // (hodnoty presne), teplomer se zapornymi teplotami, uhly ve
  // stupnich, dvojice primek, osova soumernost ve ctvercove siti
  // (vybarvene bunky vlevo od osy) a strany trojuhelnika v meritku.
  | { typ: 'velkeCislo'; hodnota: number }
  | { typ: 'pisemneNasobeni'; a: number; b: number }
  | { typ: 'pisemneDeleni'; a: number; b: number }
  | { typ: 'zlomkyDva'; a: number; b: number; c: number; d: number }
  // Tabulka: hodnoty presne podle zadani; 0 = hledana hodnota,
  // vykresli se jako otaznik (skutecne hodnoty jsou kladne).
  | { typ: 'tabulka'; hodnoty: number[] }
  | { typ: 'graf'; hodnoty: number[] }
  // skrytPopisek: u cteni teploty se cislo u teplomeru nekresli
  // (jen '? °C'), jinak by prozradilo odpoved. Bez priznaku se
  // popisek kresli jako driv (zpetna kompatibilita).
  | { typ: 'teplomer'; teplota: number; min: number; max: number; skrytPopisek?: boolean }
  | { typ: 'uhly'; uhly: number[] }
  | { typ: 'primky'; druh: 'rovnobezky' | 'kolmice' | 'ruzne' }
  | { typ: 'soumernost'; sirka: number; vyska: number; bunky: Array<[number, number]> }
  // skrytaStrana: index strany, jejiz delka je hledana; popisek
  // se kresli jako '? cm', ne skutecna hodnota.
  | { typ: 'trojuhelnikStrany'; strany: [number, number, number]; skrytaStrana?: number }
  | { typ: 'rimske'; zapis: string }
  // Kuchyne a laborator (5. trida): desetinne cislo jako cele ctverce
  // a jeden ctverec rozdeleny na desetiny (10 pruhu) nebo setiny
  // (10x10); vybarvenych dilku presne podle hodnoty v setinach.
  // mista = pocet desetinnym mist zapisu (1 desetiny, 2 setiny).
  | { typ: 'desetinne'; setiny: number; mista: 1 | 2 }
  | { typ: 'desetinneDva'; aSetiny: number; bSetiny: number; mista: 1 | 2 }
  // Desetinna osa mezi dvema celymi cisly (v setinach), znacka presne.
  | { typ: 'desetinneOsa'; minSetiny: number; maxSetiny: number; hodnotaSetiny: number }
  // Carovy graf: body a spojnice, hodnoty presne podle zadani.
  | { typ: 'carovyGraf'; hodnoty: number[] }
  // Souradnicova sit: bod [x, y] v siti sirka x vyska, osy od nuly.
  | { typ: 'souradnice'; sirka: number; vyska: number; x: number; y: number }
  // Kruh (vyplneny) a kruznice (jen obvod) s polomerem v cm.
  // skrytPopisek: polomer je hledany, popisek je jen '? cm'.
  | { typ: 'kruh'; polomer: number; druh: 'kruh' | 'kruznice'; skrytPopisek?: boolean }
  // Sit kvadru: sest sten s rozmery a x b x c (propedeuticky povrch).
  | { typ: 'kvadrSit'; a: number; b: number; c: number }
  // Trojuhelnik s uhly ve stupnich; 0 = hledany uhel (otaznik).
  | { typ: 'trojuhelnikUhly'; uhly: [number, number, number] }
  // Kalendarni tyden: zvyraznenych dnu z celkem dnu.
  | { typ: 'kalendar'; celkem: number; zvyrazneno: number }
  | { typ: 'zadny' };

export interface Moznost {
  id: string;
  // Prave jedna z hodnot: cislo, klic textu, nebo tvar.
  hodnota?: number;
  textKlic?: string;
  // Parametry pro textKlic moznosti (napr. castka, cas, smer).
  parametry?: Record<string, number | string>;
  tvar?: TvarDruh;
  cara?: CaraDruh;
  teleso?: TelesoDruh;
  // Syrovy popisek, kdyz ho nejde slozit z cisla ani klice
  // (rimske cislice); jinak se nepouziva.
  popisek?: string;
}

// Strojove overitelny popis ulohy: testy z nej prepocitaji spravnou
// odpoved nezavisle na generatoru a zkontroluji pocet predmetu.
export interface KontrolaUlohy {
  operace:
    | 'pocet' | 'plus' | 'minus' | 'porovnani' | 'rozklad' | 'tvar'
    | 'krat' | 'deleno' | 'cast' | 'zaokrouhleni' | 'zavorky'
    | 'geometrie' | 'cas' | 'delka' | 'sit' | 'mince' | 'logika'
    | 'zbytek' | 'jednotky' | 'obvod' | 'plocha'
    | 'zlomek' | 'data' | 'rimske' | 'zaporne' | 'prumer'
    | 'desetinne' | 'finance' | 'plusMinus';
  a: number;
  b: number;
  // Treti vstup (zavorky, cas, sit); vyznam podle operace v testech.
  c?: number;
  vysledek: number;
  // Jen pro tvarove ulohy: hledany tvar.
  tvar?: TvarDruh;
  cara?: CaraDruh;
  teleso?: TelesoDruh;
  // Syrovy popisek, kdyz ho nejde slozit z cisla ani klice
  // (rimske cislice); jinak se nepouziva.
  popisek?: string;
}

export interface Uloha {
  id: string;
  dovednostId: string;
  zadaniKlic: string;
  parametry: Record<string, number | string>;
  vizual: Vizual;
  moznosti: Moznost[];
  spravnaId: string;
  // Napoveda ve 3 krocich: postrceni -> jina cesta -> spolecne dopocitani.
  napovedyKlice: [string, string, string];
  vysvetleniKlic: string;
  kontrola: KontrolaUlohy;
}

export interface MiseDefinice {
  id: string;
  svetId: string;
  poradi: number;
  dovednostIds: string[];
  // Klice do obsahovych textu sveta (nazev pro dite, pribeh, cil pro rodice).
  nazevKlic: string;
  pribehKlic: string;
  cilKlic: string;
  // Pocet uloh po uvodni ukazce (4-7).
  pocetKroku: number;
  // Odmena do sbirky po dokonceni (nalepka, zadna herni mena ani loot boxy).
  odmenaId: string;
  // Odhad poctu ruznych variaci sablony (desitky a vic).
  pocetVariaci: number;
  // Jazyk muze rozsirit obor (SK 1. cyklus do 10 000); svety 1-2 ho
  // ignoruji, vychozi je cestina.
  generuj: (seed: Seed, jazyk?: Jazyk) => Uloha[];
  // Ukazkova uloha, kterou Sam vyresi pred ditetem (stejna sablona).
  generujUkazku: (seed: Seed, jazyk?: Jazyk) => Uloha;
}

const registrMisi = new Map<string, MiseDefinice>();
const registrDovednosti = new Map<string, DovednostDefinice>();

// Moznosti se michaji centralne pro vsechny mise: spravna odpoved
// nesmi byt predvidatelne vpravo ani na pevne pozici (znamenka
// < = > mela pevne poradi; Jiri 20. 12. 2026). Seed drzi stejne
// poradi pri pokracovani rozehrane mise.
function zamichejMoznosti(uloha: Uloha, seed: Seed, miseId: string, index: number): Uloha {
  const nahoda = new Nahoda(`${seed}|${miseId}|${index}|${uloha.id}|moznosti`);
  return { ...uloha, moznosti: nahoda.zamichej(uloha.moznosti) };
}

export function registrujMisi(mise: MiseDefinice): void {
  registrMisi.set(mise.id, {
    ...mise,
    generuj: (seed, jazyk) => mise.generuj(seed, jazyk)
      .map((uloha, index) => zamichejMoznosti(uloha, seed, mise.id, index)),
    // Ukazka nesmi prozradit odpoved na nasledujici ulohu: stejny
    // text zadani i cisla jako nektera uloha sady (i kdyz se lisi
    // obrazkem, napr. stavba z krychli se stejnym poctem) se
    // pregeneruje jinym seedem (Jiri 20. 12. 2026).
    generujUkazku: (seed, jazyk) => {
      const textyUloh = new Set(mise.generuj(seed, jazyk).map(
        (u) => `${u.zadaniKlic}|${JSON.stringify(u.parametry)}`));
      let ukazka = mise.generujUkazku(seed, jazyk);
      for (let pokus = 1; pokus <= 50
        && textyUloh.has(`${ukazka.zadaniKlic}|${JSON.stringify(ukazka.parametry)}`);
        pokus++) {
        ukazka = mise.generujUkazku(`${seed}|ukazka-${pokus}`, jazyk);
      }
      return zamichejMoznosti(ukazka, seed, mise.id, -1);
    },
  });
}

export function registrujDovednost(dovednost: DovednostDefinice): void {
  registrDovednosti.set(dovednost.id, dovednost);
}

export function vsechnyMise(): MiseDefinice[] {
  return [...registrMisi.values()].sort((a, b) => a.poradi - b.poradi);
}

export function miseProSvet(svetId: string): MiseDefinice[] {
  // Puvodni id sveta rocniku vraci mise vsech jeho dilcich svetu.
  const dilci = SVETY.filter((s) => s.scenaId === svetId).map((s) => s.id);
  if (dilci.length > 0 && !SVETY.some((s) => s.id === svetId)) {
    return vsechnyMise().filter((m) => dilci.includes(m.svetId));
  }
  return vsechnyMise().filter((m) => m.svetId === svetId);
}

export function misePodleId(id: string): MiseDefinice | undefined {
  return registrMisi.get(id);
}

export function pocetRegistrovanychMisi(): number {
  return registrMisi.size;
}

export function vsechnyDovednosti(): DovednostDefinice[] {
  return [...registrDovednosti.values()];
}

export function dovednostPodleId(id: string): DovednostDefinice | undefined {
  return registrDovednosti.get(id);
}
