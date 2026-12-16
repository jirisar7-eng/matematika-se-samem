// Společný design system aplikací se Samem (stejné tokeny jako aplikace).
export const CSS = `
:root{--pozadi:#FFF9F0;--povrch:#fff;--ztlumeny:#F3E9D7;--text:#2B2118;--text2:#6B5D4F;--okraj:#E7D9C4;--primarni:#B84A24;--naprimarni:#fff;--akcent:#E8A93D;--koral:#D96A4E}
[data-tema=tmavy]{--pozadi:#1C1712;--povrch:#2A211A;--ztlumeny:#3A2E24;--text:#F7EFE3;--text2:#C9B8A3;--okraj:#4A3A2C;--primarni:#F0916B;--naprimarni:#33160A;--akcent:#F2BC5C;--koral:#F0916B}
[data-tema=oled]{--pozadi:#000;--povrch:#0A0A0A;--ztlumeny:#161616;--text:#fff;--text2:#B8B8B8;--okraj:#2A2A2A;--primarni:#F0916B;--naprimarni:#000;--akcent:#F2BC5C;--koral:#F0916B}
*{box-sizing:border-box}body{margin:0;background:var(--pozadi);color:var(--text);font:400 19px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:var(--primarni)}img{max-width:100%;height:auto;display:block}
.obal{max-width:980px;margin:0 auto;padding:0 20px 48px}
header{position:sticky;top:0;background:var(--pozadi);border-bottom:4px solid var(--akcent);z-index:5}
.hlavicka{max-width:980px;margin:0 auto;padding:12px 20px;display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.logo{display:flex;gap:12px;align-items:center;font-weight:800;font-size:22px;color:var(--text);text-decoration:none;margin-right:auto}
.logo img{width:52px;height:52px;object-fit:cover;border-radius:16px;border:3px solid var(--akcent)}
.logo .cisla{background:var(--primarni);color:var(--naprimarni);font-size:15px;font-weight:800;border-radius:10px;padding:4px 8px;letter-spacing:2px}
nav{display:flex;flex-wrap:wrap;gap:6px}nav a{padding:10px 14px;border-radius:999px;text-decoration:none;color:var(--text);font-size:17px}
nav a[aria-current]{background:var(--primarni);color:var(--naprimarni);font-weight:700}
nav a:hover{background:var(--ztlumeny)}nav a[aria-current]:hover{background:var(--primarni)}
.tema{border:1px solid var(--okraj);background:var(--povrch);color:var(--text);border-radius:999px;padding:10px 16px;font-size:17px;cursor:pointer;min-height:48px}
.hero{display:grid;gap:24px;padding:36px 0 8px}.hero h1{font-size:clamp(34px,7vw,54px);line-height:1.12;margin:0}
.hero p{font-size:22px;color:var(--text2);margin:0}.hero-obrazek{position:relative}.hero img{border-radius:28px;border:5px solid var(--akcent);transform:rotate(-2deg);box-shadow:10px 12px 0 var(--ztlumeny)}
.hero-cisla{position:absolute;right:10px;bottom:14px;display:flex;gap:8px}.hero-cisla span{width:52px;height:52px;display:grid;place-items:center;font-size:26px;font-weight:800;border-radius:14px;color:#2B2118;background:var(--akcent);box-shadow:0 4px 0 rgba(0,0,0,.18)}.hero-cisla span:nth-child(2){background:var(--koral);color:#fff;transform:rotate(6deg)}.hero-cisla span:nth-child(3){transform:rotate(-6deg)}
@media(min-width:760px){.hero{grid-template-columns:1.05fr .95fr;align-items:center}}
h1{font-size:clamp(32px,6vw,46px);line-height:1.15;margin:34px 0 14px}h2{font-size:28px;margin:30px 0 10px}h2::before{content:'+ ';color:var(--primarni);font-weight:800}h3{font-size:22px;margin:0 0 8px}
.karty{display:grid;gap:16px;margin:20px 0}@media(min-width:700px){.karty{grid-template-columns:1fr 1fr}}
.karta{background:var(--povrch);border:2px solid var(--okraj);border-top:6px solid var(--akcent);border-radius:24px;padding:22px}
.karta img{border-radius:18px;margin-bottom:14px;aspect-ratio:16/10;object-fit:cover;width:100%}
.karta p{margin:6px 0;color:var(--text2);font-size:18px}
.stitek{display:inline-block;background:var(--akcent);color:#2B2118;font-weight:700;border-radius:999px;padding:3px 12px;font-size:15px}
.stitek.cek{background:var(--ztlumeny);color:var(--text2)}
.upozorneni{background:var(--ztlumeny);border:1px solid var(--okraj);border-radius:24px;padding:20px 22px;margin:24px 0;font-size:18px}
.tlacitko{display:inline-block;background:var(--primarni);color:var(--naprimarni);font-weight:800;text-decoration:none;border-radius:16px;padding:15px 26px;font-size:19px;margin:6px 8px 6px 0;box-shadow:0 4px 0 rgba(0,0,0,.22)}
.tlacitko.vedlejsi{background:var(--povrch);color:var(--text);border:1px solid var(--okraj)}
ul{padding-left:24px}li{margin:8px 0}
footer{border-top:1px solid var(--okraj);margin-top:44px;padding:26px 0 8px;color:var(--text2);font-size:17px}
footer nav a{font-size:16px;padding:8px 10px}
:focus-visible{outline:3px solid var(--akcent);outline-offset:2px}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
`;
export const JS_TEMA = `
(function(){var t=localStorage.getItem('tema-matematika');if(t)document.documentElement.dataset.tema=t;
document.addEventListener('click',function(e){var b=e.target.closest('[data-tema-tlacitko]');if(!b)return;
var poradi=['svetly','tmavy','oled'];var nyni=document.documentElement.dataset.tema||'svetly';
var dalsi=poradi[(poradi.indexOf(nyni)+1)%3];document.documentElement.dataset.tema=dalsi;
localStorage.setItem('tema-matematika',dalsi);b.textContent=b.dataset.popisek+': '+dalsi;});})();
`;
