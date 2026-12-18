import type { KlicTextu } from '../lokalizace/index.ts';

// Temata napovedy pro rodice v aplikaci (bez PINu); texty jsou
// lokalizovane klice CZ/SK, stejny obsah je na webu pro rodice.
export interface TemaNapovedy {
  nadpisKlic: KlicTextu;
  textKlic: KlicTextu;
}

export const TEMATA_NAPOVEDY: TemaNapovedy[] = [
  { nadpisKlic: 'napovedaJakNadpis', textKlic: 'napovedaJakText' },
  { nadpisKlic: 'napovedaChybaNadpis', textKlic: 'napovedaChybaText' },
  { nadpisKlic: 'napovedaOpakovaniNadpis', textKlic: 'napovedaOpakovaniText' },
  { nadpisKlic: 'napovedaPristupnostNadpis', textKlic: 'napovedaPristupnostText' },
  { nadpisKlic: 'napovedaSoukromiNadpis', textKlic: 'napovedaSoukromiText' },
  { nadpisKlic: 'napovedaZalohaNadpis', textKlic: 'napovedaZalohaText' },
];
