import type { DovednostDefinice } from '../../mise/typy.ts';

// Dovednosti Samova mestecka a obchodu (2. trida) v poradi uciva
// podle Didaktis Matematika pro zivot 2, 1. dil; nasobeni a deleni
// na zaver podle nahradniho zdroje Matyskova matematika
// (vyvozeni 2, 3, 1, 0, 4, 5, 10, 6-9, vzdy i cast celku).
// Nazvy jsou lokalizovane klice pro rodice; dite vidi pribeh mise.
const D = (id: string, nazevKlic: string): DovednostDefinice => ({
  id, svetId: 'mestecko-obchod', rocnik: 2, nazevKlic,
});

export const DOVEDNOSTI_MESTECKA: DovednostDefinice[] = [
  D('mestecko-opakovani', 'dovednostMesteckoOpakovani'),
  D('mestecko-prechod-desitky', 'dovednostPrechodDesitky'),
  D('mestecko-stavby-krychli', 'dovednostStavbyKrychli'),
  D('mestecko-zavorky', 'dovednostZavorky'),
  D('mestecko-cary-primka-bod', 'dovednostCaryPrimkaBod'),
  D('mestecko-cisla-do-100', 'dovednostCislaDo100'),
  D('mestecko-zaokrouhlovani', 'dovednostZaokrouhlovani'),
  D('mestecko-desitky-do-100', 'dovednostDesitkyDo100'),
  D('mestecko-jednotky-casu', 'dovednostJednotkyCasu'),
  D('mestecko-usecky', 'dovednostUsecky'),
  D('mestecko-ctvercova-sit', 'dovednostCtvercovaSit'),
  D('mestecko-do-100-bez-prechodu', 'dovednostDo100BezPrechodu'),
  D('mestecko-dvojciferna-bez-prechodu', 'dovednostDvojcifernaBezPrechodu'),
  D('mestecko-mince', 'dovednostMince'),
  D('mestecko-telesa', 'dovednostTelesa'),
  D('mestecko-logika-zebry', 'dovednostLogikaZebry'),
  D('mestecko-nasobeni-2-3', 'dovednostNasobeni23'),
  D('mestecko-nasobeni-1-0', 'dovednostNasobeni10'),
  D('mestecko-nasobeni-4-5-10', 'dovednostNasobeni4510'),
  D('mestecko-nasobeni-6-9', 'dovednostNasobeni69'),
  D('mestecko-cast-celku', 'dovednostCastCelku'),
  D('mestecko-prechod-do-sta', 'dovednostPrechodDoSta'),
  D('mestecko-pisemne-bez-prechodu', 'dovednostPisemneBezPrechodu'),
];
