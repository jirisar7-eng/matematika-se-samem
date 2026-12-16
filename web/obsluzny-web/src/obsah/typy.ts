// Obsahové bloky s ID — připravené na editaci ze Synthesis Controlu.
export interface Blok { id: string; nadpis?: string; text?: string; seznam?: string[] }
export interface Stranka { slug: string; titulek: string; popis: string; bloki: Blok[] }
export interface Obsah {
  jazyk: 'cs' | 'sk'; nazev: string; motto: string;
  navigace: { slug: string; popisek: string }[];
  temaPopisek: string; navrhUpozorneni: string; paticka: string;
  stranky: Stranka[];
}
