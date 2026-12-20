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

// Adaptivni rozlozeni mise podle vysky okna (zpetna vazba z POCO
// 17. 12. 2026: na telefonu se muselo rolovat). Cil: zadani, vizual,
// odpovedi, napoveda i ukonceni videt najednou bez rolovani.
// Detsky text nikdy pod 17, dotykove cile nikdy pod 56; ScrollView
// zustava jen pojistka pro nejvetsi velikost textu a dlouhe zadani.
export interface RozlozeniMise {
  rezim: 'velmiKompaktni' | 'kompaktni' | 'stredni' | 'velke';
  odsazeni: number;
  mezera: number;
  nadpis: number;
  zadani: number;
  textDite: number;
  meritkoVizualu: number;
  vyskaOdpovedi: number;
  vyskaTlacitka: number;
  velikostSama: number;
}

export function rozlozeniMise(vyskaOkna: number): RozlozeniMise {
  if (vyskaOkna <= 660) {
    return { rezim: 'velmiKompaktni', odsazeni: 12, mezera: 8, nadpis: 22,
      zadani: 20, textDite: 17, meritkoVizualu: 0.7, vyskaOdpovedi: 56,
      vyskaTlacitka: 56, velikostSama: 140 };
  }
  if (vyskaOkna <= 780) {
    return { rezim: 'kompaktni', odsazeni: 16, mezera: 10, nadpis: 24,
      zadani: 22, textDite: 18, meritkoVizualu: 0.82, vyskaOdpovedi: 60,
      vyskaTlacitka: 56, velikostSama: 180 };
  }
  if (vyskaOkna <= 920) {
    return { rezim: 'stredni', odsazeni: 20, mezera: 14, nadpis: 27,
      zadani: 24, textDite: 19, meritkoVizualu: 0.92, vyskaOdpovedi: 66,
      vyskaTlacitka: 56, velikostSama: 220 };
  }
  return { rezim: 'velke', odsazeni: 24, mezera: 24, nadpis: 30,
    zadani: 26, textDite: 19, meritkoVizualu: 1, vyskaOdpovedi: 72,
    vyskaTlacitka: 56, velikostSama: 240 };
}

// Po spravne odpovedi mise sama pokracuje (zadne hledani tlacitka
// Dalsi pod okrajem obrazovky), ale dite musi stihnout vnimat uspech
// a precist vysvetleni: zakladni klidna prodleva, v klidnem rezimu
// delsi, u delsiho vysvetleni se primerene prodluzuje.
export function prodlevaPoSpravneOdpovedi(
  delkaVysvetleni: number, klidnyRezim: boolean,
): number {
  const zaklad = klidnyRezim ? 3400 : 2600;
  return Math.min(5200, zaklad + Math.max(0, delkaVysvetleni - 40) * 14);
}

// Kratke odpovedi (znamenka < = >, cisla, ano/ne, zlomky, casy)
// patri vzdy do jedne rady vedle sebe a stejne velke; lamani
// 2 + 1 pres celou sirku vypada divne (Jiri 20. 12. 2026).
// Dlouhe textove odpovedi zustavaji v mrizce po dvou.
export function odpovediVJedneRade(popisky: string[]): boolean {
  if (popisky.length === 0 || popisky.length > 4) return false;
  const limit = popisky.length <= 3 ? 8 : 5;
  return popisky.every((p) => p.trim().length > 0 && p.trim().length <= limit);
}
