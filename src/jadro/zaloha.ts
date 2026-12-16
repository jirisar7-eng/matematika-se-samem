import { migruj } from './uloziste.ts';
import type { StavAplikace } from './typy.ts';

// Zaloha nikdy neobsahuje PIN, jeho hash ani sul.
export interface Zaloha {
  format: 'matematika-se-samem-zaloha';
  verze: 1;
  exportovano: string;
  data: Omit<StavAplikace, 'pin'>;
}

export function vytvorZalohu(stav: StavAplikace, ted: Date = new Date()): Zaloha {
  const { pin: _pin, ...bezPinu } = stav;
  return { format: 'matematika-se-samem-zaloha', verze: 1, exportovano: ted.toISOString(), data: bezPinu };
}

export function exportujZalohu(stav: StavAplikace): string {
  return JSON.stringify(vytvorZalohu(stav), null, 2);
}

// Obnova zachova soucasny PIN zarizeni; cizi PIN ze zalohy se nikdy neprebira.
export function obnovZeZalohy(text: string, soucasny: StavAplikace): StavAplikace {
  const parsed = JSON.parse(text) as Partial<Zaloha>;
  if (parsed.format !== 'matematika-se-samem-zaloha' || !parsed.data) {
    throw new Error('Neplatny format zalohy.');
  }
  const obnoveny = migruj(parsed.data);
  return { ...obnoveny, pin: soucasny.pin };
}
