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

Verze 0.9.8 (21. 12. 2026): oprava vánočních misí — po správné
odpovědi se automaticky přejde na další úlohu i z ukázky
(ukázka a první úloha už nesdílejí stav) a na konci mise je
oslava pro dítě bez známek plus souhrn pro rodiče (počet úloh,
napoprvé správně, procvičené dovednosti) CZ+SK. Testy 215/215.
Předtím 0.9.7: vánoční procvičování učiva
září–listopad pro 1.–5. třídu CZ+SK — 15 misí (září, říjen,
listopad pro každý ročník) z ověřených šablon prvních misí
ročníku, vánoční příběh a obrázek Sama u stromečku, nabídka
na Domů i na mapě světů. Celkem 173 misí.
Předtím 0.9.6 (20. 12. 2026): výsledek se neukazuje před
odpovědí dítěte — ukázka na začátku mise je interaktivní
(„Ukázka – nejdřív zkus ty“), Samovo řešení a vysvětlení se
ukáže až po správné odpovědi a ukázka se nepočítá do
dovedností; třetí nápověda před odpovědí neříká výsledek;
ukázka nikdy nemá stejné zadání jako úloha sady. Obsah mise
je vycentrovaný a volné místo vyplňuje nerušivý vygenerovaný
obrázek světa mise se Samem bez textu a čísel (5 světů,
assets/dekorace/). Testy 212/212.
Předtím 0.9.5: automatické aktualizace jako
u Sama — kontrola při spuštění a pravidelně každých 6 hodin,
nabídka bez PINu mimo misi, stažení APK s ověřením SHA-256,
instalaci potvrzuje rodič; web se při nové verzi sám obnoví;
přepínač v rodičovské sekci bez PINu (testy 208/208).
Předtím 0.9.4: odpovědi v jedné řadě a rovnoměrné pozice
správné odpovědi; 0.9.3: počítací vizuály odpovídají zadání,
hezké assety ve stylu Sama a pokračování rozehrané mise.
Předtím 0.9.2: Účet rodiče (Synthesis ID) srovnaný podle
společného kontraktu projektů se Samem z 18. 12. 2026. Bez PINu
stav bez e-mailu, přihlášení, „Zapomněl/a jsem heslo“, popis
obnovy PINu a věta o registraci podle přepínače serveru
(„Registrace zatím není otevřená.“). Za PINem v pořadí
kontraktu: ověřený e-mail ✓ / neověřený s posláním ověření
znovu, souhlasy (sdílené profily, synchronizace Matematiky,
propojení projektů), sdílené profily s prázdným stavem,
synchronizace s lidskými důvody místo surových kódů,
přihlášená zařízení, odhlásit ostatní zařízení a odhlásit
všude s heslem, změna hesla (aspoň 12 znaků, ostatní zařízení
se odhlásí), data účtu — „Stáhnout export účtu bez údajů
Bezpečně se Samem (JSON)“ přes v1 (údaje Sama se do Matematiky
nikdy nepřenášejí, úplný export je v Samovi) a „Smazat celý
účet“ přes v1 s heslem a opsaným e-mailem včetně varování pro
jediného správce organizace (Jiří 18. 12. 2026 schválil
smazání celého účtu ve všech třech aplikacích) — a odhlásit se
na konci. Obnova zapomenutého PINu nově čerstvým přihlášením
e-mailem a heslem, uložená session nestačí; zámek účtu ukazuje
dobu čekání. Stavy načítání, offline a vypršelé přihlášení
mají vlastní text a nesplývají s nepřihlášením. Texty CZ+SK.
Testy 191/191, typecheck bez chyb. Backendový endpoint
POST /api/v1/id/account/delete je podmínka smazání z této
verze; bez něj server smazání odmítne a účet zůstane.

