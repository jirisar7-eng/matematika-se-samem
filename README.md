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

Projekt je ve fázi návrhu. Mapa učiva se doladí podle učebnic a pracovních sešitů, které se používají ve škole, a podle českých i slovenských osnov. Zatím tu není spustitelná aplikace.

## Struktura

- `src/jadro/` — společné jádro aplikace (mise, adaptace, profily)
- `src/svety/` — herní světy podle ročníku, každý zvlášť
- `src/mise/` — typy misí a herní mechaniky, každý zvlášť
- `src/rodice/` — rodičovská část za PINem
- `src/licence-control/` — licence, přepínače a Synthesis Control
- `obsah/` — texty a šablony úloh česky a slovensky, oddělené od kódu
- `web/` — webový obal
- `android/` — Android APK obal
- `testy/` — automatizované testy
- `docs/` — architektura a rozhodnutí

Podrobná projektová kniha, checklist a komunikační sekce pro audit jsou v Notionu.
