import type { Rocnik } from '../jadro/typy.ts';

// Ramec misi a dovednosti. Samotne ukoly se zamerne nevytvareji:
// cekaji na ucebnice a pracovni sesity jako hlavni inspiraci uciva.
export interface DovednostDefinice {
  id: string;
  svetId: string;
  rocnik: Rocnik;
  // Klic do lokalizace nazvu dovednosti pro rodice; dite vidi hru, ne ucivo.
  nazevKlic: string;
}

export interface MiseDefinice {
  id: string;
  svetId: string;
  dovednostIds: string[];
  // Pocet kroku mise po uvodni ukazce; obsah kroku doda az obsahovy balicek.
  pocetKroku: number;
}

const registr = new Map<string, MiseDefinice>();

export function registrujMisi(mise: MiseDefinice): void {
  registr.set(mise.id, mise);
}

export function vsechnyMise(): MiseDefinice[] {
  return [...registr.values()];
}

export function miseProSvet(svetId: string): MiseDefinice[] {
  return vsechnyMise().filter((m) => m.svetId === svetId);
}

// Registr je zamerne prazdny, dokud nevznikne obsah podle ucebnic.
export function pocetRegistrovanychMisi(): number {
  return registr.size;
}
