import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';
import type { Jazyk } from '../jadro/typy.ts';
import { t, tSParametry } from '../lokalizace/index.ts';
import { Karta } from './Karta.tsx';
import { Tlacitko } from './Tlacitko.tsx';
import type { MetadataAktualizace } from '../aktualizace/metadata.ts';
import { spustInstalator, stahniAOver, zrusStazeni } from '../aktualizace/stazeni.ts';

// Nabidka nove verze bez PINu (automaticke aktualizace). Nikdy pres
// misi: zobrazuje se jen mimo otevreny svet. Stazeni, overeni SHA-256
// a instalace potvrzuje rodic; Play Protect vysvetleny pred instalaci.
type Stav =
  | { druh: 'nabidka' }
  | { druh: 'stahuju'; procent: number }
  | { druh: 'overuju' }
  | { druh: 'pripraveno'; uri: string }
  | { druh: 'chyba' };

export function NabidkaAktualizace(props: {
  tokeny: Tokeny;
  jazyk: Jazyk;
  metadata: MetadataAktualizace;
  onPozdeji: () => void;
}) {
  const { tokeny, jazyk, metadata } = props;
  const meritko = tokeny.meritkoTextu;
  const [stav, setStav] = useState<Stav>({ druh: 'nabidka' });
  const text = { fontSize: ROZMERY.textVedlejsi * meritko, color: tokeny.textZtlumeny } as const;
  const nadpis = {
    fontSize: ROZMERY.textDite * meritko, fontWeight: '700' as const, color: tokeny.text,
  };

  const stahni = async () => {
    setStav({ druh: 'stahuju', procent: 0 });
    const v = await stahniAOver(metadata, (p) => setStav({
      druh: 'stahuju',
      procent: p.celkem > 0 ? Math.min(100, Math.round((p.stazeno / p.celkem) * 100)) : 0,
    }), () => setStav({ druh: 'overuju' }));
    if (v.druh === 'pripraveno') setStav({ druh: 'pripraveno', uri: v.uri });
    else if (v.druh === 'zruseno') setStav({ druh: 'nabidka' });
    else setStav({ druh: 'chyba' });
  };

  return (
    <Karta tokeny={tokeny}>
      <Text accessibilityRole="header" style={nadpis}>{t(jazyk, 'aktualizaceNadpis')}</Text>
      {stav.druh === 'nabidka' ? (
        <>
          <Text style={text}>
            {tSParametry(jazyk, 'aktualizaceNabidka', { verze: metadata.versionName })}
          </Text>
          {metadata.releaseNotes[jazyk].map((radek) => (
            <Text key={radek} style={text}>• {radek}</Text>
          ))}
          <View style={{ flexDirection: 'row', gap: ROZMERY.mezera }}>
            <View style={{ flex: 1 }}>
              <Tlacitko tokeny={tokeny} popisek={t(jazyk, 'aktualizaceStahnout')}
                onPress={() => void stahni()} />
            </View>
            <View style={{ flex: 1 }}>
              <Tlacitko tokeny={tokeny} druh="vedlejsi" popisek={t(jazyk, 'aktualizacePozdeji')}
                onPress={props.onPozdeji} />
            </View>
          </View>
        </>
      ) : stav.druh === 'stahuju' ? (
        <>
          <Text style={text}>
            {tSParametry(jazyk, 'aktualizaceStahuju', {
              procent: stav.procent,
              stazeno: Math.max(1, Math.round((metadata.sizeBytes * stav.procent) / 100 / 1048576)),
              celkem: Math.max(1, Math.round(metadata.sizeBytes / 1048576)),
            })}
          </Text>
          <Tlacitko tokeny={tokeny} druh="vedlejsi" popisek={t(jazyk, 'aktualizaceZrusit')}
            onPress={() => void zrusStazeni()} />
        </>
      ) : stav.druh === 'overuju' ? (
        <Text style={text}>{t(jazyk, 'aktualizaceOveruju')}</Text>
      ) : stav.druh === 'pripraveno' ? (
        <>
          <Text style={text}>{t(jazyk, 'aktualizacePripraveno')}</Text>
          <View style={{ flexDirection: 'row', gap: ROZMERY.mezera }}>
            <View style={{ flex: 1 }}>
              <Tlacitko tokeny={tokeny} popisek={t(jazyk, 'aktualizaceNainstalovat')}
                onPress={() => void spustInstalator(stav.uri)} />
            </View>
            <View style={{ flex: 1 }}>
              <Tlacitko tokeny={tokeny} druh="vedlejsi" popisek={t(jazyk, 'aktualizacePozdeji')}
                onPress={props.onPozdeji} />
            </View>
          </View>
        </>
      ) : (
        <>
          <Text style={text}>{t(jazyk, 'aktualizaceChyba')}</Text>
          <Tlacitko tokeny={tokeny} druh="vedlejsi" popisek={t(jazyk, 'aktualizacePozdeji')}
            onPress={props.onPozdeji} />
        </>
      )}
    </Karta>
  );
}
