import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';

export type Zalozka = 'domu' | 'mapa' | 'sbirka' | 'rodice';

export function SpodniNavigace(props: {
  tokeny: Tokeny;
  aktivni: Zalozka;
  polozky: { id: Zalozka; popisek: string }[];
  onVyber: (zalozka: Zalozka) => void;
}) {
  return (
    <View style={{
      alignSelf: 'stretch', flexDirection: 'row', backgroundColor: props.tokeny.povrch,
      borderTopColor: props.tokeny.okraj, borderTopWidth: 1,
    }}>
      {props.polozky.map((polozka) => (
        <Pressable
          key={polozka.id}
          accessibilityRole="button"
          accessibilityLabel={polozka.popisek}
          accessibilityState={{ selected: props.aktivni === polozka.id }}
          onPress={() => props.onVyber(polozka.id)}
          style={{
            flex: 1, minHeight: ROZMERY.dotykMin, alignItems: 'center', justifyContent: 'center',
            borderTopWidth: 3,
            borderTopColor: props.aktivni === polozka.id ? props.tokeny.akcent : 'transparent',
          }}>
          <Text style={{
            fontSize: ROZMERY.textVedlejsi * props.tokeny.meritkoTextu,
            fontWeight: props.aktivni === polozka.id ? '800' : '500',
            color: props.aktivni === polozka.id ? props.tokeny.text : props.tokeny.textZtlumeny,
          }}>{polozka.popisek}</Text>
        </Pressable>
      ))}
    </View>
  );
}
