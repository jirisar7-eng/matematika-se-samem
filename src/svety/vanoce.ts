import type { Jazyk, Rocnik } from '../jadro/typy.ts';
import {
  miseProSvet, registrujMisi, type MiseDefinice, type Uloha,
} from '../mise/typy.ts';
import type { Seed } from '../mise/nahoda.ts';

// Vanocni procvicovani (Jiri 21. 12. 2026): deti maji vanocni
// prazdniny, tak si v klidu zopakuji ucivo zari az listopad.
// Pro kazdy rocnik tri mise (zari, rijen, listopad) skladane
// z overenych sablon prvnich misi rocniku podle poradi uciva
// v knize projektu; zadne nove neoverene priklady, vysledek
// az po odpovedi a michani pozic resi centralni registr.
const SCENA_ROCNIKU: Record<Rocnik, string> = {
  1: 'samuv-les', 2: 'mestecko-obchod', 3: 'samova-dilna',
  4: 'samova-vyprava', 5: 'kuchyne-laborator',
};
// Podily poradi misi rocniku pro zari / rijen / listopad.
const MESICE: Array<[number, number]> = [[0, 0.18], [0.18, 0.34], [0.34, 0.5]];
const POCET_ULOH = 7;

function zdrojoveMise(rocnik: Rocnik, mesic: number): MiseDefinice[] {
  const vse = miseProSvet(SCENA_ROCNIKU[rocnik])
    .filter((m) => !m.id.startsWith('plus-minus-') && !m.id.startsWith('vanoce-'));
  const [od, doPodil] = MESICE[mesic];
  const vybrane = vse.slice(Math.floor(vse.length * od), Math.max(Math.floor(vse.length * od) + 2, Math.ceil(vse.length * doPodil)));
  return vybrane.length > 0 ? vybrane : vse.slice(0, 2);
}

function podpis(u: Uloha): string {
  return `${u.zadaniKlic}|${JSON.stringify(u.parametry)}`;
}

function generujVanocni(rocnik: Rocnik, mesic: number, seed: Seed, jazyk?: Jazyk): Uloha[] {
  const zdroje = zdrojoveMise(rocnik, mesic);
  const ulohy: Uloha[] = [];
  const videne = new Set<string>();
  for (let kolo = 0; ulohy.length < POCET_ULOH && kolo < 60; kolo++) {
    for (const zdroj of zdroje) {
      if (ulohy.length >= POCET_ULOH) break;
      const kandidati = zdroj.generuj(`${seed}|vanoce|${kolo}|${zdroj.id}`, jazyk);
      const uloha = kandidati.find((u) => !videne.has(podpis(u)));
      if (!uloha) continue;
      videne.add(podpis(uloha));
      ulohy.push({ ...uloha, id: `vanoce-${rocnik}-${mesic + 1}-${ulohy.length + 1}` });
    }
  }
  return ulohy;
}

export function registrujVanoce(): void {
  ([1, 2, 3, 4, 5] as Rocnik[]).forEach((rocnik) => {
    MESICE.forEach((_, mesic) => {
      const dovednosti = [...new Set(
        zdrojoveMise(rocnik, mesic).flatMap((m) => m.dovednostIds))];
      registrujMisi({
        id: `vanoce-${rocnik}-${mesic + 1}`,
        svetId: `vanoce-${rocnik}`,
        poradi: 1000 + rocnik * 10 + mesic + 1,
        dovednostIds: dovednosti,
        nazevKlic: `vanoce${mesic + 1}Nazev`,
        pribehKlic: `vanoce${mesic + 1}Pribeh`,
        cilKlic: 'vanoceCil',
        pocetKroku: POCET_ULOH,
        odmenaId: `nalepka-vanoce-${rocnik}-${mesic + 1}`,
        pocetVariaci: 500,
        generuj: (seed, jazyk) => generujVanocni(rocnik, mesic, seed, jazyk),
        generujUkazku: (seed, jazyk) => generujVanocni(rocnik, mesic, `${seed}|ukazka`, jazyk)[0],
      });
    });
  });
}
