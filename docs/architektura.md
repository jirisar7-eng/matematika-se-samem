# Architektura

Stav: verze 0.2.0 — základ aplikace a prototyp misí 1. třídy
(Samův les, 16. 12. 2026, po auditu základu a vizuální QA misí).

## Technologie: Expo (React Native + React Native Web)

- Jeden TypeScript zdroj pro Android APK i web, žádná PWA, žádné ručně psané
  HTML soubory. Webový výstup generuje Metro bundler, není to zdroj pravdy.
- Rozhraní jsou TypeScript komponenty (TSX) nad React Native primitivy
  (View, Text, Pressable, Image), takže vzhled i chování jsou společné.
- Modulární zdroj: každá funkce, obrazovka, svět a typ mise zvlášť v malém
  souboru. Logika jádra (`src/jadro`, `src/licence`, `src/lokalizace`,
  `src/mise`) nezávisí na platformě a testuje se přes `node:test`.
- Závislosti jsou nainstalované a připnuté (16. 12. 2026): Expo 58.1.3,
  React 19.3.1, React Native 0.89.1, React Native Web 0.22.0,
  AsyncStorage 3.2.1, expo-speech 58.0.4, expo-av 16.0.8,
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
  `01-samuv-les/` je prototyp 1. třídy: 9 misí (každá zvlášť
  v malém souboru), 8 dovedností, obsahové texty CZ/SK jako
  samostatné lokalizace (`texty-cs.ts`, `texty-sk.ts` se slovenskou
  terminologií). Úloha nese strojově ověřitelná kontrolní data,
  testy z nich přepočítají odpověď i počet předmětů.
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

1. Souborový dialog pro zálohu/obnovu, zvukové efekty (soubory),
   napojení předčítání na UI misí.
2. Ikona aplikace v PNG (teď WebP), potvrzení Android package name.
3. Mise 2.–5. třídy, obrázky dílny a výpravy (teď zástupný Sam),
   pedagogická revize prototypu 1. třídy, vizuální QA misí na
   mobilu/tabletu, doladění řazení podle pracovních sešitů.
4. APK build a ověření na zařízení, nasazení webu a push na Git — jen
   se schválením Jiřího pro konkrétní verzi.
