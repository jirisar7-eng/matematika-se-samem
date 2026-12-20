import React, { useState } from 'react';
import { Platform, Switch, Text, View } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';
import type { Jazyk } from '../jadro/typy.ts';
import { t, tSParametry } from '../lokalizace/index.ts';
import { Karta } from '../komponenty/Karta.tsx';
import { Tlacitko } from '../komponenty/Tlacitko.tsx';
import {
  AKTUALNI_VERZE, AKTUALNI_VERSION_CODE, zkontrolujAktualizaci,
  type MetadataAktualizace,
} from '../aktualizace/metadata.ts';
import { spustInstalator, stahniAOver, zrusStazeni } from '../aktualizace/stazeni.ts';

// Aktualizace vcetne stazeni a instalace bez PINu (Jiri 18. 12. 2026
// 06:18); stazeny soubor se pred instalaci overi SHA-256 a instalaci
// potvrzuje system. Zadny popup pres misi. Stavy podle spolecneho
// navrhu 17. 12. 2026.
type Stav =
  | { druh: 'klid' }
  | { druh: 'kontroluju' }
  | { druh: 'aktualni' }
  | { druh: 'nova'; metadata: MetadataAktualizace }
  | { druh: 'stahuju'; metadata: MetadataAktualizace; procent: number; stazeno: number; celkem: number }
  | { druh: 'overuju'; metadata: MetadataAktualizace }
  | { druh: 'pripraveno'; metadata: MetadataAktualizace; uri: string }
  | { druh: 'sha-chyba' }
  | { druh: 'chyba' };

const mb = (b: number) => Math.max(1, Math.round(b / 1048576));

