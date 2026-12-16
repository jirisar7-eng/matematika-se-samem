# Matematika se Samem

Dětská aplikace pro 1.–5. třídu, ve které si dítě hraje se Samem a přitom se učí počítat. Škola hrou: žádné pracovní listy, známky, časový tlak ani trest za chybu. Učební cíl mise vidí rodič, dítě vidí hru.

Součást rodiny aplikací se Samem (Bezpečně se Samem, Samovy minihry) se společným vzhledem: stejný Sam, barvy, karty, typografie, ikony a navigace.

## Rozhodnuté zásady

- První verze pro 1.–5. třídu, pět herních světů podle ročníku.
- Web a APK ze společného jádra, zatím žádná PWA. Offline režim v APK.
- Napojení na licenční systém a Synthesis Control; společný rodičovský účet přes Synthesis ID.
- Čeština a slovenština jako samostatné lokalizace obsahu.
- Vše modulární a v TypeScriptu, žádné HTML: každá funkce, svět a typ mise zvlášť v malých TypeScript modulech; ručně psané HTML soubory se nepoužívají.
- Žádné reklamy, chat, volná AI ani externí odkazy pro děti.

## Stav

Verze 0.1.0 (16. 12. 2026): základ aplikace je postavený — design systém,
obrazovky (první spuštění, Domů, Mapa světů, Moje sbírka, obal mise,
Pro rodiče za PINem, Nastavení), jádro (profily, dovednosti, adaptace,
odměny, úložiště, záloha, PIN), lokalizace CZ/SK, rozhraní zvuku a
předčítání a klientské rozhraní licence a Synthesis Controlu.

Prototyp 1. třídy (16. 12. 2026, po úspěšném auditu základu, kapitola 08
v Notionu): Samův les má 9 misí a 8 dovedností — počítání do 5, do 10
a nula, porovnávání, rozklad čísla, sčítání a odčítání do 10, čísla
do 20 bez přechodu přes desítku, základní tvary a příběhové slovní
úlohy. Úlohy vznikají z ověřených šablon s deterministickým seedem
(desítky až stovky variací na misi), žádná volná AI generace; texty
jsou původní se Samem v češtině i slovenštině jako samostatné
lokalizace. Tok mise: příběh → Sam ukáže → společně → samostatně →
oslava s nálepkou, nápověda ve 3 krocích, po chybě povzbuzení a jiná
cesta. Učivo řazeno podle ověřeného pořadí (obory do 5/10/20, nula po
pětce; Didaktis hlavní inspirací principu „nejdřív zkušenost, pak
pravidlo", texty se nekopírují). Ostatní světy (2.–5. třída) zatím
mise nemají. Verze 0.2.0 (16. 12. 2026): prototyp Samova lesa
pushnutý na Git po Jiřího schválení; vizuální QA misí hotová
(157 screenshotů mobil/tablet, všechny mise procházejí, opravené
porovnávání hromádek vedle sebe a scroll mezi úlohami).

Technologie: Expo (React Native + React Native Web), vše modulární
v TypeScriptu, žádné HTML jako zdroj, žádná PWA. Detail v
`docs/architektura.md`.

## Spuštění (ověřeno 16. 12. 2026)

Závislosti jsou nainstalované a připnuté v `package.json` +
`package-lock.json` (Expo 58.1.3, React 19.3.1, React Native 0.89.1,
React Native Web 0.22.0). Nové balíčky oproti původnímu základu:
`react-dom` a `@expo/metro-runtime` (nutné pro web) a `@types/node`
(dev, typy pro testy).

- `npm install` — instalace podle lockfilu
- `npm run web` — vývojový web (Expo)
- `npx expo export --platform web` — statický webový export do `dist/`
  (generovaný výstup, není v Gitu)
- `npm test` — 23/23 testů logiky vč. všech variací misí CZ/SK (ověřeno 16. 12. 2026)
- `npm run typecheck` — `tsc --noEmit` bez chyb (ověřeno 16. 12. 2026)

Stav aplikace se ukládá perzistentně (AsyncStorage; na webu
localStorage) a po restartu se načítá — ověřeno v prohlížeči vč. toho,
že PIN je uložený jen jako hash se solí a v záloze není vůbec.
Obrazovky (první spuštění, Domů, Mapa světů, Moje sbírka, obal mise,
Pro rodiče/PIN, Nastavení) byly vizuálně zkontrolované ze screenshotů
v šířkách 390 a 820 px. Předčítání má adapter přes expo-speech, zvukové
efekty zatím nemají soubory a jsou tiché. APK na zařízení zatím
neověřené.

## Struktura

- `src/jadro/` — společné jádro (profily, dovednosti, adaptace, úložiště, záloha, PIN)
- `src/design/`, `src/komponenty/`, `src/obrazovky/` — design systém, komponenty, obrazovky
- `src/lokalizace/`, `src/zvuk/`, `assets/` — texty CZ/SK, rozhraní zvuku, obrázky
- `src/svety/` — herní světy podle ročníku, každý zvlášť
- `src/mise/` — typy misí a herní mechaniky, každý zvlášť
- `src/rodice/` — rodičovská část za PINem
- `src/licence-control/` — licence, přepínače a Synthesis Control
- `obsah/` — texty a šablony úloh česky a slovensky, oddělené od kódu
- `web/`, `android/` — poznámky k obalům (Expo generuje obojí ze společného zdroje)
- `testy/` — automatizované testy
- `docs/` — architektura a rozhodnutí

Podrobná projektová kniha, checklist a komunikační sekce pro audit jsou v Notionu.
