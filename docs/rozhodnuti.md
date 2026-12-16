# Rozhodnutí

- 16. 12. 2026: projekt Matematika se Samem, první verze pro 1.–5. třídu.
- 16. 12. 2026: hlavní zásada škola hrou.
- 16. 12. 2026: napojení na licenční systém a Synthesis Control.
- 16. 12. 2026: web a APK, zatím žádná PWA.
- 16. 12. 2026: společný vzhled pro aplikace se Samem.
- 16. 12. 2026: repo jirisar7-eng/matematika-se-samem.
- 16. 12. 2026: vše modulární a v TypeScriptu, žádné HTML.
- 16. 12. 2026: Jiří schválil začít tvořit vše okolo misí, kromě samotných úkolů.
- 16. 12. 2026: technologie Expo (React Native + React Native Web) — společné jádro pro web a APK, žádná PWA, žádné HTML jako zdroj.
- 16. 12. 2026: základ aplikace 0.1.0 postavený lokálně (design systém, obrazovky, jádro, lokalizace, zvukové rozhraní, licence/Control stub, testy logiky). Registr misí je záměrně prázdný.
- 16. 12. 2026: audit základu úspěšný (0 kritických nálezů, kapitola 08 v Notionu); Jiří: „Po úspěšném absolvování začni tvořit příklady."
- 16. 12. 2026: prototyp 1. třídy Samův les postavený lokálně — 9 misí, 8 dovedností, generátory z ověřených šablon s deterministickým seedem, texty CZ/SK původní se Samem, auditní nález V6 zapracovaný (lokalizované názvy dovedností a slovní stavy v rodičovském přehledu). Verze navržená 0.2.0, package.json zatím 0.1.0. Nepushováno, nenasazeno.
- 16. 12. 2026: vizuální QA misí Samova lesa hotová (157 screenshotů mobil/tablet, všech 9 misí prochází; opraveno porovnávání hromádek vedle sebe a scroll mezi úlohami, testy 23/23). Jiří schválil push prototypu 0.2.0 na Git; verze nastavená na 0.2.0.
- 16. 12. 2026: Jiří: „Použij co zvládneš sám“ (volná API bez účtů a klíčů). Napojeno lokálně: předčítání hlasem zařízení (expo-speech, CZ/SK) s tlačítkem v misi a přepínači zvuku/předčítání/klidného režimu skutečně řídícími chování; počasí Open-Meteo (Praha, bez polohy dítěte) a kurz EUR/CZK (Frankfurter/ECB, záloha ČNB) s cache a offline fallbackem, zobrazené v rodičovské části. Záměrně nepoužíváme: volnou AI pro děti, cizí generátory příkladů (vlastní ověřené šablony), TTS API za běhu (předgenerování Samova hlasu až po rozhodnutí Jiřího o účtu). Nepushováno, nenasazeno.
- 16. 12. 2026: Jiří: „Pokračuj světem 2. třídy“. Svět Samovo městečko a obchod postavený lokálně: 27 misí a 21 dovedností v pořadí Didaktis Matematika pro život 2, 1. díl, souhrnné mise místo „Zopakuj si“, násobení a dělení na závěr podle Matýskovy matematiky (2, 3, 1, 0, 4, 5, 10, 6–9, vždy i část celku), texty CZ/SK původní se Samem (SK centy/eura a terminologie), vizuály kódové s přesným počtem, obrázek mestecko-obchod.webp bez nových generovaných obrázků. Verze navržená 0.3.0, package.json dál 0.2.0. Nepushováno, nenasazeno.
- 16. 12. 2026 19:27: Jiří schválil „Pushni svět 2 jako 0.3.0 na Git“ a „Vytvoř APK“. Verze nastavená na 0.3.0 (vč. předčítání a veřejných dat), APK je vnitřní test podepsaný debug klíčem, nenasazuje se na server ani web. Stavový řádek tmavší šedý #3F454A se světlými ikonami a obsah odsazený pod něj jako v ostatních aplikacích se Samem.
- 16. 12. 2026 večer: vizuální QA světa 2 hotová — 585 screenshotů (544 CZ mobil 390/tablet 820, všech 27 misí; 41 SK mobil, mise 12/14/18/23 a seznam), všechny prohlédnuté, 7 vad opravených a přefotografovaných (číselná osa, lomená čára, hodiny, úsečky, síť, krychle, skupiny). Testy 38/38, typecheck bez chyb. Dál čeká: Jiřího schválení pushe/vydání, pedagogická revize, test s dítětem na zařízení, APK, SK revize rodilým mluvčím, ověření řazení Didaktis 2. dílu.
- 16. 12. 2026 21:24: Jiří nahlásil pád nainstalované APK 0.3.0 po zadání PINu a stisku Další (getRandomValues of undefined ve vytvorPinZaznam) — auditní předpověď o neověřené crypto API na Androidu se potvrdila. Oprava 0.3.1: sůl PINu přes expo-crypto (getRandomBytes) v platformním adaptéru src/jadro/nahoda.ts, jádro PINu bez Web Crypto, žádný Math.random fallback, regresní test bez globalThis.crypto.
