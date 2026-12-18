# Architektura

Stav: lokální 0.9.1 (18. 12. 2026, nad drženou 0.9.0, bez pushe a nasazení) — pět světů
1.–5. třídy, 158 misí a 129 dovedností CZ/SK (19/31/34/37/37 misí),
předčítání hlasem zařízení a veřejná data. Pracovní list pro rodiče
ukazuje přibližný obsah (cíl, témata, typy příkladů, rozsah čísel).
Každý svět má grafickou scénu jako jeden obrázek; prvky scény se
mění ve 4 stupních podle hotových misí a pokrok se nikdy neztratí.
Na server není 0.9.1 ani 0.9.0 nasazená ani veřejně vydaná. Rodičovská sekce je rozcestník v pěti kategoriích podle jednotného návrhu projektů se Samem; za PINem jen chráněné věci, instalace aktualizace bez PINu (Jiří 18. 12. 2026), klíč pracovního listu za PINem.
Stavový řádek Androidu tmavší šedý (#3F454A) se světlými ikonami,
obsah odsazený pod něj (společný vzhled aplikací se Samem).

## Technologie: Expo (React Native + React Native Web)

- Jeden TypeScript zdroj pro Android APK i web, žádná PWA, žádné ručně psané
  HTML soubory. Webový výstup generuje Metro bundler, není to zdroj pravdy.
- Rozhraní jsou TypeScript komponenty (TSX) nad React Native primitivy
  (View, Text, Pressable, Image), takže vzhled i chování jsou společné.
- Modulární zdroj: každá funkce, obrazovka, svět a typ mise zvlášť v malém
  souboru. Logika jádra (`src/jadro`, `src/licence`, `src/lokalizace`,
  `src/mise`) nezávisí na platformě a testuje se přes `node:test`.
- Závislosti jsou nainstalované a připnuté (16. 12. 2026): Expo 58.1.3,
  React 19.3.0, React Native 0.88.2, React Native Web 0.21.4,
  AsyncStorage 2.2.0, expo-speech 58.0.4, expo-audio 58.0.12,
  TypeScript 7.0.2; navíc `react-dom` 19.3.1 a `@expo/metro-runtime`
  58.0.19 pro web a `@types/node` pro testy. Dočasné deklarace
  `src/typy/ambient.d.ts` jsou smazané, používají se skutečné typy.

## Vrstvy

- `src/design/` — tokeny společného design systému aplikací se Samem
  (světlý/tmavý/OLED, akcenty světů, rozměry: dětský text min 17 px,
  vedlejší min 15 px, dotykové cíle min 56 px).
- `src/komponenty/` — Karta, Tlačítko, SamObrázek, Hlavička, spodní
  navigace, Volba, PinKlavesnice, PocitaciVizual (počítací předměty
  a tvary kreslené kódem; počet kusů vždy přesně podle zadání).
- `src/obrazovky/` — první spuštění, Domů (pokračování vede do
  doporučené mise Samova lesa), Mapa světů, Moje sbírka, obal mise
  se seznamem misí, PrubehMise (příběh → Sam ukáže → společně →
  samostatně → oslava, nápověda ve 3 krocích, viditelné ukončení),
  Pro rodiče za PINem (lokalizované názvy dovedností a slovní stavy,
  auditní nález V6), Nastavení.
- `src/jadro/` — profily, nastavení, dovednostní model
  (nová/učí se/zvládá/jistá, stav viditelně neklesá), rámec adaptace,
  odměny, verzované úložiště s migrací, záloha/obnova bez PINu a hashů,
  PIN hashovaný SHA-256 se solí (nikdy plaintext, nikdy v záloze).
- `src/mise/` — typy mise/dovednosti/úlohy, registr, deterministická
  náhoda ze seedu (`nahoda.ts`), distraktorová pravidla
  (`distraktory.ts`: záměna operace, sousedé na číselné ose, část
  úlohy; vždy v oboru mise), výběr doporučené mise podle adaptace
  (`vyber.ts`). Žádná volná AI generace úloh.
- `src/svety/` — metadata pěti světů a jejich obrázky ve stylu Sama.
  `01-samuv-les/` je prototyp 1. třídy: 9 misí, 8 dovedností.
  `02-mestecko-a-obchod/` je svět 2. třídy: 27 misí (každá zvlášť
  v malém souboru), 21 dovedností, šablony v `temata-pocitani.ts`,
  `temata-geometrie.ts` a `temata-nasobeni.ts`, obsahové texty
  CZ/SK jako samostatné lokalizace (321 klíčů, SK terminologie
  a centy/eura). Společný resolver textů misí je `src/svety/texty.ts`,
  vizuály 2. třídy kreslí `src/komponenty/VizualMestecka.tsx`
  (desítky, osa, stavby, čáry, hodiny, úsečky, síť, mince, část
  celku, tělesa). `03-samova-dilna/` je svět 3. třídy: 30 misí,
  26 dovedností, šablony v `temata-cisla.ts`, `temata-operace.ts`,
  `temata-nasobeni-deleni.ts` a `temata-mereni-geometrie.ts`,
  texty CZ/SK (330 klíčů), vizuály `VizualDilny.tsx` (stovky,
  písemné pod sebou, obvod, plocha, kalendář). Generátor mise
  dostává jazyk (`generuj(seed, jazyk)`): SK mise 16–18 a 21
  rozšiřují obor do 10 000 (1. cyklus), CZ do 1 000.
  `04-samova-vyprava/` je svět 4. třídy: 30 misí, 26 dovedností,
  šablony v `temata-velka-cisla.ts`, `temata-nasobeni-deleni.ts`,
  `temata-zlomky-data.ts` a `temata-mereni-geometrie.ts`, texty
  CZ/SK (397 klíčů), vizuály `VizualVypravy.tsx` (velké číslo po
  řádech, písemné násobení/dělení, zlomkové pruhy, tabulka, graf,
  teploměr, úhly, přímky, osová souměrnost, strany trojúhelníku,
  římské číslice). Řazení: Didaktis 4 částečně ověřené (zlomky,
  trojúhelníková nerovnost), jinak Matýskova matematika a RVP;
  SK 2. cyklus, eura/centy. Počasí v misích 23 a 27 z modulu
  `src/data/pocasi.ts` (vzorová data pro deterministický
  generátor, `ulohyZPocasi` pro živá data). Úloha nese strojově
  ověřitelná kontrolní data, testy z nich přepočítají odpověď
  i počet předmětů.
- `src/lokalizace/` — texty rozhraní CZ a SK jako samostatné soubory
  vč. názvů dovedností a slovních stavů pro rodiče, měna CZK/EUR
  podle jazyka.
- `src/zvuk/` — rozhraní zvuku a předčítání s vypínáním; předčítání má
  adapter `adapter.ts` přes expo-speech (cs-CZ/sk-SK), zvukové efekty
  zatím nemají soubory a jsou tiché. Adapter zatím není napojený na UI misí.
- `src/licence/` — klientské typy licenčního systému a Synthesis Controlu,
  vyhodnocení stavu a přepínače světů/funkcí vynucené v aplikaci
  (explicitní `false` = zakázáno, licence neblokuje učení uprostřed mise).
  Offline platnost je konfigurovatelná (`KONFIGURACE_LICENCE`), klient je
  stub bez volání sítě a bez skutečných klíčů.
- `assets/` — Sam a ukázkové obrázky světů (WebP).
- `testy/` — testy logiky přes `node:test`.

## Ověřený stav (16. 12. 2026, Europe/Prague)

- Webový export (`npx expo export --platform web`) běží; obrazovky první
  spuštění, Domů, Mapa světů, Moje sbírka, obal mise, Pro rodiče/PIN
  i Nastavení byly screenshotované a prohlédnuté v šířkách 390 a 820 px.
  Opraveno: roztahování obsahu na tabletu (max. šířka 720 px, centrováno),
  barva přepínačů podle palety, tlačítko Zpět v Nastavení a návrat bez
  nového zadávání PINu (odemčení platí jen v rodičovské části), větší
  tečky PINu, svislé centrování Domů, text zálohy 15 px místo 12 px.
- Perzistence: adapter `src/jadro/ulozisteAdapter.ts` (AsyncStorage,
  na webu localStorage), stav se načítá při startu a ukládá při změně;
  ověřeno reloadem v prohlížeči, PIN uložený jen jako hash se solí.
- Testy 17/17, typecheck bez chyb, 0 ručně psaných HTML ve zdrojích
  (`dist/` je generovaný a v `.gitignore`).
- Prototyp Samova lesa (16. 12. 2026): testy 23/23 — všech 9 misí
  ověřeno na vzorku 200 seedů (správnost odpovědí, inventura počtu
  předmětů, obory bez přechodu přes desítku, distraktorová pravidla,
  shoda klíčů CZ/SK, registr, adaptace), typecheck bez chyb, webový
  export prošel. Vizuální QA misí na zařízení a pedagogická revize
  zatím neproběhly.

## Co zbývá

1. Souborový dialog pro zálohu/obnovu, zvukové efekty (soubory).
   Předčítání je napojené (expo-speech, tlačítko v misi, přepínače
   včetně klidného režimu řídí chování); veřejná data v `src/data/`
   (Open-Meteo počasí, kurz EUR/CZK Frankfurter/ECB + záloha ČNB,
   cache a offline fallback, bez účtů, klíčů a dat dětí).
2. Ikona aplikace v PNG (teď WebP), potvrzení Android package name.
3. Pedagogická revize 1.–5. třídy, test s dítětem na zařízení,
   SK revize rodilým mluvčím, doladění řazení podle pracovních
   sešitů (Didaktis 2. díl; řazení kapitol Didaktis 3 a 4
   NOT_VERIFIED, Didaktis 5 neexistuje).
4. APK build a ověření na zařízení, nasazení webu a push na Git — jen
   se schválením Jiřího pro konkrétní verzi.
