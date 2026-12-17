# 2. třída — Samovo městečko a obchod

27 misí a 21 dovedností v pořadí učiva podle Didaktis Matematika
pro život 2, 1. díl (ověřené z Jiřího fotek obsahu, kapitola 02
v Notionu), násobení a dělení na závěr podle náhradního zdroje
Matýskova matematika. Texty a úlohy jsou původní se Samem, nic se
z učebnic nekopíruje; učebnice jsou inspirace řazení a terminologie.

## Pořadí misí

1. Návrat do lesa (opakování 1. třídy v příběhu)
2. Přes desítku tam (sčítání do 20 s přechodem)
3. Přes desítku zpět (odčítání do 20 s přechodem)
4. Stavby z krychlí
5. Závorky v obchodě
6. Samův den v městečku (souhrnná mise, Zopakuj si 1)
7. Čáry, přímka a bod
8. Ulice sta čísel (přirozená čísla do 100)
9. Asi kolik? Zaokrouhlujeme (na desítky)
10. Desítky v obchodě (sčítání a odčítání desítek do 100)
11. Trh v městečku (souhrnná mise, Zopakuj si 2 a 3)
12. Hodiny na věži (jednotky času)
13. Úsečky a měření (porovnávání úseček)
14. Cesta čtvercovou sítí (algoritmy)
15. Den v městečku (souhrnná mise, Zopakuj si 4)
16. Do sta bez přechodu
17. Dvě dvojciferná čísla (bez přechodu desítky)
18. Mince v obchodě (CZ koruny, SK centy/eura)
19. Nákupní den (souhrnná mise, Zopakuj si 5)
20. Jehlan a kužel (rozšiřující učivo)
21. Matematické zebry (logické bonusy)
22. Oslava městečka (souhrnná mise, Zopakuj si 6)
23. Řady v obchodě: dvojky a trojky (násobení a dělení 2, 3)
24. Jedna a nula (násobení a dělení 1, 0)
25. Čtyřky, pětky a desítky (4, 5, 10)
26. Velké řady: šestky až devítky (6–9)
27. Samův obchod (závěrečná souhrnná mise)

Násobení a dělení se vyvozuje postupně 2, 3, 1, 0, 4, 5, 10, 6–9
vždy i jako část celku (polovina, třetina, čtvrtina…) podle řazení
Matýskovy matematiky (náhradní zdroj s aktuální doložkou MŠMT,
kapitola 02 v Notionu); v Didaktis 2/1 násobení a dělení nejsou.

## Stavba

Každá mise zvlášť (`mise-01-…` až `mise-27-…`, 6 úloh + ukázka),
šablony úloh v `temata-pocitani.ts`, `temata-geometrie.ts`
a `temata-nasobeni.ts`, společní pomocníci v `pomocnici.ts`
(stejné vzory jako Samův les: deterministický seed, distraktorová
pravidla, nápověda ve 3 krocích, žádný čas/trest/známky).
Počítací vizuály kreslí kód (`PocitaciVizual` + `VizualMestecka`:
desítkové svazky, číselná osa, stavby z krychlí, čáry, hodiny,
úsečky, čtvercová síť, mince, část celku, tělesa); počet kusů
vždy přesně podle zadání, inventura v `testy/mestecko-mise.test.ts`.
Obrázek světa `assets/mestecko-obchod.webp` se používá v příběhu
a oslavě; nové generované obrázky nebyly potřeba (inventura:
všechny počítací vizuály jsou kódové s přesným počtem).

Texty CZ/SK jako samostatné lokalizace (`texty-cs.ts`,
`texty-sk.ts`, 321 klíčů): slovenština má vlastní terminologii
(sčítanie, odčítanie, násobilka, slovné úlohy, štvorcová sieť,
prirodzené čísla) a mince v centoch (100 centov = 1 euro),
čeština mince v korunách. Číselný obor 2. ročníku do 100 je
součástí slovenského 1. cyklu (do 10 000 na konci cyklu).

Vizuální QA 16. 12. 2026 večer: 585 screenshotů (544 CZ mobil
390/tablet 820 — všech 27 misí; 41 SK mobil), všechny
prohlédnuté, vady opravené a přefotografované
(`~/workspace/proactivity/matematika-svet2-qa-2026-12-16/`).
Testy 38/38, typecheck bez chyb (16. 12. 2026).

Chybí: pedagogická revize, test s dítětem na zařízení, APK,
SK revize rodilým mluvčím.

## Grafické městečko (prototyp 17. 12. 2026, lokálně)

Jiřího návrh: městečko je na začátku staré a rozpadlé a každá hotová
mise odemkne nový vzhled příslušného domečku. Model: 9 budov po
3 misích (1–3 Brána z lesa, 4–6 Dílna stavitelů, 7–9 Ulice sta
čísel, 10–12 Tržnice s věží, 13–15 Měřičský dům, 16–18 Obchůdek,
19–21 Pekárna, 22–24 Slavnostní radnice, 25–27 Samův obchod).
Každá budova má 4 vzhledy: 0 rozpadlá, 1 po první misi (střecha),
2 po druhé (fasáda a okna), 3 po třetí (opraveno, zahrada a výzdoba).
Stav se odvozuje z nálepek dokončených misí profilu (`budovy.ts`),
oprava se nikdy neztratí a opakování mise nic neodečítá.

Mapa je výchozí zobrazení světa; ťuknutí na budovu otevře její
3 mise. Seznam misí zůstává přepínačem jako přístupná alternativa.
Scéna je jeden obrázek celého městečka (`assets/mestecko-scena/pozadi.webp`)
a 36 výřezů budov `assets/mestecko-scena/*.webp` (9 budov × 4 stupně)
na pevných pozicích, generované ve stylu Sama bez textu a čísel.
Vzhled schválený Jiřím 17. 12. 2026.
