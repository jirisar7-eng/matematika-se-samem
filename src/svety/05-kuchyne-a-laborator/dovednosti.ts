import type { DovednostDefinice } from '../../mise/typy.ts';

// Dovednosti Samovy kuchyne a laboratore (5. trida). Razeni podle
// RVP ZV (uzlovy bod konce 5. rocniku) a Matyskove matematiky
// 5. rocniku; Didaktis Matematika pro zivot 5 neexistuje
// (kapitola 02 v Notionu). SK podle 2. cyklu (4.-5. rocnik),
// eura a centy. Nazvy jsou lokalizovane klice pro rodice;
// dite vidi pribeh mise.
const D = (id: string, nazevKlic: string): DovednostDefinice => ({
  id, svetId: 'kuchyne-laborator', rocnik: 5, nazevKlic,
});

export const DOVEDNOSTI_KUCHYNE: DovednostDefinice[] = [
  D('kuchyne-opakovani', 'dovednostKuchyneOpakovani'),
  D('kuchyne-desetinne-cteni', 'dovednostKuchyneDesetinneCteni'),
  D('kuchyne-desetinne-porovnani', 'dovednostKuchyneDesetinnePorovnani'),
  D('kuchyne-desetinne-scitani-odcitani', 'dovednostKuchyneDesetinnePocitani'),
  D('kuchyne-desetinne-nuly', 'dovednostKuchyneDesetinneNuly'),
  D('kuchyne-zlomky-operace', 'dovednostKuchyneZlomkyOperace'),
  D('kuchyne-zlomky-cast', 'dovednostKuchyneZlomkyCast'),
  D('kuchyne-zlomky-desetinne', 'dovednostKuchyneZlomkyDesetinne'),
  D('kuchyne-deleni-dvojciferny', 'dovednostKuchyneDeleniDvojciferny'),
  D('kuchyne-velka-cisla', 'dovednostKuchyneVelkaCisla'),
  D('kuchyne-velka-pocitani', 'dovednostKuchyneVelkaPocitani'),
  D('kuchyne-data-tabulky', 'dovednostKuchyneTabulky'),
  D('kuchyne-data-grafy', 'dovednostKuchyneGrafy'),
  D('kuchyne-prumer', 'dovednostKuchynePrumer'),
  D('kuchyne-geometrie-trojuhelnik-uhly', 'dovednostKuchyneTrojuhelnikUhly'),
  D('kuchyne-geometrie-kruh', 'dovednostKuchyneKruh'),
  D('kuchyne-geometrie-souradnice', 'dovednostKuchyneSouradnice'),
  D('kuchyne-geometrie-povrch', 'dovednostKuchynePovrch'),
  D('kuchyne-jednotky', 'dovednostKuchyneJednotky'),
  D('kuchyne-finance-rozpocet', 'dovednostKuchyneRozpocet'),
  D('kuchyne-finance-ceny', 'dovednostKuchyneCeny'),
  D('kuchyne-finance-kurz', 'dovednostKuchyneKurz'),
  D('kuchyne-slovni', 'dovednostKuchyneSlovni'),
  // Doplneni (mise-doplneni.ts, mise 31-36): pravdepodobnost,
  // prima umernost, logika a kombinatorika, zaporna cisla
  // s nerovnostmi a rovnicemi, pisemne desetinna cisla
  // se zaokrouhlovanim a soumernost s konstrukci propedeuticky.
  D('kuchyne-pravdepodobnost', 'dovednostKuchynePravdepodobnost'),
  D('kuchyne-prima-umernost', 'dovednostKuchynePrimaUmernost'),
  D('kuchyne-logika-kombinatorika', 'dovednostKuchyneLogikaKombinatorika'),
  D('kuchyne-zaporna-nerovnosti-rovnice', 'dovednostKuchyneZapornaRovnice'),
  D('kuchyne-desetinne-pisemne-zaokrouhleni', 'dovednostKuchyneDesetinnePisemne'),
  D('kuchyne-soumernost-konstrukce', 'dovednostKuchyneSoumernostKonstrukce'),
];
