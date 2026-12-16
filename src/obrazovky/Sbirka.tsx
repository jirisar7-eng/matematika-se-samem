import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';
import type { Jazyk, Odmena } from '../jadro/typy.ts';
import { t } from '../lokalizace/index.ts';
import { Hlavicka } from '../komponenty/Hlavicka.tsx';
import { Karta } from '../komponenty/Karta.tsx';
import { SamObrazek } from '../komponenty/SamObrazek.tsx';

export function Sbirka(props: { tokeny: Tokeny; jazyk: Jazyk; odmeny: Odmena[] }) {
  return (
    <View style={{ flex: 1 }}>
      <Hlavicka tokeny={props.tokeny} nadpis={t(props.jazyk, 'sbirka')} />
      <ScrollView contentContainerStyle={{ padding: ROZMERY.mezeraVelka, gap: ROZMERY.mezera }}>
        {props.odmeny.length === 0 ? (
          <Karta tokeny={props.tokeny}>
            <View style={{ alignItems: 'center', gap: ROZMERY.mezera }}>
              <SamObrazek velikost={140} popis="Sam" />
              <Text style={{ fontSize: ROZMERY.textDite, color: props.tokeny.text, textAlign: 'center' }}>
                {t(props.jazyk, 'sbirkaPrazdna')}
              </Text>
            </View>
          </Karta>
        ) : props.odmeny.map((odmena) => (
          <Karta key={odmena.id} tokeny={props.tokeny}>
            <Text style={{ fontSize: ROZMERY.textDite, color: props.tokeny.text }}>{odmena.id}</Text>
          </Karta>
        ))}
      </ScrollView>
    </View>
  );
}
