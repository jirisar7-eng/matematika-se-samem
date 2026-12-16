import type { Obsah } from './typy.ts';

export const CS: Obsah = {
  jazyk: 'cs', nazev: 'Matematika se Samem', motto: 'Škola hrou pro 1.–5. třídu',
  navigace: [
    { slug: '', popisek: 'Úvod' }, { slug: 'pro-rodice', popisek: 'Pro rodiče' },
    { slug: 'stazeni', popisek: 'Stažení' }, { slug: 'podpora', popisek: 'Podpora' },
    { slug: 'verze', popisek: 'Verze a změny' },
  ],
  temaPopisek: 'Vzhled',
  navrhUpozorneni: 'Aplikace je ve vývoji a tenhle web je zatím neveřejný (noindex). Pedagogická revize teprve proběhne a nic tu není odborně schválené.',
  paticka: 'Matematika se Samem — škola hrou. Kontakt: sam@tatovacesta.cz',
  stranky: [
    { slug: '', titulek: 'Matematika se Samem — škola hrou', popis: 'Dítě si hraje se Samem a přitom se učí počítat. Mise pro 1.–5. třídu, bez známek a časového tlaku.', bloki: [
      { id: 'uvod.hero', nadpis: 'Vypadá to jako hra. Uvnitř je matematika.', text: 'Sam je štěně, které dítě provází lesem, městečkem i obchodem. Dítě sbírá jablka, nakupuje, měří a staví — a přitom se učí počítat. Žádné známky, žádný časový tlak, žádný trest za chybu.' },
      { id: 'uvod.jak', nadpis: 'Jak mise fungují', seznam: ['Krátký příběh se Samem, ukázka, společný pokus a pak samostatné úlohy.', 'Jedna úloha najednou, velké písmo a klidné ovládání vhodné i pro děti s PAS a ADHD.', 'Nápověda ve třech krocích — Sam poradí, ale odpověď neprozradí hned.', 'Předčítání zadání hlasem zařízení v češtině i slovenštině.', 'Odměna za snahu a dokončení, ne jen za bezchybnost. Žádné loot boxy ani žebříčky.'] },
      { id: 'uvod.svet1', nadpis: 'Samův les — 1. třída', text: 'Počítání do 5 a do 10 včetně nuly, porovnávání, rozklad čísla, sčítání a odčítání do 10, čísla do 20, tvary a slovní úlohy. 9 misí je hotových.' },
      { id: 'uvod.svet2', nadpis: 'Samovo městečko a obchod — 2. třída', text: 'Přechod přes desítku, stavby z krychlí, závorky, čáry a úsečky, čísla do 100, hodiny, mince a vyvození násobení a dělení. 27 misí je hotových.' },
      { id: 'uvod.dalsi', nadpis: 'Další světy se připravují', text: 'Samova dílna pro 3. třídu, Samova výprava pro 4. třídu a Samova kuchyně a laboratoř pro 5. třídu zatím nejsou hotové. Řazení učiva vychází z učebnicové řady Matematika pro život (Didaktis) a z RVP; úlohy jsou původní, texty učebnic se nekopírují.' },
    ] },
    { slug: 'pro-rodice', titulek: 'Pro rodiče — Matematika se Samem', popis: 'PIN, soukromí a přehled dovedností. Bez reklam, chatu a volné AI.', bloki: [
      { id: 'rodice.uvod', nadpis: 'Pro rodiče', text: 'Účet zakládá rodič, děti mají profily pod ním. Přihlášení je dobrovolné — bez účtu aplikace funguje lokálně v zařízení.' },
      { id: 'rodice.pin', nadpis: 'PIN a rodičovská část', text: 'Nastavení, přehled dovedností a záloha jsou za rodičovským PINem. PIN se nikdy nesynchronizuje ani neukládá v čitelné podobě.' },
      { id: 'rodice.soukromi', nadpis: 'Soukromí dítěte', seznam: ['Žádné reklamy, žádný chat, žádná volná AI pro děti, žádné externí odkazy pro dítě.', 'Údaje na server jen se souhlasem rodiče; po odvolání souhlasu výmaz.', 'Statistiky jen jako anonymní souhrny.', 'Veřejná data, jako je počasí nebo kurz eura, se stahují bez údajů o dítěti a bez zjišťování polohy.'] },
      { id: 'rodice.prehled', nadpis: 'Přehled dovedností', text: 'Rodič vidí pokrok podle dovedností slovy — nová, učí se, zvládá, jistá. Dítě žádné úrovně ani procenta nevidí a nikdy viditelně neklesá.' },
    ] },
    { slug: 'stazeni', titulek: 'Stažení — Matematika se Samem', popis: 'Android APK je ve vnitřním testu, webová verze běží na /app/.', bloki: [
      { id: 'stazeni.uvod', nadpis: 'Stažení', text: 'Matematika se Samem bude fungovat na webu a jako Android aplikace (APK) se stejným obsahem. Offline hraní patří APK.' },
      { id: 'stazeni.apk', nadpis: 'Android (APK)', text: 'Verze 0.3.1 je zatím jen vnitřní testovací APK pro ověření na zařízení. Veřejný odkaz ke stažení zatím neexistuje — až bude verze připravená pro rodiče, objeví se tady.' },
      { id: 'stazeni.web', nadpis: 'Webová verze', text: 'Webová verze aplikace 0.3.1 běží na adrese /app/ tohoto webu a potřebuje připojení. Je to vnitřní test, ne veřejné vydání.' },
    ] },
    { slug: 'podpora', titulek: 'Podpora — Matematika se Samem', popis: 'Kontakt a časté dotazy.', bloki: [
      { id: 'podpora.uvod', nadpis: 'Podpora a kontakt', text: 'Napište nám na sam@tatovacesta.cz. Zpětná vazba od rodičů i učitelů je vítaná — hlavně co dítěti sedělo a co ne.' },
      { id: 'podpora.faq', nadpis: 'Časté dotazy', seznam: ['Pro jaký věk aplikace je? Pro 1.–5. třídu, světy pro 1. a 2. třídu jsou hotové, další se připravují.', 'Funguje offline? APK ano. Webová verze bude potřebovat připojení.', 'Je v aplikaci AI? Dítě žádnou volnou AI nepoužívá. Úlohy vznikají z ověřených šablon.', 'Kolik to stojí? Ceny ani licence zatím nejsou rozhodnuté.'] },
    ] },
    { slug: 'soukromi', titulek: 'Ochrana soukromí — Matematika se Samem', popis: 'Jak nakládáme s údaji. Návrh před veřejným vydáním.', bloki: [
      { id: 'soukromi.uvod', nadpis: 'Ochrana soukromí', text: 'Toto je návrh zásad před veřejným vydáním webu a aplikace; před veřejným vydáním projde právní revizí.' },
      { id: 'soukromi.zasady', nadpis: 'Zásady', seznam: ['Bez účtu zůstávají data v zařízení.', 'Účet zakládá rodič; údaje na server jen s jeho souhlasem a po odvolání výmaz.', 'PIN, hesla a tokeny se nesynchronizují a do zálohy nepatří.', 'Žádné reklamy, sledování dítěte ani prodej údajů.', 'Kontakt pro dotazy: sam@tatovacesta.cz.'] },
    ] },
    { slug: 'podminky', titulek: 'Podmínky — Matematika se Samem', popis: 'Podmínky používání. Návrh před veřejným vydáním.', bloki: [
      { id: 'podminky.uvod', nadpis: 'Podmínky používání', text: 'Toto je návrh podmínek před veřejným vydáním; před veřejným vydáním projde právní revizí. Aplikace je vzdělávací pomůcka a nenahrazuje výuku ve škole ani odborné posouzení.' },
      { id: 'podminky.zasady', nadpis: 'Základní pravidla', seznam: ['Aplikaci pro dítě nastavuje rodič nebo zákonný zástupce.', 'Obsah je původní; učebnice slouží jen jako inspirace řazení učiva.', 'Vnitřní testovací verze se poskytují bez záruky a mohou obsahovat chyby.'] },
    ] },
    { slug: 'verze', titulek: 'Verze a změny — Matematika se Samem', popis: 'Přehled verzí aplikace.', bloki: [
      { id: 'verze.uvod', nadpis: 'Verze a změny', text: 'Verze webu a APK se vedou zvlášť. Tady je stav aplikace.' },
      { id: 'verze.seznam', nadpis: 'Aplikace', seznam: ['0.3.1 — svět 2. třídy Samovo městečko a obchod (27 misí), předčítání, veřejná data počasí a kurzu; vnitřní test APK a webové verze na /app/.', '0.2.0 — prototyp Samova lesa pro 1. třídu (9 misí).', '0.1.0 — základ aplikace: profily, PIN, mapa světů, rodičovská část.'] },
    ] },
  ],
};
