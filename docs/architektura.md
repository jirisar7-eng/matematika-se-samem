# Architektura

Stav: základ aplikace 0.1.0 (16. 12. 2026). Vše okolo misí je postavené,
samotné matematické úkoly záměrně nevznikly — čekají na učebnice a pracovní
sešity jako hlavní inspiraci učiva.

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
  navigace, Volba, PinKlavesnice.
- `src/obrazovky/` — první spuštění, Domů, Mapa světů, Moje sbírka,
  obal mise bez úloh, Pro rodiče za PINem, Nastavení.
- `src/jadro/` — profily, nastavení, dovednostní model
  (nová/učí se/zvládá/jistá, stav viditelně neklesá), rámec adaptace,
  odměny, verzované úložiště s migrací, záloha/obnova bez PINu a hashů,
  PIN hashovaný SHA-256 se solí (nikdy plaintext, nikdy v záloze).
- `src/mise/` — jen typy mise a dovednosti a prázdný registr. Žádné úkoly,
  žádné generátory úloh.
- `src/svety/` — metadata pěti světů a jejich obrázky ve stylu Sama.
- `src/lokalizace/` — texty rozhraní CZ a SK jako samostatné soubory,
  měna CZK/EUR podle jazyka. Učivo se lokalizuje až s obsahem.
- `src/zvuk/` — rozhraní zvuku a předčítání s vypínáním; předčítání má
  adapter `adapter.ts` přes expo-speech (cs-CZ/sk-SK), zvukové efekty
  zatím nemají soubory a jsou tiché. Adapter zatím není napojený na UI,
  protože mise s úlohami neexistují.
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

## Co zbývá

1. Souborový dialog pro zálohu/obnovu, zvukové efekty (soubory),
   napojení předčítání na UI misí.
2. Ikona aplikace v PNG (teď WebP), potvrzení Android package name.
3. Obsah misí podle učebnic, obrázky dílny a výpravy (teď zástupný Sam),
   pedagogická revize.
4. APK build a ověření na zařízení, nasazení webu a push na Git — jen
   se schválením Jiřího pro konkrétní verzi.
