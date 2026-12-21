import type { Rocnik } from '../jadro/typy.ts';
import type { DovednostDefinice, MiseDefinice } from '../mise/typy.ts';

// Kazdy rocnik ma vice svetu (tematickych casti skolniho roku podle
// uciva, Jiri 17. 12. 2026). Dite vidi vsechny svety vsech rocniku bez
// PINu a muze zkoumat vyssi i opakovat nizsi; vlastni rocnik je jen
// doporuceny a zvyrazneny. Hranice svetu kopiruji hranice prvku scen,
// takze scena, odemykani minihry i pokrok (id misi a nalepek) zustavaji.
// scenaId = puvodni svet rocniku (scena a odemceni se pocitaji za nej).
export interface Svet {
  id: string;
  rocnik: Rocnik;
  nazevKlic: string;
  akcent: string;
  scenaId: string;
  // Poradi misi uvnitr rocniku (1-based), ktere do sveta patri.
  miseOd: number;
  miseDo: number;
}

export const SVETY: Svet[] = [
  // 1. trida: 19 misi ve trech svetech po 6 (prvky lesni sceny).
  { id: 'les-mytina', rocnik: 1, nazevKlic: 'svetLesMytina', akcent: '#3E9B4F', scenaId: 'samuv-les', miseOd: 1, miseDo: 6 },
  { id: 'les-spizirna', rocnik: 1, nazevKlic: 'svetLesSpizirna', akcent: '#5FA84C', scenaId: 'samuv-les', miseOd: 7, miseDo: 12 },
  { id: 'les-chaloupka', rocnik: 1, nazevKlic: 'svetLesChaloupka', akcent: '#2E7D5B', scenaId: 'samuv-les', miseOd: 13, miseDo: 19 },
  // 2. trida: 31 misi ve ctyrech svetech (budovy mestecka).
  { id: 'mestecko-brana', rocnik: 2, nazevKlic: 'svetMesteckoBrana', akcent: '#C6533B', scenaId: 'mestecko-obchod', miseOd: 1, miseDo: 6 },
  { id: 'mestecko-ulice', rocnik: 2, nazevKlic: 'svetMesteckoUlice', akcent: '#E08A2E', scenaId: 'mestecko-obchod', miseOd: 7, miseDo: 15 },
  { id: 'mestecko-obchudek', rocnik: 2, nazevKlic: 'svetMesteckoObchudek', akcent: '#C6536B', scenaId: 'mestecko-obchod', miseOd: 16, miseDo: 21 },
  { id: 'mestecko-oslava', rocnik: 2, nazevKlic: 'svetMesteckoOslava', akcent: '#B7791F', scenaId: 'mestecko-obchod', miseOd: 22, miseDo: 31 },
  // 3. trida: 34 misi ve trech svetech (prvky dilny).
  { id: 'dilna-ponk', rocnik: 3, nazevKlic: 'svetDilnaPonk', akcent: '#7A5FBF', scenaId: 'samova-dilna', miseOd: 1, miseDo: 12 },
  { id: 'dilna-tisic', rocnik: 3, nazevKlic: 'svetDilnaTisic', akcent: '#5B7FC6', scenaId: 'samova-dilna', miseOd: 13, miseDo: 22 },
  { id: 'dilna-zakazka', rocnik: 3, nazevKlic: 'svetDilnaZakazka', akcent: '#8A4FA3', scenaId: 'samova-dilna', miseOd: 23, miseDo: 34 },
  // 4. trida: 37 misi ve trech svetech (zastavky vypravy).
  { id: 'vyprava-zakladna', rocnik: 4, nazevKlic: 'svetVypravaZakladna', akcent: '#2E7FB8', scenaId: 'samova-vyprava', miseOd: 1, miseDo: 15 },
  { id: 'vyprava-cesta', rocnik: 4, nazevKlic: 'svetVypravaCesta', akcent: '#2E9B8F', scenaId: 'samova-vyprava', miseOd: 16, miseDo: 26 },
  { id: 'vyprava-vrchol', rocnik: 4, nazevKlic: 'svetVypravaVrchol', akcent: '#3B5FA6', scenaId: 'samova-vyprava', miseOd: 27, miseDo: 37 },
  // 5. trida: 37 misi ve ctyrech svetech (mista kuchyne a laboratore).
  { id: 'kuchyne-vaha', rocnik: 5, nazevKlic: 'svetKuchyneVaha', akcent: '#C6536B', scenaId: 'kuchyne-laborator', miseOd: 1, miseDo: 10 },
  { id: 'kuchyne-recept', rocnik: 5, nazevKlic: 'svetKuchyneRecept', akcent: '#D97742', scenaId: 'kuchyne-laborator', miseOd: 11, miseDo: 20 },
  { id: 'kuchyne-mereni', rocnik: 5, nazevKlic: 'svetKuchyneMereni', akcent: '#7A5FBF', scenaId: 'kuchyne-laborator', miseOd: 21, miseDo: 28 },
  { id: 'kuchyne-hostina', rocnik: 5, nazevKlic: 'svetKuchyneHostina', akcent: '#B7791F', scenaId: 'kuchyne-laborator', miseOd: 29, miseDo: 37 },
  // Vanocni procvicovani zari-listopad (Jiri 21. 12. 2026).
  { id: 'vanoce-1', rocnik: 1, nazevKlic: 'svetVanoce', akcent: '#B03A3A', scenaId: 'vanoce', miseOd: 1, miseDo: 3 },
  { id: 'vanoce-2', rocnik: 2, nazevKlic: 'svetVanoce', akcent: '#B03A3A', scenaId: 'vanoce', miseOd: 1, miseDo: 3 },
  { id: 'vanoce-3', rocnik: 3, nazevKlic: 'svetVanoce', akcent: '#B03A3A', scenaId: 'vanoce', miseOd: 1, miseDo: 3 },
  { id: 'vanoce-4', rocnik: 4, nazevKlic: 'svetVanoce', akcent: '#B03A3A', scenaId: 'vanoce', miseOd: 1, miseDo: 3 },
  { id: 'vanoce-5', rocnik: 5, nazevKlic: 'svetVanoce', akcent: '#B03A3A', scenaId: 'vanoce', miseOd: 1, miseDo: 3 },
];

export function svetPodleId(id: string): Svet | undefined {
  return SVETY.find((s) => s.id === id);
}

export function svetyProRocnik(rocnik: Rocnik): Svet[] {
  return SVETY.filter((s) => s.rocnik === rocnik);
}

// Svet podle poradi mise uvnitr rocniku (1-based).
export function svetIdProPoradi(rocnik: Rocnik, poradiVRocniku: number): string {
  const svet = SVETY.find(
    (s) => s.rocnik === rocnik && poradiVRocniku >= s.miseOd && poradiVRocniku <= s.miseDo,
  );
  if (!svet) throw new Error(`Chybi svet pro rocnik ${rocnik}, poradi ${poradiVRocniku}`);
  return svet.id;
}

// Dovednost patri do sveta prvni mise, ktera ji pouziva.
export function prirazDovednosti(
  dovednosti: DovednostDefinice[],
  mise: MiseDefinice[],
): DovednostDefinice[] {
  return dovednosti.map((d) => {
    const prvni = mise.find((m) => m.dovednostIds.includes(d.id));
    return prvni ? { ...d, svetId: prvni.svetId } : d;
  });
}