Verze 0.9.1 (18. 12. 2026, lokálně nad drženou 0.9.0, bez pushe
a nasazení): rodičovská sekce srovnaná podle jednotného návrhu
projektů se Samem — rozcestník s vyhledáváním v pěti kategoriích
(Dítě a učení, Nastavení, Účet a propojení, Zabezpečení a data,
Aplikace), jedno téma na stránku, zpět na rozcestník. Za PINem jen
chráněné věci: profily dětí (přidat/přepnout/smazat), souhlasy
a synchronizace Účtu rodiče (Synthesis ID), klíč pracovního listu,
záloha a obnova, změna PINu a mazání všech dat s potvrzením.
Instalace aktualizace je bez PINu (Jiří 18. 12. 2026), stažený
soubor se dál ověřuje SHA-256 a instalaci potvrzuje systém.
Přidaný kontakt a O aplikaci s verzí, opravené texty CZ/SK
o PINu u zálohy a klíče listu. Jiří 18. 12. 2026 07:12 rozhodl
P1 z nočního auditu: obnova zapomenutého PINu jen po přihlášení
přes Účet rodiče (Synthesis ID), účet se ověří na serveru a teprve
pak jde nastavit nový PIN; podržení 5 s bez ověření je odstraněné.
Bez účtu PIN obnovit nelze (registrace zatím není otevřená),
chráněné nastavení zůstane zamčené a aplikace to pravdivě říká
CZ/SK. Testy 178/178, typecheck bez chyb.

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
pravidlo", texty se nekopírují). Svět 2. třídy Samovo městečko a obchod
(16. 12. 2026, Jiří: „Pokračuj světem 2. třídy“) má 27 misí
a 21 dovedností v pořadí Didaktis Matematika pro život 2, 1. díl
(opakování, přechod přes desítku do 20, stavby z krychlí, závorky,
čáry/přímka/bod, čísla do 100, zaokrouhlování, desítky, čas,
úsečky, čtvercová síť, do 100 bez přechodu, dvojciferná čísla,
mince, jehlan a kužel, matematické zebry; „Zopakuj si“ jako
souhrnné mise příběhu) a na závěr násobení a dělení podle
náhradního zdroje Matýskova matematika (vyvození 2, 3, 1, 0, 4, 5,
10, 6–9, vždy i část celku). Slovenština je samostatná lokalizace
(sčítanie, násobilka, štvorcová sieť, mince v centoch/eurech),
čeština mince v korunách. Verze 0.3.0 (16. 12. 2026): Jiří schválil
push světa 2 na Git a vytvoření APK pro vnitřní test; součástí
0.3.0 je i předčítání hlasem zařízení a veřejná data (počasí,
kurz) popsaná níže. Nenasazeno na server ani web. Vizuální QA světa 2 hotová 16. 12. 2026 večer:
585 screenshotů (544 CZ mobil 390/tablet 820 — všech 27 misí
příběh/ukázka/6 úloh/oslava + mapa a seznam; 41 SK mobil —
seznam a mise 12, 14, 18, 23), všechny prohlédnuté; opravené
vady (značka na číselné ose, lomená čára, číslice 12 na
hodinách, měřítko úseček, velikost čtvercové sítě, krychle,
přetečení mnoha skupin) přefotografované a znovu prohlédnuté.
Screenshoty: `~/workspace/proactivity/matematika-svet2-qa-2026-12-16/`.
Svět 3. třídy Samova dílna (17. 12. 2026, noční blok 3, verze 0.5.0
lokálně) má 30 misí a 26 dovedností v řazení Matýskovy matematiky
7. a 8. dílu (řazení kapitol Didaktis Matematika pro život 3 není
veřejně ověřené, NOT_VERIFIED) a RVP: opakování do 100, peníze,
písemné sčítání a odčítání, celá malá násobilka po dvojicích
(2, 3; 0, 1, 10; 4, 5; 6, 7; 8, 9) a dělení, závorky a pořadí,
čas a kalendář, zkouška správnosti, čísla do 1 000, porovnávání
a řady, zaokrouhlování na desítky a stovky, počítání do 1 000,
násobení a dělení mimo násobilku rozkladem a ·/:10 a 100, dělení
se zbytkem, jednotky délky/hmotnosti/objemu, zlomky jako část
celku, obvod a plocha ve čtvercové síti, tělesa a stavby, slovní
úlohy o více krocích a souhrnné mise. Slovenština je samostatná
lokalizace (centy/eura, terminologie 1. cyklu) a mise 16–18 a 21
ve slovenštině rozšiřují číselný obor do 10 000. Svět 4. třídy Samova výprava (17. 12. 2026, noční blok 4, verze
0.6.0 lokálně) má 30 misí a 26 dovedností: velká čísla ve dvou
krocích do 10 000 a do 1 000 000, písemné násobení a dělení
jednociferným dělitelem (i dělení se zbytkem a odhad),
zaokrouhlování a odhady, zlomky (část celku, porovnávání, sčítání
se stejným jmenovatelem propedeuticky), obvod a obsah, tabulky
a grafy, jednotky a převody, geometrie (úhly propedeuticky,
rovnoběžky/kolmice, osová souměrnost ve čtvercové síti,
trojúhelníková nerovnost), římské číslice, záporná čísla
propedeuticky na teplotě a počasí z Open-Meteo modulu, rovnice
a průměr, slovní úlohy a souhrnné mise. Řazení: Didaktis
Matematika pro život 4 částečně ověřené z ukázek nakladatele
(zlomky, trojúhelníková nerovnost), jinak náhradní zdroj
Matýskova matematika 4. ročník a RVP; SK samostatná lokalizace
(eura/centy, terminologie 2. cyklu). Svět 5. třídy Samova kuchyně a laboratoř (17. 12. 2026, noční
blok 5, verze 0.7.0 lokálně) má 30 misí a 23 dovedností:
desetinná čísla (čtení, porovnávání, sčítání a odčítání,
násobení a dělení 10 a 100 propedeuticky), zlomky se stejným
jmenovatelem a převod na desetinné, dělení dvojciferným
dělitelem propedeuticky, velká čísla do miliard
a zaokrouhlování, tabulky, sloupcový a čárový graf, průměr,
geometrie (trojúhelník a úhly, kruh a kružnice, souřadnicová
síť, povrch kvádru propedeuticky), jednotky, finanční
gramotnost (rozpočet, ceny a sleva, kurz eura z modulu),
slovní úlohy a souhrnné mise. Didaktis Matematika pro život 5
neexistuje, řazení podle RVP a Matýskovy matematiky 5. ročník;
SK eura a centy a terminologie 2. cyklu. Obrázek světa ukazuje
kuchyň s váhou, laboratoř je v textech měřicí kout kuchyně. Verze 0.2.0 (16. 12. 2026): prototyp Samova lesa
pushnutý na Git po Jiřího schválení; vizuální QA misí hotová
(157 screenshotů mobil/tablet, všechny mise procházejí, opravené
porovnávání hromádek vedle sebe a scroll mezi úlohami).

