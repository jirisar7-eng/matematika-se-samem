import type { Rocnik } from '../jadro/typy.ts';
import type { Seed } from './nahoda.ts';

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
export type PredmetDruh = 'jablko' | 'houba' | 'list' | 'siska' | 'zalud' | 'kvet';
export type TvarDruh = 'kruh' | 'ctverec' | 'trojuhelnik' | 'obdelnik';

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
  | { typ: 'zadny' };

export interface Moznost {
  id: string;
  // Prave jedna z hodnot: cislo, klic textu, nebo tvar.
  hodnota?: number;
  textKlic?: string;
  tvar?: TvarDruh;
}

// Strojove overitelny popis ulohy: testy z nej prepocitaji spravnou
// odpoved nezavisle na generatoru a zkontroluji pocet predmetu.
export interface KontrolaUlohy {
  operace: 'pocet' | 'plus' | 'minus' | 'porovnani' | 'rozklad' | 'tvar';
  a: number;
  b: number;
  vysledek: number;
  // Jen pro tvarove ulohy: hledany tvar.
  tvar?: TvarDruh;
}

export interface Uloha {
  id: string;
  dovednostId: string;
  zadaniKlic: string;
  parametry: Record<string, number>;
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
  generuj: (seed: Seed) => Uloha[];
  // Ukazkova uloha, kterou Sam vyresi pred ditetem (stejna sablona).
  generujUkazku: (seed: Seed) => Uloha;
}

const registrMisi = new Map<string, MiseDefinice>();
const registrDovednosti = new Map<string, DovednostDefinice>();

export function registrujMisi(mise: MiseDefinice): void {
  registrMisi.set(mise.id, mise);
}

export function registrujDovednost(dovednost: DovednostDefinice): void {
  registrDovednosti.set(dovednost.id, dovednost);
}

export function vsechnyMise(): MiseDefinice[] {
  return [...registrMisi.values()].sort((a, b) => a.poradi - b.poradi);
}

export function miseProSvet(svetId: string): MiseDefinice[] {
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
