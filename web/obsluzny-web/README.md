# Matematika se Samem — obslužný web (0.7.0, světy 1.–5. třídy)

Stav 17. 12. 2026: texty CZ+SK aktualizované na aplikaci 0.7.0 —
pět světů, 126 misí a 104 dovedností. Web je neveřejný (meta noindex
i hlavička X-Robots-Tag v Caddyfile balíčku) a nese upozornění, že
pedagogická revize teprve proběhne a nic není odborně schválené.
Nasazená verze na matematika.tatovacesta.cz se tímhle lokálním
stavem nemění; nasazení až po Jiřího schválení konkrétního balíčku.

Modulárně v TypeScriptu, žádné ručně psané HTML jako zdroj;
`npm run build` generuje statický web do `dist/`. Texty CZ a SK
zvlášť v `src/obsah/`, obsahové bloky mají ID pro pozdější editaci
ze Synthesis Controlu. Obrázky jsou kopie z aplikace. Vzhled:
společný design system aplikací se Samem, světlý/tmavý/OLED režim,
mobil především.

Stránky CZ i SK: úvod (karty všech pěti světů), pro rodiče, stažení,
podpora, ochrana soukromí, podmínky, verze a změny.
