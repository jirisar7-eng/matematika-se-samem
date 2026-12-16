import React from 'react';
import { Text, View } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';

export function Hlavicka(props: { tokeny: Tokeny; nadpis: string }) {
  return (
    <View style={{ padding: ROZMERY.mezeraVelka, paddingBottom: ROZMERY.mezera }}>
      <Text accessibilityRole="header" style={{ fontSize: ROZMERY.nadpis * props.tokeny.meritkoTextu, fontWeight: '800', color: props.tokeny.text }}>
        {props.nadpis}
      </Text>
    </View>
  );
}
