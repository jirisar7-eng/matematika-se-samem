# 3. třída — Samova dílna

30 misí a 26 dovedností. Řazení učiva podle náhradního zdroje
Matýskova matematika (Nová škola, aktuální doložka MŠMT) 7. a 8. díl
a RVP ZV, protože řazení kapitol hlavní inspirace Didaktis
Matematika pro život 3 není veřejně ověřené (NOT_VERIFIED,
kapitola 02 v Notionu; sada vyšla na podzim 2025, doložka
č. j. MSMT-13137/2025-3). Texty a úlohy jsou původní se Samem,
nic se z učebnic nekopíruje; učebnice jsou inspirace řazení
a terminologie, princip Didaktis „nejdřív zkušenost, pak pravidlo“
drží tok mise příběh → ukázka → společně → samostatně → oslava.

## Pořadí misí

1. Návrat do městečka (opakování 2. třídy v příběhu)
2. Počítání do sta (sčítání a odčítání do 100 s přechodem desítky)
3. Peníze v dílně (CZ koruny / SK centy a eura)
4. Písemné sčítání (pod sebou, 2- i 3ciferná čísla)
5. Písemné odčítání
6. První police (souhrnná mise příběhu)
7. Řady po dvou a po třech (násobilka a dělení 2, 3; polovina, třetina)
8. Nula, jedna a desítka (0, 1, 10; desetina)
9. Čtyřky a pětky (4, 5; čtvrtina, pětina)
10. Šestky a sedmičky (6, 7; část celku)
11. Osmičky a devítky (8, 9; část celku)
12. Celá násobilka (smíšené násobení a dělení, část celku)
13. Závorky a pořadí (závorka první, násobení před sčítáním)
14. Hodiny a kalendář (čtvrt/tři čtvrtě, převody času, kalendář)
15. Zkouška správnosti (chybějící číslo, inverzní operace)
16. Čísla do tisíce (stovky/desítky/jednotky, rozklad, sousedé;
    SK rozšíření do 10 000 — viz níže)
17. Porovnávání a řady (porovnávání, sudá/lichá, číselné řady)
18. Asi kolik? Zaokrouhlujeme (na desítky a stovky, odhad)
19. Počítání do tisíce (zpaměti)
20. Písemně do tisíce (3ciferná čísla pod sebou)
21. Druhá police (souhrnná mise příběhu)
22. Násobení rozkladem (mimo násobilku, ·10/100, úvod písemného)
23. Dělení rozkladem (mimo násobilku, :10/100)
24. Dělení se zbytkem (podíl a zbytek, zbytek < dělitel)
25. Jednotky délky (mm, cm, m, km a převody)
26. Vážení a přelévání (g/kg, ml/l a převody)
27. Zlomky v dílně (část celku, zápis zlomku, část z množství)
28. Obvod a plocha (obvod obdélníku/čtverce, plocha v čtvercové síti)
29. Tělesa a čtvercová síť (tělesa, stavby z krychlí, cesta v síti)
30. Velká zakázka (závěrečná souhrnná mise: slovní úlohy o více
    krocích a obvod)

Geometrie je samostatná linie na konci (Matýskova Geometrie
nevyžaduje návaznost), zlomky průběžně jako část celku už
u násobilky a souhrnně v misi 27.

## Slovenština (samostatná lokalizace, ne překlad)

- Terminologie 1. cyklu: sčítanie, odčítanie, násobilka,
  slovné úlohy, štvorcová sieť, prirodzené čísla, párne/nepárne.
- Peníze v centoch a eurách (100 centov = 1 euro), čeština
  v korunách a stokorunách.
- **Rozšíření číselného oboru do 10 000** (SK 1. cyklus 1.–3. ročník,
  kapitola 02): mise 16–18 a 21 generují ve slovenštině i tisíce
  (řádová hodnota, porovnávání, řady, zaokrouhlování), český obor
  zůstává do 1 000. Generátor mise proto dostává jazyk
  (`generuj(seed, jazyk)`), světy 1–2 ho ignorují.

## Stavba

Každá mise zvlášť (`mise-01-…` až `mise-30-…`, 6 úloh + ukázka),
šablony úloh v `temata-cisla.ts`, `temata-operace.ts`,
`temata-nasobeni-deleni.ts` a `temata-mereni-geometrie.ts`,
společní pomocníci v `pomocnici.ts` (stejné vzory jako les
a městečko: deterministický seed, distraktorová pravidla,
nápověda ve 3 krocích, žádný čas/trest/známky). Desítky až
stovky variací na misi z ověřených šablon (naměřeno 78–1 799
různých podpisů úloh na 300 seedů, `pocetVariaci: 70`).

Počítací vizuály kreslí kód (`PocitaciVizual` + `VizualMestecka`
+ `VizualDilny`: stovkové desky a svazky, písemné počítání pod
sebou, obvod, plocha ve čtvercové síti, kalendář, řady šroubků,
krabice hřebíků, mince, část celku, hodiny, tělesa, stavby);
počet kusů vždy přesně podle zadání, inventura
v `testy/dilna-mise.test.ts`. Vizuál části celku už nenese
popisek zlomku pod obrázkem (dítě dílky počítá, neopisuje
odpověď) — platí i pro svět 2.

Obrázek světa `assets/samova-dilna.webp` (inventura 17. 12. 2026:
Sam u ponku s pravítkem, kostkami a nářadím, bez textu a čísel,
ve stylu Sama) se používá v příběhu a oslavě; nové generované
obrázky nebyly potřeba.

Texty CZ/SK jako samostatné lokalizace (`texty-cs.ts`,
`texty-sk.ts`, 330 klíčů).

Chybí: pedagogická revize, test s dítětem na zařízení, APK,
SK revize rodilým mluvčím, ověření řazení Didaktis 3 z obsahu.
