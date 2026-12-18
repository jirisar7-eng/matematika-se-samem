import type { DovednostDefinice } from '../../mise/typy.ts';

// Dovednosti Samovy vypravy (4. trida). Razeni: velka cisla ve
// dvou krocich (10 000 -> 1 000 000), pisemne nasobeni a deleni,
// zaokrouhlovani a odhady, penize, zlomky, jednotky, obvod a obsah,
// tabulky a grafy, rimske cislice, geometrie, zaporna cisla,
// rovnice a prumer, slovni ulohy. Zdroj razani: Didaktis
// Matematika pro zivot 4 castecne overene z ukazek nakladatele
// (zlomky, trojuhelnikova nerovnost), jinak nahradni zdroj
// Matyskova matematika 4. rocnik a RVP ZV (kapitola 02 v Notionu);
// SK podle 2. cyklu (4.-5. rocnik). Nazvy jsou lokalizovane klice
// pro rodice; dite vidi pribeh mise.
const D = (id: string, nazevKlic: string): DovednostDefinice => ({
  id, svetId: 'samova-vyprava', rocnik: 4, nazevKlic,
});

export const DOVEDNOSTI_VYPRAVY: DovednostDefinice[] = [
  D('vyprava-opakovani', 'dovednostVypravaOpakovani'),
  D('vyprava-cisla-10000', 'dovednostVypravaCisla10000'),
  D('vyprava-pocitani-10000', 'dovednostVypravaPocitani10000'),
  D('vyprava-nuly', 'dovednostVypravaNuly'),
  D('vyprava-pisemne-nasobeni', 'dovednostVypravaPisemneNasobeni'),
  D('vyprava-pisemne-deleni', 'dovednostVypravaPisemneDeleni'),
  D('vyprava-deleni-zbytek', 'dovednostVypravaDeleniZbytek'),
  D('vyprava-zaokrouhlovani-odhad', 'dovednostVypravaZaokrouhlovani'),
  D('vyprava-cisla-milion', 'dovednostVypravaCislaMilion'),
  D('vyprava-porovnavani-velkych', 'dovednostVypravaPorovnavani'),
  D('vyprava-pocitani-milion', 'dovednostVypravaPocitaniMilion'),
  D('vyprava-penize', 'dovednostVypravaPenize'),
  D('vyprava-zlomky-cast', 'dovednostVypravaZlomkyCast'),
  D('vyprava-zlomky-porovnani', 'dovednostVypravaZlomkyPorovnani'),
  D('vyprava-zlomky-scitani', 'dovednostVypravaZlomkyScitani'),
  D('vyprava-jednotky', 'dovednostVypravaJednotky'),
  D('vyprava-obvod', 'dovednostVypravaObvod'),
  D('vyprava-obsah', 'dovednostVypravaObsah'),
  D('vyprava-tabulky', 'dovednostVypravaTabulky'),
  D('vyprava-grafy', 'dovednostVypravaGrafy'),
  D('vyprava-rimske', 'dovednostVypravaRimske'),
  D('vyprava-uhly-primky', 'dovednostVypravaUhlyPrimky'),
  D('vyprava-soumernost-trojuhelnik', 'dovednostVypravaSoumernost'),
  D('vyprava-zaporna', 'dovednostVypravaZaporna'),
  D('vyprava-rovnice-prumer', 'dovednostVypravaRovnicePrumer'),
  D('vyprava-slovni', 'dovednostVypravaSlovni'),
  // Doplneni (mise-doplneni.ts): procenta propedeuticky,
  // kombinovane operace, konstrukce ve siti, logika,
  // pravdepodobnost propedeuticky, prostorova geometrie.
  D('vyprava-procenta', 'dovednostVypravaProcenta'),
  D('vyprava-kombinovane-operace', 'dovednostVypravaKombinovaneOperace'),
  D('vyprava-konstrukce-sit', 'dovednostVypravaKonstrukceSit'),
  D('vyprava-logika', 'dovednostVypravaLogika'),
  D('vyprava-pravdepodobnost', 'dovednostVypravaPravdepodobnost'),
  D('vyprava-prostorova-geometrie', 'dovednostVypravaProstorovaGeometrie'),
];
