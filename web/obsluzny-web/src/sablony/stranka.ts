import { CSS, JS_TEMA } from '../design/tokeny.ts';
import type { Blok, Obsah, Stranka } from '../obsah/typy.ts';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const SVETY: Record<string, { img: string; hotovo: boolean }> = {
  'uvod.svet1': { img: 'samuv-les-jablka.webp', hotovo: true },
  'uvod.svet2': { img: 'mestecko-obchod.webp', hotovo: true },
  'uvod.svet3': { img: 'samova-dilna.webp', hotovo: true },
  'uvod.svet4': { img: 'samova-vyprava.webp', hotovo: true },
  'uvod.svet5': { img: 'kuchyne-vazeni.webp', hotovo: true },
};

function blokHtml(b: Blok, koren: string, hotovoPopisek: string, pripravujePopisek: string): string {
  const svet = SVETY[b.id];
  const seznam = b.seznam ? `<ul>${b.seznam.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  const text = b.text ? `<p>${esc(b.text)}</p>` : '';
  if (svet) {
    const stitek = svet.hotovo
      ? `<span class="stitek">${hotovoPopisek}</span>`
      : `<span class="stitek cek">${pripravujePopisek}</span>`;
    return `<section class="karta" data-blok="${b.id}"><img src="${koren}assets/${svet.img}" alt="Sam" loading="lazy">${stitek}<h3>${esc(b.nadpis ?? '')}</h3>${text}</section>`;
  }
  return `<section data-blok="${b.id}">${b.nadpis ? `<h2>${esc(b.nadpis)}</h2>` : ''}${text}${seznam}</section>`;
}

export function vykresliStranku(o: Obsah, s: Stranka): string {
  const jeSk = o.jazyk === 'sk';
  const hloubka = (jeSk ? 1 : 0) + (s.slug ? 1 : 0);
  const koren = hloubka === 0 ? './' : '../'.repeat(hloubka);
  const zaklad = jeSk ? 'sk/' : '';
  const odkaz = (slug: string) => `${koren}${zaklad}${slug ? slug + '/' : ''}`;
  const nav = o.navigace.map((n) =>
    `<a href="${odkaz(n.slug)}"${n.slug === s.slug ? ' aria-current="page"' : ''}>${esc(n.popisek)}</a>`).join('');
  const druhyJazyk = jeSk
    ? `<a href="${koren}" hreflang="cs">Česky</a>`
    : `<a href="${koren}sk/" hreflang="sk">Slovensky</a>`;
  const hotovo = jeSk ? 'Hotové' : 'Hotovo';
  const pripravuje = jeSk ? 'Pripravuje sa' : 'Připravuje se';
  const jeUvod = s.slug === '';
  const hero = jeUvod ? s.bloki[0] : null;
  const zbytek = jeUvod ? s.bloki.slice(1) : s.bloki;
  const karty = zbytek.filter((b) => SVETY[b.id]);
  const ostatni = zbytek.filter((b) => !SVETY[b.id]);
  const telo = [
    hero ? `<div class="hero"><div><h1>${esc(hero.nadpis ?? '')}</h1><p>${esc(hero.text ?? '')}</p>
      <p style="margin-top:20px"><a class="tlacitko" href="${odkaz(o.navigace[2].slug)}">${esc(o.navigace[2].popisek)}</a>
      <a class="tlacitko vedlejsi" href="${odkaz(o.navigace[1].slug)}">${esc(o.navigace[1].popisek)}</a></p></div>
      <div class="hero-obrazek"><img src="${koren}assets/sam-ucitel.webp" alt="Sam v kostýmu učitele"><div class="hero-cisla" aria-hidden="true"><span>1</span><span>2</span><span>3</span></div></div></div>` : '',
    ...ostatni.slice(0, 1).map((b) => blokHtml(b, koren, hotovo, pripravuje)),
    karty.length ? `<div class="karty">${karty.map((b) => blokHtml(b, koren, hotovo, pripravuje)).join('')}</div>` : '',
    ...ostatni.slice(1).map((b) => blokHtml(b, koren, hotovo, pripravuje)),
  ].join('\n');
  const pravni = jeSk
    ? [['sukromie', 'Ochrana súkromia'], ['podmienky', 'Podmienky']]
    : [['soukromi', 'Ochrana soukromí'], ['podminky', 'Podmínky']];
  return `<!DOCTYPE html>
<html lang="${jeSk ? 'sk' : 'cs'}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(s.titulek)}</title><meta name="description" content="${esc(s.popis)}">
<meta name="robots" content="noindex"><style>${CSS}</style></head>
<body>
<header><div class="hlavicka">
<a class="logo" href="${odkaz('')}"><img src="${koren}assets/sam-ucitel.webp" alt=""><span>${esc(o.nazev)}</span><span class="cisla" aria-hidden="true">123</span></a>
<nav aria-label="Hlavní">${nav}${druhyJazyk}</nav>
<button class="tema" data-tema-tlacitko data-popisek="${esc(o.temaPopisek)}">${esc(o.temaPopisek)}</button>
</div></header>
<main class="obal">
<div class="upozorneni" role="note">${esc(o.navrhUpozorneni)}</div>
${telo}
<footer><p>${esc(o.paticka)}</p><nav>${pravni.map(([slug, p]) => `<a href="${odkaz(slug)}">${p}</a>`).join('')}</nav></footer>
</main>
<script>${JS_TEMA}</script>
</body></html>`;
}
