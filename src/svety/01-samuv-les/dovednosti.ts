import type { DovednostDefinice } from '../../mise/typy.ts';

// Dovednosti Samova lesa (1. trida). Nazvy jsou lokalizovane klice
// do src/lokalizace (auditni nalez V6): rodic vidi slovni nazev
// a stav, nikdy syrove ID ani enum. Dite vidi jen pribeh mise.
export const DOVEDNOSTI_LESA: DovednostDefinice[] = [
  { id: 'les-pocitani-do-5', svetId: 'samuv-les', rocnik: 1, nazevKlic: 'dovednostPocitaniDo5' },
  { id: 'les-pocitani-do-10-a-nula', svetId: 'samuv-les', rocnik: 1, nazevKlic: 'dovednostPocitaniDo10ANula' },
  { id: 'les-porovnavani-do-10', svetId: 'samuv-les', rocnik: 1, nazevKlic: 'dovednostPorovnavaniDo10' },
  { id: 'les-rozklad-do-10', svetId: 'samuv-les', rocnik: 1, nazevKlic: 'dovednostRozkladDo10' },
  { id: 'les-scitani-do-10', svetId: 'samuv-les', rocnik: 1, nazevKlic: 'dovednostScitaniDo10' },
  { id: 'les-odcitani-do-10', svetId: 'samuv-les', rocnik: 1, nazevKlic: 'dovednostOdcitaniDo10' },
  { id: 'les-cisla-do-20', svetId: 'samuv-les', rocnik: 1, nazevKlic: 'dovednostCislaDo20' },
  { id: 'les-tvary', svetId: 'samuv-les', rocnik: 1, nazevKlic: 'dovednostTvary' },
  { id: 'les-orientace-poradi', svetId: 'samuv-les', rocnik: 1, nazevKlic: 'dovednostOrientacePoradi' },
  { id: 'les-ciselna-rada-sousede', svetId: 'samuv-les', rocnik: 1, nazevKlic: 'dovednostCiselnaRadaSousede' },
  { id: 'les-znamenka-porovnavani', svetId: 'samuv-les', rocnik: 1, nazevKlic: 'dovednostZnamenkaPorovnavani' },
  { id: 'les-chybejici-cislo', svetId: 'samuv-les', rocnik: 1, nazevKlic: 'dovednostChybejiciCislo' },
  { id: 'les-penize-do-20', svetId: 'samuv-les', rocnik: 1, nazevKlic: 'dovednostPenizeDo20' },
  { id: 'les-den-tyden-hodiny', svetId: 'samuv-les', rocnik: 1, nazevKlic: 'dovednostDenTydenHodiny' },
  { id: 'les-mereni-trideni-data', svetId: 'samuv-les', rocnik: 1, nazevKlic: 'dovednostMereniTrideniData' },
  { id: 'les-telesa-vzory', svetId: 'samuv-les', rocnik: 1, nazevKlic: 'dovednostTelesaVzory' },
];
