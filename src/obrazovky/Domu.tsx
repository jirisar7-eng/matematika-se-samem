import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';
import type { Jazyk, Profil } from '../jadro/typy.ts';
import { t } from '../lokalizace/index.ts';
import { SamObrazek } from '../komponenty/SamObrazek.tsx';
import { Tlacitko } from '../komponenty/Tlacitko.tsx';

export function Domu(props: {
  tokeny: Tokeny; jazyk: Jazyk; profil: Profil | null;
  onPokracovat: () => void; onMapa: () => void;
}) {
  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: ROZMERY.mezeraVelka, gap: ROZMERY.mezeraVelka }}>
      <View style={{ alignItems: 'center', gap: ROZMERY.mezera }}>
        <SamObrazek velikost={220} popis="Sam" />
        <Text style={{ fontSize: ROZMERY.textDiteVelky, fontWeight: '800', color: props.tokeny.text }}>
          {t(props.jazyk, 'ahojSame')}
        </Text>
        {props.profil ? (
          <Text style={{ fontSize: ROZMERY.textDite, color: props.tokeny.textZtlumeny }}>
            {props.profil.jmeno} · {props.profil.rocnik}. {t(props.jazyk, 'trida')}
          </Text>
        ) : null}
      </View>
      <Tlacitko tokeny={props.tokeny} popisek={t(props.jazyk, 'pokracovatVMisi')} onPress={props.onPokracovat} />
      <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(props.jazyk, 'mapa')} onPress={props.onMapa} />
    </ScrollView>
  );
}
