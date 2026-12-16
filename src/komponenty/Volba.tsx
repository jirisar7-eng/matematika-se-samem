import React from 'react';
import { Pressable, Text } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';

// Velka klidna volba; zadne blikani, zadny casovy tlak.
export function Volba(props: {
  tokeny: Tokeny; popisek: string; vybrano: boolean; onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.popisek}
      accessibilityState={{ selected: props.vybrano, checked: props.vybrano }}
      onPress={props.onPress}
      style={{
        minHeight: ROZMERY.dotykMin, borderRadius: ROZMERY.radiusKarty,
        paddingHorizontal: ROZMERY.mezeraVelka, justifyContent: 'center',
        borderWidth: 2,
        borderColor: props.vybrano ? props.tokeny.primarni : props.tokeny.okraj,
        backgroundColor: props.vybrano ? props.tokeny.povrchZtlumeny : props.tokeny.povrch,
      }}>
      <Text style={{ fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu, color: props.tokeny.text }}>{props.popisek}</Text>
    </Pressable>
  );
}
