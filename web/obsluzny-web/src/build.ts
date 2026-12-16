// Build: generuje statický web do dist/ z TypeScript obsahu (žádné ruční HTML).
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { CS } from './obsah/cs.ts';
import { SK } from './obsah/sk.ts';
import { vykresliStranku } from './sablony/stranka.ts';

const koren = new URL('..', import.meta.url).pathname;
rmSync(`${koren}dist`, { recursive: true, force: true });
mkdirSync(`${koren}dist`, { recursive: true });
cpSync(`${koren}assets`, `${koren}dist/assets`, { recursive: true });

let pocet = 0;
for (const obsah of [CS, SK]) {
  const zaklad = obsah.jazyk === 'sk' ? 'dist/sk' : 'dist';
  for (const stranka of obsah.stranky) {
    const slozka = stranka.slug ? `${koren}${zaklad}/${stranka.slug}` : `${koren}${zaklad}`;
    mkdirSync(slozka, { recursive: true });
    writeFileSync(`${slozka}/index.html`, vykresliStranku(obsah, stranka));
    pocet++;
  }
}
console.log(`Build hotový: ${pocet} stránek CZ+SK v dist/`);
