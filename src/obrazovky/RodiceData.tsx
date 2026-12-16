import React, { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';
import { platformniCache } from '../data/cacheAdapter.ts';
import { nactiKurz, type VysledekKurzu } from '../data/kurz.ts';
import { nactiPocasi, type VysledekPocasi } from '../data/pocasi.ts';
import type { Jazyk } from '../jadro/typy.ts';
import { t, tSParametry } from '../lokalizace/index.ts';
import { Karta } from '../komponenty/Karta.tsx';
import { Tlacitko } from '../komponenty/Tlacitko.tsx';

// Stav verejnych dat v rodicovske casti: pocasi (Open-Meteo) a kurz
// EUR/CZK bez uctu a klicu, zadna data deti neodchazeji. Mise o datech
// a penezich prijdou pozdeji; tady rodic vidi, ze pripojeni funguje,
// vcetne offline fallbacku na cache / vzorova data.
export function RodiceData(props: { tokeny: Tokeny; jazyk: Jazyk }) {
  const { tokeny, jazyk } = props;
  const [pocasi, setPocasi] = useState<VysledekPocasi | null>(null);
  const [kurz, setKurz] = useState<VysledekKurzu | null>(null);
  const [nacitam, setNacitam] = useState(true);

  const obnov = useCallback(async () => {
    setNacitam(true);
    const [p, k] = await Promise.all([
      nactiPocasi(platformniCache),
      nactiKurz(platformniCache),
    ]);
    setPocasi(p);
    setKurz(k);
    setNacitam(false);
  }, []);

  useEffect(() => { void obnov(); }, [obnov]);

  const stavText = (zdroj: 'sit' | 'cache' | 'vzor' | 'zadny', stazeno: string | null) => {
    if (zdroj === 'sit') return t(jazyk, 'dataZeSite');
    if (zdroj === 'cache') {
      return tSParametry(jazyk, 'dataZCache', {
        datum: stazeno ? stazeno.slice(0, 10) : '',
      });
    }
    if (zdroj === 'vzor') return t(jazyk, 'dataVzorova');
    return t(jazyk, 'dataNedostupna');
  };

  return (
    <Karta tokeny={tokeny}>
      <Text style={{ fontSize: ROZMERY.textDite * tokeny.meritkoTextu, fontWeight: '700', color: tokeny.text }}>
        {t(jazyk, 'verejnaData')}
      </Text>
      <Text style={{ fontSize: ROZMERY.textVedlejsi * tokeny.meritkoTextu, color: tokeny.textZtlumeny }}>
        {t(jazyk, 'verejnaDataPopis')}
      </Text>
      {nacitam && !pocasi ? (
        <Text style={{ fontSize: ROZMERY.textVedlejsi * tokeny.meritkoTextu, color: tokeny.text }}>
          {t(jazyk, 'nacitam')}
        </Text>
      ) : null}
      {pocasi ? (
        <View style={{ gap: 4 }}>
          <Text style={{ fontSize: ROZMERY.textDite * tokeny.meritkoTextu, color: tokeny.text }}>
            {tSParametry(jazyk, 'pocasiNyni', {
              misto: pocasi.pocasi.misto,
              teplota: String(Math.round(pocasi.pocasi.aktualniTeplota)),
            })}
          </Text>
          {pocasi.pocasi.dny.slice(0, 3).map((den) => (
            <Text key={den.datum} style={{ fontSize: ROZMERY.textVedlejsi * tokeny.meritkoTextu, color: tokeny.text }}>
              {tSParametry(jazyk, 'pocasiDen', {
                datum: den.datum,
                min: String(Math.round(den.min)),
                max: String(Math.round(den.max)),
              })}
            </Text>
          ))}
          <Text style={{ fontSize: ROZMERY.textVedlejsi * tokeny.meritkoTextu, color: tokeny.textZtlumeny }}>
            {stavText(pocasi.zdroj, pocasi.stazeno)}
          </Text>
        </View>
      ) : null}
      {kurz?.kurz ? (
        <View style={{ gap: 4 }}>
          <Text style={{ fontSize: ROZMERY.textDite * tokeny.meritkoTextu, color: tokeny.text }}>
            {tSParametry(jazyk, 'kurzEur', {
              kurz: kurz.kurz.kurz.toFixed(2).replace('.', jazyk === 'cs' ? ',' : '.'),
              zdroj: kurz.kurz.zdrojNazev,
              datum: kurz.kurz.datum,
            })}
          </Text>
          <Text style={{ fontSize: ROZMERY.textVedlejsi * tokeny.meritkoTextu, color: tokeny.textZtlumeny }}>
            {stavText(kurz.zdroj, kurz.stazeno)}
          </Text>
        </View>
      ) : kurz ? (
        <Text style={{ fontSize: ROZMERY.textVedlejsi * tokeny.meritkoTextu, color: tokeny.textZtlumeny }}>
          {t(jazyk, 'dataNedostupna')}
        </Text>
      ) : null}
      <Tlacitko tokeny={tokeny} druh="vedlejsi" popisek={t(jazyk, 'obnovitData')}
        onPress={() => void obnov()} />
    </Karta>
  );
}
