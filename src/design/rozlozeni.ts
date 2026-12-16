// Tabletove rozlozeni: od sirky 768 px se obsah roztahne a seznamy
// jdou do dvou sloupcu, na mobilu zustava jeden klidny sloupec.
export const SIRKA_TABLETU = 768;

export function jeTablet(sirka: number): boolean {
  return sirka >= SIRKA_TABLETU;
}

export function maxSirkaObsahu(sirka: number): number {
  return jeTablet(sirka) ? 1024 : 720;
}

// Sirka polozky mrizky: na tabletu polovina (dva sloupce), jinak cela.
export function sirkaPolozky(sirka: number): '100%' | '48%' {
  return jeTablet(sirka) ? '48%' : '100%';
}
