import React, { type ReactNode } from 'react';
import { View } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';

export function Karta(props: { tokeny: Tokeny; children?: ReactNode }) {
  return (
    <View style={{
      backgroundColor: props.tokeny.povrch,
      borderColor: props.tokeny.okraj, borderWidth: 1,
      borderRadius: ROZMERY.radiusKarty, padding: ROZMERY.mezeraVelka,
      gap: ROZMERY.mezera,
    }}>{props.children}</View>
  );
}
