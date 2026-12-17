# 4. třída — Samova výprava

30 misí a 26 dovedností. Řazení učiva: hlavní inspirace Didaktis
Matematika pro život 4 je částečně ověřená z ukázek nakladatele
(zlomky a trojúhelníková nerovnost ve 4. ročníku, kapitola 02
v Notionu); řazení kapitol Didaktis 4 veřejně ověřené není
(NOT_VERIFIED), proto zbytek řazení podle náhradního zdroje
Matýskova matematika (Nová škola, aktuální doložka MŠMT)
4. ročník a RVP ZV. Texty a úlohy jsou původní se Samem, nic se
z učebnic nekopíruje; učebnice jsou inspirace řazení
a terminologie, princip Didaktis „nejdřív zkušenost, pak pravidlo“
drží tok mise příběh → ukázka → společně → samostatně → oslava.

## Pořadí misí

1. Návrat do dílny (opakování 3. třídy v příběhu)
2. Čísla do deseti tisíc (řádová hodnota, rozklad, sousedé)
3. Počítání do deseti tisíc (zpaměti i písemně)
4. Násobení a dělení nulami (10, 100, 1 000; činitelé s nulami)
5. Písemné násobení (jednociferný činitel, odhad)
6. První tábor (souhrnná mise příběhu)
7. Násobení dvojciferným číslem (po částech)
8. Písemné dělení (jednociferný dělitel, odhad podílu)
9. Dělení se zbytkem (větší obor, podíl a zbytek)
10. Odhad a zaokrouhlování (stovky/tisíce, odhad součtu,
    součinu a podílu)
11. Čísla do milionu (řádová hodnota, rozklad, sousedé)
12. Porovnávání velkých čísel (porovnávání a řady)
13. Počítání do milionu (zpaměti i písemně, desetitisíce)
14. Peníze na výpravě (CZ koruny / SK eura a centy)
15. Druhý tábor (souhrnná mise příběhu)
16. Zlomky na cestě (část celku, zápis, část z množství)
17. Porovnávání zlomků (stejný jmenovatel i čitatel)
18. Sčítání zlomků (stejný jmenovatel propedeuticky,
    doplnění do celku)
19. Jednotky na výpravě (délka, hmotnost, objem, čas)
20. Obvod zahrady (obdélník, čtverec, trojúhelník)
21. Obsah záhonu (čtvercová síť i výpočet stran)
22. Tabulky na výpravě (čtení, maximum, součet, rozdíl)
23. Grafy počasí (sloupcový graf, počasí)
24. Římské číslice (I, V, X, L, C, D, M)
25. Geometrie cest (úhly propedeuticky, rovnoběžky a kolmice)
26. Souměrnost a trojúhelník (osová souměrnost ve čtvercové
    síti, trojúhelníková nerovnost)
27. Záporná čísla a teplota (teploměr, porovnání, rozdíl
    přes nulu, počasí z Open-Meteo modulu)
28. Rovnice a průměr (chybějící číslo, aritmetický průměr)
29. Slovní úlohy výpravy (více kroků, kombinované operace)
30. Velká výprava (závěrečná souhrnná mise)

Velká čísla ve dvou krocích (10 000 → 1 000 000), římské číslice
a rovnice ve 4. ročníku, odhad a průměr ke konci, záporná čísla
jen jako seznámení (Matýskova matematika); zlomky a trojúhelníková
nerovnost shodně s Didaktis ukázkami.

Počasí: mise 23 a 27 používají data z modulu `src/data/pocasi.ts`
(Open-Meteo, Praha, bez polohy dítěte). Generátor misí je
deterministický ze seedu, proto běží na vzorových datech modulu
(offline fallback, jasně označená jako vzorová); funkce
`ulohyZPocasi` v `temata-zlomky-data.ts` umí stejný tvar úloh
z živých dat modulu a je krytá testem.

## Slovenština (samostatná lokalizace, ne překlad)

- Terminologie 2. cyklu (4.–5. ročník): sčítanie, odčítanie,
  násobilka, slovné úlohy, štvorcová sieť, prirodzené čísla,
  čitateľ/menovateľ, rovnobežky, osová súmernosť.
- Peníze v eurách a centoch (100 centov = 1 euro), čeština
  v korunách a stokorunách.
- Číselný obor do 1 000 000 stejně jako CZ (2. cyklus);
  rozšíření do 10 000 už proběhlo ve světě 3 (1. cyklus).

## Stavba

Každá mise zvlášť (`mise-01-…` až `mise-30-…`, 6 úloh + ukázka),
šablony úloh v `temata-velka-cisla.ts`, `temata-nasobeni-deleni.ts`,
`temata-zlomky-data.ts` a `temata-mereni-geometrie.ts`, společní
pomocníci v `pomocnici.ts` (stejné vzory jako předchozí světy:
deterministický seed, distraktorová pravidla, nápověda ve
3 krocích, žádný čas/trest/známky). Stovky až tisíce variací
na misi z ověřených šablon (naměřeno 629–3 595 různých podpisů
úloh na 300 seedů × CZ/SK, `pocetVariaci: 70`).

Počítací vizuály kreslí kód (`VizualVypravy`: velké číslo po
řádech, písemné násobení a dělení, zlomkové pruhy, tabulka,
sloupcový graf, teploměr se zápornými teplotami, úhly, přímky,
osová souměrnost ve čtvercové síti, strany trojúhelníku, římské
číslice; dále obvod/obsah, mince, část celku a číselná osa
z předchozích světů); počet dílků/sloupců/buněk a hodnoty vždy
přesně podle zadání, inventura v `testy/vyprava-mise.test.ts`.
Záporné možnosti odpovědí jsou povolené jen u teploty.

Obrázek světa `assets/samova-vyprava.webp` (inventura
17. 12. 2026: Sam s batohem a mapou na cestě, rozcestník bez
textu, hory a vesnice, bez textu a čísel, ve stylu Sama) se
používá v příběhu a oslavě; nové generované obrázky nebyly potřeba.

Texty CZ/SK jako samostatné lokalizace (`texty-cs.ts`,
`texty-sk.ts`, 397 klíčů).

Chybí: pedagogická revize, test s dítětem na zařízení, APK,
SK revize rodilým mluvčím, ověření řazení Didaktis 4 z obsahu.
