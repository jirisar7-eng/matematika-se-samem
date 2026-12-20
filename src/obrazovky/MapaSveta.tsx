import React from 'react';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';
import { sirkaPolozky } from '../design/rozlozeni.ts';
import type { Jazyk, Profil } from '../jadro/typy.ts';
import { jeDoporucenySvet, viditelneSvety } from '../jadro/svetyRocniku.ts';
import { jeSvetPovoleny } from '../licence/stav.ts';
import type { StavLicence } from '../licence/typy.ts';
import { t, type KlicTextu } from '../lokalizace/index.ts';
import { SVETY } from '../svety/svety.ts';
import { OBRAZKY_SVETU } from '../svety/obrazky.ts';
import { Hlavicka } from '../komponenty/Hlavicka.tsx';
import { SamObrazek } from '../komponenty/SamObrazek.tsx';
import { Tlacitko } from '../komponenty/Tlacitko.tsx';
import { tSParametry } from '../lokalizace/index.ts';

export function MapaSveta(props: {
  tokeny: Tokeny; jazyk: Jazyk; licence: StavLicence; profil: Profil | null;
  onVyberSveta: (svetId: string) => void;
  // Rozehrana mise: nabidka pokracovani primo na mape.
  rozpracovana?: { miseNazev: string; onPokracovat: () => void } | null;
}) {
  const { width } = useWindowDimensions();
  return (
    <View style={{ flex: 1 }}>
      <Hlavicka tokeny={props.tokeny} nadpis={t(props.jazyk, 'vyberSvet')} />
      <ScrollView contentContainerStyle={{ padding: ROZMERY.mezeraVelka, gap: ROZMERY.mezeraVelka }}>
        {props.rozpracovana ? (
          <View style={{ gap: ROZMERY.mezera }}>
            <Text style={{ fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu, fontWeight: '700', color: props.tokeny.text }}>
              {tSParametry(props.jazyk, 'rozpracovanaMiseText', { mise: props.rozpracovana.miseNazev })}
            </Text>
            <Tlacitko tokeny={props.tokeny} popisek={t(props.jazyk, 'pokracovatVMisi')}
              onPress={props.rozpracovana.onPokracovat} />
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: ROZMERY.mezera }}>
        {viditelneSvety(props.profil).map((svet) => {
          const povoleny = jeSvetPovoleny(props.licence, svet.id);
          const doporuceny = jeDoporucenySvet(props.profil, svet.id);
          return (
            <Pressable
              key={svet.id}
              accessibilityRole="button"
              accessibilityLabel={t(props.jazyk, svet.nazevKlic as KlicTextu)}
              disabled={!povoleny}
              onPress={() => props.onVyberSveta(svet.id)}
              style={{
                width: sirkaPolozky(width), minHeight: ROZMERY.dotykMin,
                flexDirection: 'row', alignItems: 'center', gap: ROZMERY.mezera,
                backgroundColor: props.tokeny.povrch, borderWidth: doporuceny ? 4 : 2,
                borderColor: svet.akcent, borderRadius: ROZMERY.radiusKarty,
                padding: ROZMERY.mezera, opacity: povoleny ? 1 : 0.45,
              }}>
              <SamObrazek velikost={84} zdroj={OBRAZKY_SVETU[svet.id]} popis={t(props.jazyk, svet.nazevKlic as KlicTextu)} />
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={{ fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu, fontWeight: '700', color: props.tokeny.text }}>
                  {t(props.jazyk, svet.nazevKlic as KlicTextu)}
                </Text>
                <Text style={{ fontSize: ROZMERY.textVedlejsi * props.tokeny.meritkoTextu, color: props.tokeny.textZtlumeny }}>
                  {povoleny
                    ? `${svet.rocnik}. ${t(props.jazyk, 'trida')}${doporuceny ? ` · ${t(props.jazyk, 'doporucenyRocnik')}` : ''}`
                    : t(props.jazyk, 'svetZamceny')}
                </Text>
              </View>
            </Pressable>
          );
        })}
        </View>
      </ScrollView>
    </View>
  );
}
