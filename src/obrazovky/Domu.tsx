import React from 'react';
import { Image, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { DEKORACE_VANOCE } from '../svety/dekoraceObrazky.ts';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';
import { jeTablet } from '../design/rozlozeni.ts';
import type { Jazyk, Profil } from '../jadro/typy.ts';
import { t, tSParametry } from '../lokalizace/index.ts';
import { Karta } from '../komponenty/Karta.tsx';
import { SamObrazek } from '../komponenty/SamObrazek.tsx';
import { Tlacitko } from '../komponenty/Tlacitko.tsx';

export function Domu(props: {
  tokeny: Tokeny; jazyk: Jazyk; profil: Profil | null;
  onPokracovat: () => void; onMapa: () => void;
  // Klidny navrh opakovani (spaced repetition bez tlaku), nebo null.
  opakovani?: { miseNazev: string; onZahrat: () => void } | null;
  // Rozehrana mise: dite se muze vratit presne tam, kde skoncilo.
  rozpracovana?: { miseNazev: string } | null;
  // Vanocni procvicovani zari-listopad (Jiri 21. 12. 2026).
  vanoce?: { onZahrat: () => void } | null;
}) {
  const { width } = useWindowDimensions();
  const tablet = jeTablet(width);
  const meritko = props.tokeny.meritkoTextu;
  return (
    <ScrollView contentContainerStyle={{
      flexGrow: 1, justifyContent: 'center',
      padding: ROZMERY.mezeraVelka, gap: ROZMERY.mezeraVelka,
      flexDirection: tablet ? 'row' : 'column',
      alignItems: tablet ? 'center' : 'stretch',
    }}>
      <View style={{ alignItems: 'center', gap: ROZMERY.mezera, flex: tablet ? 1 : undefined }}>
        <SamObrazek velikost={tablet ? 300 : 220} popis={t(props.jazyk, 'samPopis')} />
        <Text accessibilityRole="header" style={{
          fontSize: ROZMERY.textDiteVelky * meritko, fontWeight: '800', color: props.tokeny.text,
        }}>
          {t(props.jazyk, 'ahojSame')}
        </Text>
        {props.profil ? (
          <Text style={{ fontSize: ROZMERY.textDite * meritko, color: props.tokeny.textZtlumeny }}>
            {props.profil.jmeno} · {props.profil.rocnik}. {t(props.jazyk, 'trida')}
          </Text>
        ) : null}
      </View>
      <View style={{ gap: ROZMERY.mezeraVelka, flex: tablet ? 1 : undefined }}>
        {props.rozpracovana ? (
          <Text style={{ fontSize: ROZMERY.textDite * meritko, fontWeight: '700', color: props.tokeny.text, textAlign: 'center' }}>
            {tSParametry(props.jazyk, 'rozpracovanaMiseText', { mise: props.rozpracovana.miseNazev })}
          </Text>
        ) : null}
        <Tlacitko tokeny={props.tokeny} popisek={t(props.jazyk, 'pokracovatVMisi')} onPress={props.onPokracovat} />
        <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(props.jazyk, 'mapa')} onPress={props.onMapa} />
        {props.vanoce ? (
          <Karta tokeny={props.tokeny}>
            <Image source={DEKORACE_VANOCE} accessibilityLabel={t(props.jazyk, 'vanoceNadpis')}
              style={{ width: '100%', height: tablet ? 150 : 105, borderRadius: 12 }} resizeMode="cover" />
            <Text style={{ fontSize: ROZMERY.textDite * meritko, fontWeight: '800', color: props.tokeny.text }}>
              {t(props.jazyk, 'vanoceNadpis')}
            </Text>
            <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny }}>
              {t(props.jazyk, 'vanoceText')}
            </Text>
            <Tlacitko tokeny={props.tokeny} popisek={t(props.jazyk, 'vanoceTlacitko')} onPress={props.vanoce.onZahrat} />
          </Karta>
        ) : null}
        {props.opakovani ? (
          <Karta tokeny={props.tokeny}>
            <Text style={{ fontSize: ROZMERY.textDite * meritko, fontWeight: '700', color: props.tokeny.text }}>
              {t(props.jazyk, 'opakovaniNadpis')}
            </Text>
            <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny }}>
              {tSParametry(props.jazyk, 'opakovaniText', { mise: props.opakovani.miseNazev })}
            </Text>
            <Tlacitko tokeny={props.tokeny} druh="vedlejsi"
              popisek={t(props.jazyk, 'zahratOpakovani')} onPress={props.opakovani.onZahrat} />
          </Karta>
        ) : null}
      </View>
    </ScrollView>
  );
}
