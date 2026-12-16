# Architektura — návrh

Stav: návrh, zatím neschválený jako celek.

- Společné jádro pro web a APK, dva tenké obaly. Žádná PWA.
- Vše modulární a v TypeScriptu, žádné HTML (rozhodnutí Jiřího 16. 12. 2026): každá funkce, svět a typ mise zvlášť v malých TypeScript modulech, rozhraní jako TypeScript komponenty. Ručně psané HTML soubory nejsou zdroj; případný technicky nutný generovaný vstupní soubor není zdroj pravdy.
- Obsah (mise, šablony úloh, texty CZ/SK) oddělený od kódu a verzovaný zvlášť.
- Backend jen pro licenci, přepínače Synthesis Controlu a synchronizaci se souhlasem rodiče. Hra v APK funguje offline.
- Přepínače světů a funkcí vynucené v aplikaci i na serveru.
- Vzhled ze společného design systému aplikací se Samem.
