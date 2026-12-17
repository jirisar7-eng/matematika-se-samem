import type { Obsah } from './typy.ts';

// Slovenská verzia je samostatná lokalizácia, nie preklad: eurá a centy,
// slovenská terminológia (sčítanie, odčítanie, násobilka, slovné úlohy).
export const SK: Obsah = {
  jazyk: 'sk', nazev: 'Matematika so Samom', motto: 'Škola hrou pre 1.–5. ročník',
  navigace: [
    { slug: '', popisek: 'Úvod' }, { slug: 'pre-rodicov', popisek: 'Pre rodičov' },
    { slug: 'stiahnutie', popisek: 'Stiahnutie' }, { slug: 'podpora', popisek: 'Podpora' },
    { slug: 'verzie', popisek: 'Verzie a zmeny' },
  ],
  temaPopisek: 'Vzhľad',
  navrhUpozorneni: 'Aplikácia je vo vývoji a tento web je zatiaľ neverejný (noindex). Pedagogická revízia ešte len prebehne a nič tu nie je odborne schválené.',
  paticka: 'Matematika so Samom — škola hrou. Kontakt: sam@tatovacesta.cz',
  stranky: [
    { slug: '', titulek: 'Matematika so Samom — škola hrou', popis: 'Dieťa sa hrá so Samom a pritom sa učí počítať. Misie pre 1.–5. ročník, bez známok a časového tlaku.', bloki: [
      { id: 'uvod.hero', nadpis: 'Vyzerá to ako hra. Vnútri je matematika.', text: 'Sam je šteniatko, ktoré dieťa sprevádza lesom, mestečkom, dielňou, výpravou aj kuchyňou. Dieťa zbiera jablká, nakupuje, meria, stavia a váži — a pritom sa učí počítať. Žiadne známky, žiadny časový tlak, žiadny trest za chybu.' },
      { id: 'uvod.jak', nadpis: 'Ako misie fungujú', seznam: ['Krátky príbeh so Samom, ukážka, spoločný pokus a potom samostatné úlohy.', 'Jedna úloha naraz, veľké písmo a pokojné ovládanie vhodné aj pre deti s PAS a ADHD.', 'Nápoveda v troch krokoch — Sam poradí, ale odpoveď neprezradí hneď.', 'Predčítanie zadania hlasom zariadenia v slovenčine aj češtine.', 'Odmena za snahu a dokončenie, nie len za bezchybnosť. Žiadne loot boxy ani rebríčky.'] },
      { id: 'uvod.svet1', nadpis: 'Samov les — 1. ročník', text: 'Počítanie do 5 a do 10 vrátane nuly, porovnávanie, rozklad čísla, sčítanie a odčítanie do 10, čísla do 20, tvary a slovné úlohy. 9 misií je hotových.' },
      { id: 'uvod.svet2', nadpis: 'Samovo mestečko a obchod — 2. ročník', text: 'Prechod cez desiatku, stavby z kociek, zátvorky, čiary a úsečky, prirodzené čísla do 100, hodiny, mince v centoch a vyvodenie násobilky a delenia. 27 misií je hotových.' },
      { id: 'uvod.svet3', nadpis: 'Samova dielňa — 3. ročník', text: 'Celá malá násobilka a delenie, písomné sčítanie a odčítanie, prirodzené čísla do 10 000, jednotky, zlomky ako časť celku, obvod a plocha. 30 misií je hotových.' },
      { id: 'uvod.svet4', nadpis: 'Samova výprava — 4. ročník', text: 'Veľké čísla do milióna, písomné násobenie a delenie, zlomky, obvod a obsah, tabuľky a grafy, geometria a rímske číslice. 30 misií je hotových.' },
      { id: 'uvod.svet5', nadpis: 'Samova kuchyňa a laboratórium — 5. ročník', text: 'Desatinné čísla, zlomky, veľké čísla do miliárd, grafy a priemer, geometria, jednotky a finančná gramotnosť v eurách a centoch. 30 misií je hotových. Celkom 126 misií pre 1.–5. ročník; úlohy sú pôvodné, texty učebníc sa nekopírujú.' },
    ] },
    { slug: 'pre-rodicov', titulek: 'Pre rodičov — Matematika so Samom', popis: 'PIN, súkromie a prehľad zručností. Bez reklám, chatu a voľnej AI.', bloki: [
      { id: 'rodice.uvod', nadpis: 'Pre rodičov', text: 'Účet zakladá rodič, deti majú profily pod ním. Prihlásenie je dobrovoľné — bez účtu aplikácia funguje lokálne v zariadení.' },
      { id: 'rodice.pin', nadpis: 'PIN a rodičovská časť', text: 'Nastavenia, prehľad zručností a záloha sú za rodičovským PINom. PIN sa nikdy nesynchronizuje ani neukladá v čitateľnej podobe.' },
      { id: 'rodice.soukromi', nadpis: 'Súkromie dieťaťa', seznam: ['Žiadne reklamy, žiadny chat, žiadna voľná AI pre deti, žiadne externé odkazy pre dieťa.', 'Údaje na server len so súhlasom rodiča; po odvolaní súhlasu výmaz.', 'Štatistiky len ako anonymné súhrny.', 'Verejné dáta, ako je počasie alebo kurz eura, sa sťahujú bez údajov o dieťati a bez zisťovania polohy.'] },
      { id: 'rodice.prehled', nadpis: 'Prehľad zručností', text: 'Rodič vidí pokrok podľa zručností slovami — nová, učí sa, zvláda, istá — s vysvetlením každej zručnosti, bez surových dát, známok a percent. Dieťa žiadne úrovne nevidí a nikdy viditeľne neklesá.' },
      { id: 'rodice.napoveda', nadpis: 'Nápoveda pre rodičov', seznam: ['Ako hrať: krátke misie, jedna úloha naraz, Sam najprv ukáže a potom pomáha nápovedou v troch krokoch. Stačí pár minút niekoľkokrát týždenne.', 'Chyba nie je trest: nič sa neodpočítava, Sam povzbudí a ponúkne inú cestu. Neopravujte hneď za dieťa.', 'Pokojné opakovanie: zručnosti sa po čase vrátia v inom príbehu, návrh na Domove sa dá vždy preskočiť — bez sérií a odpočtov.', 'Prístupnosť: väčší text, kontrastný režim, predčítanie a pokojný režim v Nastaveniach; veľké dotykové ciele, nič nebliká ani nebeží na čas.', 'Pracovný list na tlač nájdete v rodičovskej časti aplikácie; úlohy sú z overených šablón, bez dát dieťaťa, kľúč s odpoveďami je len pre rodičov.'] },
    ] },
    { slug: 'stiahnutie', titulek: 'Stiahnutie — Matematika so Samom', popis: 'Android APK je vo vnútornom teste, webová verzia beží na /app/.', bloki: [
      { id: 'stazeni.uvod', nadpis: 'Stiahnutie', text: 'Matematika so Samom bude fungovať na webe a ako Android aplikácia (APK) s rovnakým obsahom. Offline hranie patrí APK.' },
      { id: 'stazeni.apk', nadpis: 'Android (APK)', text: 'Verzia 0.7.0 je zatiaľ len vnútorná testovacia APK na overenie na zariadení. Verejný odkaz na stiahnutie zatiaľ neexistuje — keď bude verzia pripravená pre rodičov, objaví sa tu.' },
      { id: 'stazeni.web', nadpis: 'Webová verzia', text: 'Webová verzia aplikácie 0.7.0 beží na adrese /app/ tohto webu a potrebuje pripojenie. Je to vnútorný test, nie verejné vydanie.' },
    ] },
    { slug: 'podpora', titulek: 'Podpora — Matematika so Samom', popis: 'Kontakt a časté otázky.', bloki: [
      { id: 'podpora.uvod', nadpis: 'Podpora a kontakt', text: 'Napíšte nám na sam@tatovacesta.cz. Spätná väzba od rodičov aj učiteľov je vítaná — hlavne čo dieťaťu sedelo a čo nie.' },
      { id: 'podpora.faq', nadpis: 'Časté otázky', seznam: ['Pre aký vek aplikácia je? Pre 1.–5. ročník, všetkých päť svetov pre 1.–5. ročník je hotových (126 misií), čaká test na zariadení a revízia.', 'Funguje offline? APK áno. Webová verzia bude potrebovať pripojenie.', 'Je v aplikácii AI? Dieťa žiadnu voľnú AI nepoužíva. Úlohy vznikajú z overených šablón.', 'Koľko to stojí? Ceny ani licencie zatiaľ nie sú rozhodnuté.'] },
    ] },
    { slug: 'sukromie', titulek: 'Ochrana súkromia — Matematika so Samom', popis: 'Ako narábame s údajmi. Návrh pred verejným vydaním.', bloki: [
      { id: 'soukromi.uvod', nadpis: 'Ochrana súkromia', text: 'Toto je návrh zásad pred verejným vydaním webu a aplikácie; pred verejným vydaním prejde právnou revíziou.' },
      { id: 'soukromi.zasady', nadpis: 'Zásady', seznam: ['Bez účtu zostávajú dáta v zariadení.', 'Účet zakladá rodič; údaje na server len s jeho súhlasom a po odvolaní výmaz.', 'PIN, heslá a tokeny sa nesynchronizujú a do zálohy nepatria.', 'Žiadne reklamy, sledovanie dieťaťa ani predaj údajov.', 'Kontakt pre otázky: sam@tatovacesta.cz.'] },
    ] },
    { slug: 'podmienky', titulek: 'Podmienky — Matematika so Samom', popis: 'Podmienky používania. Návrh pred verejným vydaním.', bloki: [
      { id: 'podminky.uvod', nadpis: 'Podmienky používania', text: 'Toto je návrh podmienok pred verejným vydaním; pred verejným vydaním prejde právnou revíziou. Aplikácia je vzdelávacia pomôcka a nenahrádza výučbu v škole ani odborné posúdenie.' },
      { id: 'podminky.zasady', nadpis: 'Základné pravidlá', seznam: ['Aplikáciu pre dieťa nastavuje rodič alebo zákonný zástupca.', 'Obsah je pôvodný; učebnice slúžia len ako inšpirácia radenia učiva.', 'Vnútorné testovacie verzie sa poskytujú bez záruky a môžu obsahovať chyby.'] },
    ] },
    { slug: 'verzie', titulek: 'Verzie a zmeny — Matematika so Samom', popis: 'Prehľad verzií aplikácie.', bloki: [
      { id: 'verze.uvod', nadpis: 'Verzie a zmeny', text: 'Verzie webu a APK sa vedú zvlášť. Tu je stav aplikácie.' },
      { id: 'verze.seznam', nadpis: 'Aplikácia', seznam: ['0.7.0 — svet 5. ročníka Samova kuchyňa a laboratórium (30 misií); celkom 126 misií a 104 zručností pre 1.–5. ročník v slovenčine aj češtine; vnútorný test, pedagogická a právna revízia ešte len prebehne.', '0.6.0 — svet 4. ročníka Samova výprava (30 misií); vnútorný test.', '0.5.0 — svet 3. ročníka Samova dielňa (30 misií); vnútorný test.', '0.4.1 — rozšírené testy a audity svetov 1–2, ochrana PINu a zálohy; vnútorný test.', '0.4.0 — rodičovský prehľad zručností slovami, prístupnosť (veľkosť textu, kontrast), tabletové rozloženie, nápoveda pre rodičov, funkčná zbierka nálepiek a častí mapy, pokojné opakovanie a pracovný list na tlač; vnútorný test.', '0.3.1 — svet 2. ročníka Samovo mestečko a obchod (27 misií), predčítanie, verejné dáta počasia a kurzu; vnútorný test APK a webovej verzie na /app/.', '0.2.0 — prototyp Samovho lesa pre 1. ročník (9 misií).', '0.1.0 — základ aplikácie: profily, PIN, mapa svetov, rodičovská časť.'] },
    ] },
  ],
};
