# Web

Webový obal generuje Expo/Metro ze společného TypeScript zdroje
(React Native Web). Žádná PWA, žádné ručně psané HTML; web počítá
s připojením, offline režim patří do APK.

Webová aplikace běží pod cestou /app/ obslužného webu
(matematika.tatovacesta.cz/app/), proto má Expo v app.json
experiments.baseUrl = "/app" — bez toho export odkazuje JS a obrázky
z kořene domény a aplikace nenaběhne (oprava 16. 12. 2026).

Zdroj obslužného webu (CZ+SK, generuje statické stránky) je
v web/obsluzny-web/; obrázky assets/*.webp se do repa snapshotem
nepushují (binární), zůstávají lokálně.
