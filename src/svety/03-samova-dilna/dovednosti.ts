import type { DovednostDefinice } from '../../mise/typy.ts';

// Dovednosti Samovy dilny (3. trida) v poradi uciva podle nahradniho
// zdroje Matyskova matematika 7. a 8. dil (obsahy Didaktis Matematika
// pro zivot 3 nejsou verejne overene, kapitola 02 v Notionu) a RVP;
// slovenske rozsireni do 10 000 podle 1. cyklu SK. Nazvy jsou
// lokalizovane klice pro rodice; dite vidi pribeh mise.
const D = (id: string, nazevKlic: string): DovednostDefinice => ({
  id, svetId: 'samova-dilna', rocnik: 3, nazevKlic,
});

export const DOVEDNOSTI_DILNY: DovednostDefinice[] = [
  D('dilna-opakovani', 'dovednostDilnaOpakovani'),
  D('dilna-pocitani-100', 'dovednostDilnaPocitani100'),
  D('dilna-penize', 'dovednostDilnaPenize'),
  D('dilna-pisemne', 'dovednostDilnaPisemne'),
  D('dilna-nasobilka-2-3', 'dovednostDilnaNasobilka23'),
  D('dilna-nasobilka-0-1-10', 'dovednostDilnaNasobilka0110'),
  D('dilna-nasobilka-4-5', 'dovednostDilnaNasobilka45'),
  D('dilna-nasobilka-6-7', 'dovednostDilnaNasobilka67'),
  D('dilna-nasobilka-8-9', 'dovednostDilnaNasobilka89'),
  D('dilna-nasobilka-cela', 'dovednostDilnaNasobilkaCela'),
  D('dilna-zavorky', 'dovednostDilnaZavorky'),
  D('dilna-cas-kalendar', 'dovednostDilnaCas'),
  D('dilna-zkouska', 'dovednostDilnaZkouska'),
  D('dilna-cisla-1000', 'dovednostDilnaCisla1000'),
  D('dilna-porovnavani', 'dovednostDilnaPorovnavani'),
  D('dilna-zaokrouhlovani', 'dovednostDilnaZaokrouhlovani'),
  D('dilna-pocitani-1000', 'dovednostDilnaPocitani1000'),
  D('dilna-nasobeni-rozklad', 'dovednostDilnaNasobeniRozklad'),
  D('dilna-deleni-rozklad', 'dovednostDilnaDeleniRozklad'),
  D('dilna-deleni-zbytek', 'dovednostDilnaZbytek'),
  D('dilna-jednotky-delky', 'dovednostDilnaDelka'),
  D('dilna-jednotky-hmotnost-objem', 'dovednostDilnaHmotnostObjem'),
  D('dilna-zlomky', 'dovednostDilnaZlomky'),
  D('dilna-obvod-plocha', 'dovednostDilnaObvod'),
  D('dilna-telesa-sit', 'dovednostDilnaTelesa'),
  D('dilna-slovni', 'dovednostDilnaSlovni'),
  // Doplneni (mise-doplneni.ts): vice cisel do 1 000, pisemne
  // nasobeni jednocifernym cinitelem, cary a primky v dilne.
  D('dilna-vice-cisel-1000', 'dovednostDilnaViceCisel1000'),
  D('dilna-pisemne-nasobeni', 'dovednostDilnaPisemneNasobeni'),
  D('dilna-geometrie-cary', 'dovednostDilnaGeometrieCary'),
];
