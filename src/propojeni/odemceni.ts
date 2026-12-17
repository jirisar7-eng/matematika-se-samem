import type { StavAplikace, UdalostOdemceni } from '../jadro/typy.ts';
import type { MiseDefinice } from '../mise/typy.ts';

// Propojeni pres ucet napric projekty se Samem (schvaleno 17. 12. 2026):
// opraveny prvek sceny (3 mise) odemkne tematickou minihru, cely svet
// velkou specialni minihru. Udalosti jdou do offline fronty profilu;
// synchronizace na server je zatim jen rozhrani, zadna data ven nejdou.
// Synchronizuje se jen odemceni a pokrok, nikdy PIN/hesla/tokeny.
export const PRVKY_SVETU: Record<string, string[]> = {
  'samuv-les': ['jablonova-mytina', 'lesni-spizirna', 'samova-chaloupka'],
  'mestecko-obchod': ['brana-z-lesa', 'dilna-stavitelu', 'ulice-sta-cisel', 'trznice-s-vezou', 'mericsky-dum', 'obchudek', 'pekarna', 'slavnostni-radnice', 'samuv-obchod'],
  'samova-dilna': ['vstupni-ponk', 'stul-na-zapisy', 'stena-s-naradim', 'regal-s-krabicemi', 'hodinovy-kout', 'skrin-na-material', 'dlouhy-ponk', 'strojni-ponk', 'merici-stul', 'stul-na-zakazky'],
  'samova-vyprava': ['vychozi-zakladna', 'zasobovaci-tabor', 'most-pres-reku', 'horska-vyhliadka', 'obchodni-stanice', 'mlyn-u-reky', 'merici-stanice', 'strazni-hrad', 'vysokohorska-stanice', 'vrchol-s-pokladem'],
  'kuchyne-laborator': ['vazici-stanice', 'pripravna-surovin', 'varny-blok', 'chladici-zona', 'sklad-balicku-a-zasob', 'merici-a-datovy-kout', 'servirovaci-stanice', 'skladovy-regal', 'nakupni-a-rozpoctovy-pult', 'hostinovy-stul'],
};

// Tematicke minihry podle sveta (kategorie Miniher, specialni variace).
export const MINIHY_SVETU: Record<string, string[]> = {
  'samuv-les': ['minihraPocitejObrazky', 'minihraTukniANajdi', 'minihraZviratka'],
  'mestecko-obchod': ['minihraObchudek', 'minihraHodiny', 'minihraMujDen'],
  'samova-dilna': ['minihraTvary', 'minihraVzory', 'minihraBludiste'],
  'samova-vyprava': ['minihraSifry', 'minihraRozdily', 'minihraSchovavacka'],
  'kuchyne-laborator': ['minihraPravdaNe', 'minihraPocitani', 'minihraPorovnavani'],
};

export interface SynchronizatorOdemceni {
  odesli(udalosti: UdalostOdemceni[]): Promise<string[]>;
}

// Zatim neaktivni: ucet/Synthesis ID jeste nebezi, nic se neodesila.
export const neaktivniSynchronizator: SynchronizatorOdemceni = {
  async odesli() { return []; },
};

function pridej(stav: StavAplikace, profilId: string, u: UdalostOdemceni): StavAplikace {
  const fronta = stav.odemceni[profilId] ?? [];
  if (fronta.some((x) => x.id === u.id)) return stav;
  return { ...stav, odemceni: { ...stav.odemceni, [profilId]: [...fronta, u] } };
}

// Po dokonceni mise: z nalepek profilu odvodime hotove prvky a svet.
// Jen kdyz rodic propojeni zapnul; odemceni je trvale a monotónni.
export function odemceniPoMisi(
  stav: StavAplikace, profilId: string, mise: MiseDefinice,
  miseSveta: MiseDefinice[], ted: Date = new Date(),
): StavAplikace {
  if (!stav.propojeniMiniher) return stav;
  const ziskane = new Set((stav.sbirka[profilId] ?? []).map((o) => o.id));
  const serazene = [...miseSveta].sort((a, b) => a.poradi - b.poradi);
  const prvky = PRVKY_SVETU[mise.svetId] ?? [];
  const minihry = MINIHY_SVETU[mise.svetId] ?? [];
  let novy = stav;
  prvky.forEach((prvekId, i) => {
    const skupina = serazene.slice(i * 3, i * 3 + 3);
    if (skupina.length === 3 && skupina.every((m) => ziskane.has(m.odmenaId))) {
      novy = pridej(novy, profilId, {
        id: `prvek:${mise.svetId}:${prvekId}`, druh: 'prvek', svetId: mise.svetId,
        prvekId, minihraKlic: minihry[i % Math.max(1, minihry.length)] ?? 'minihraSpecialni',
        vytvoreno: ted.toISOString(), odeslano: false,
      });
    }
  });
  if (serazene.length > 0 && serazene.every((m) => ziskane.has(m.odmenaId))) {
    novy = pridej(novy, profilId, {
      id: `svet:${mise.svetId}`, druh: 'svet', svetId: mise.svetId, prvekId: null,
      minihraKlic: 'minihraVelkaSpecialni', vytvoreno: ted.toISOString(), odeslano: false,
    });
  }
  return novy;
}

// Zapnuti propojeni rodicem: doplni odemceni za uz hotove prvky/svety.
export function nastavPropojeni(
  stav: StavAplikace, zapnuto: boolean,
  misePodleSveta: (svetId: string) => MiseDefinice[], ted: Date = new Date(),
): StavAplikace {
  let novy: StavAplikace = { ...stav, propojeniMiniher: zapnuto };
  if (!zapnuto) return novy;
  for (const profil of novy.profily) {
    for (const svetId of Object.keys(PRVKY_SVETU)) {
      const mise = misePodleSveta(svetId);
      if (mise.length) novy = odemceniPoMisi(novy, profil.id, mise[0], mise, ted);
    }
  }
  return novy;
}