export function RodiceAktualizace(props: {
  tokeny: Tokeny; jazyk: Jazyk;
  automaticke: boolean; onZmenaAutomaticke: (zapnuto: boolean) => void;
}) {
  const { tokeny, jazyk } = props;
  const meritko = tokeny.meritkoTextu;
  const [stav, setStav] = useState<Stav>({ druh: 'klid' });
  const text = { fontSize: ROZMERY.textVedlejsi * meritko, color: tokeny.textZtlumeny } as const;
  const nadpis = {
    fontSize: ROZMERY.textDite * meritko, fontWeight: '700' as const, color: tokeny.text,
  };

  const zkontroluj = async () => {
    setStav({ druh: 'kontroluju' });
    const v = await zkontrolujAktualizaci();
    if (v.druh === 'nova-verze') setStav({ druh: 'nova', metadata: v.metadata });
    else if (v.druh === 'aktualni') setStav({ druh: 'aktualni' });
    else setStav({ druh: 'chyba' });
  };

  const stahni = async (metadata: MetadataAktualizace) => {
    setStav({ druh: 'stahuju', metadata, procent: 0, stazeno: 0, celkem: metadata.sizeBytes });
    const v = await stahniAOver(metadata, (p) => setStav({
      druh: 'stahuju', metadata,
      procent: p.celkem > 0 ? Math.min(100, Math.round((p.stazeno / p.celkem) * 100)) : 0,
      stazeno: p.stazeno, celkem: p.celkem,
    }), () => setStav({ druh: 'overuju', metadata }));
    if (v.druh === 'pripraveno') setStav({ druh: 'pripraveno', metadata, uri: v.uri });
    else if (v.druh === 'sha-nesedi') setStav({ druh: 'sha-chyba' });
    else if (v.druh === 'zruseno') setStav({ druh: 'nova', metadata });
    else setStav({ druh: 'chyba' });
  };

  return (
    <Karta tokeny={tokeny}>
      <Text accessibilityRole="header" style={nadpis}>{t(jazyk, 'aktualizaceNadpis')}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: ROZMERY.mezera }}>
        <View style={{ flex: 1 }}>
          <Text style={{ ...text, color: tokeny.text, fontWeight: '700' }}>
            {t(jazyk, 'aktualizaceAutomaticke')}
          </Text>
          <Text style={text}>{t(jazyk, 'aktualizaceAutomatickePopis')}</Text>
        </View>
        <Switch value={props.automaticke} onValueChange={props.onZmenaAutomaticke}
          accessibilityLabel={t(jazyk, 'aktualizaceAutomaticke')} />
      </View>
      {Platform.OS !== 'android' ? (
        <Text style={text}>{t(jazyk, 'aktualizaceJenAndroid')}</Text>
      ) : stav.druh === 'klid' || stav.druh === 'aktualni' ? (
        <>
          <Text style={text}>
            {tSParametry(jazyk, 'aktualizaceAktualni', { verze: AKTUALNI_VERZE })}
          </Text>
          <Tlacitko tokeny={tokeny} druh="vedlejsi" popisek={t(jazyk, 'aktualizaceZkontrolovat')}
            onPress={() => void zkontroluj()} />
        </>
      ) : stav.druh === 'kontroluju' ? (
        <Text style={text}>{t(jazyk, 'aktualizaceKontroluju')}</Text>
      ) : stav.druh === 'nova' ? (
        <>
          <Text style={text}>
            {tSParametry(jazyk, 'aktualizaceNova', {
              verze: stav.metadata.versionName, mb: mb(stav.metadata.sizeBytes),
            })}
          </Text>
          {stav.metadata.waveId ? (
            <Text style={text}>
              {tSParametry(jazyk, 'aktualizaceVlna', { vlna: stav.metadata.waveId })}
            </Text>
          ) : null}
          {stav.metadata.releaseNotes[jazyk].length > 0 ? (
            <View style={{ gap: 2 }}>
              <Text style={{ ...text, fontWeight: '700', color: tokeny.text }}>
                {t(jazyk, 'aktualizaceCoNoveho')}
              </Text>
              {stav.metadata.releaseNotes[jazyk].map((radek) => (
                <Text key={radek} style={text}>• {radek}</Text>
              ))}
            </View>
          ) : null}
          {stav.metadata.minSupportedVersionCode !== null
            && AKTUALNI_VERSION_CODE < stav.metadata.minSupportedVersionCode ? (
            <Text style={text}>{t(jazyk, 'aktualizaceNepodporovana')}</Text>
          ) : null}
          <Tlacitko tokeny={tokeny} popisek={t(jazyk, 'aktualizaceStahnout')}
            onPress={() => void stahni(stav.metadata)} />
          <Tlacitko tokeny={tokeny} druh="vedlejsi" popisek={t(jazyk, 'aktualizacePozdeji')}
            onPress={() => setStav({ druh: 'klid' })} />
        </>
      ) : stav.druh === 'stahuju' ? (
        <>
          <Text style={{ ...text, fontSize: ROZMERY.textDite * meritko, color: tokeny.text }}>
            {tSParametry(jazyk, 'aktualizaceStahuju', {
              procent: stav.procent, stazeno: mb(stav.stazeno), celkem: mb(stav.celkem),
            })}
          </Text>
          <View style={{
            height: 12, borderRadius: 6, backgroundColor: tokeny.povrchZtlumeny, overflow: 'hidden',
          }}>
            <View style={{
              height: 12, width: `${stav.procent}%`, backgroundColor: tokeny.primarni,
            }} />
          </View>
          <Tlacitko tokeny={tokeny} druh="vedlejsi" popisek={t(jazyk, 'aktualizaceZrusit')}
            onPress={() => void zrusStazeni()} />
        </>
      ) : stav.druh === 'overuju' ? (
        <Text style={text}>{t(jazyk, 'aktualizaceOveruju')}</Text>
      ) : stav.druh === 'pripraveno' ? (
        <>
          <Text style={text}>{t(jazyk, 'aktualizacePripraveno')}</Text>
          <Tlacitko tokeny={tokeny} popisek={t(jazyk, 'aktualizaceNainstalovat')}
            onPress={() => void spustInstalator(stav.uri)} />
          <Tlacitko tokeny={tokeny} druh="vedlejsi" popisek={t(jazyk, 'aktualizacePozdeji')}
            onPress={() => setStav({ druh: 'klid' })} />
        </>
      ) : (
        <>
          <Text style={text}>
            {t(jazyk, stav.druh === 'sha-chyba' ? 'aktualizaceShaChyba' : 'aktualizaceChyba')}
          </Text>
          <Tlacitko tokeny={tokeny} druh="vedlejsi" popisek={t(jazyk, 'aktualizaceZkusitZnovu')}
            onPress={() => void zkontroluj()} />
        </>
      )}
    </Karta>
  );
}