Technologie: Expo (React Native + React Native Web), vše modulární
v TypeScriptu, žádné HTML jako zdroj, žádná PWA. Detail v
`docs/architektura.md`.

## Spuštění (ověřeno 16. 12. 2026)

Závislosti jsou nainstalované a připnuté v `package.json` +
`package-lock.json` (Expo 58.1.3, React 19.3.0, React Native 0.88.2,
React Native Web 0.21.4). Nové balíčky oproti původnímu základu:
`react-dom` a `@expo/metro-runtime` (nutné pro web) a `@types/node`
(dev, typy pro testy).

- `npm install` — instalace podle lockfilu
- `npm run web` — vývojový web (Expo)
- `npx expo export --platform web` — statický webový export do `dist/`
  (generovaný výstup, není v Gitu)
- `npm test` — 172/172 testů logiky vč. variací misí všech pěti světů CZ/SK, veřejných dat, přepínačů zvuku a PIN bran rodičovské sekce (ověřeno 18. 12. 2026)
- `npm run typecheck` — `tsc --noEmit` bez chyb (ověřeno 16. 12. 2026)

Stav aplikace se ukládá perzistentně (AsyncStorage; na webu
localStorage) a po restartu se načítá — ověřeno v prohlížeči vč. toho,
že PIN je uložený jen jako hash se solí a v záloze není vůbec.
Obrazovky (první spuštění, Domů, Mapa světů, Moje sbírka, obal mise,
Pro rodiče/PIN, Nastavení) byly vizuálně zkontrolované ze screenshotů
v šířkách 390 a 820 px. Předčítání běží hlasem zařízení přes
expo-speech (CZ/SK) s tlačítkem „Přečíst zadání“ v misi; přepínače
zvuku, předčítání a klidného režimu skutečně řídí chování (klidný
režim vypíná efekty, čtení zůstává jen na ťuknutí). Zvukové efekty
zatím nemají soubory a jsou tiché.

Veřejná data bez účtů a klíčů (`src/data/`, 16. 12. 2026): počasí
z Open-Meteo pro Prahu (žádná poloha dítěte) a kurz EUR/CZK
(Frankfurter/ECB, záloha denní kurz ČNB) s cache a offline fallbackem
na poslední data, resp. označená vzorová data. Rodič je vidí v části
Pro rodiče; mise o datech, grafech a penězích je použijí později.
Žádná data dětí neodcházejí ven. Záměrně nepoužíváme volnou AI pro
děti, cizí generátory příkladů ani TTS API za běhu. APK 0.3.0 je vnitřní testovací build podepsaný debug klíčem;
na zařízení zatím neověřené, není to veřejné vydání.

## Struktura

- `src/jadro/` — společné jádro (profily, dovednosti, adaptace, úložiště, záloha, PIN)
- `src/design/`, `src/komponenty/`, `src/obrazovky/` — design systém, komponenty, obrazovky
- `src/lokalizace/`, `src/zvuk/`, `src/data/`, `assets/` — texty CZ/SK, zvuk a předčítání, veřejná data (počasí, kurz), obrázky
- `src/svety/` — herní světy podle ročníku, každý zvlášť
- `src/mise/` — typy misí a herní mechaniky, každý zvlášť
- `src/rodice/` — logika rodičovské sekce (přehled, nápověda, pracovní list); obrazovka `Rodice.tsx` je rozcestník v pěti kategoriích, za PINem jen chráněné věci
- `src/licence-control/` — licence, přepínače a Synthesis Control
- `obsah/` — texty a šablony úloh česky a slovensky, oddělené od kódu
- `web/`, `android/` — poznámky k obalům (Expo generuje obojí ze společného zdroje)
- `testy/` — automatizované testy
- `docs/` — architektura a rozhodnutí

Podrobná projektová kniha, checklist a komunikační sekce pro audit jsou v Notionu.
