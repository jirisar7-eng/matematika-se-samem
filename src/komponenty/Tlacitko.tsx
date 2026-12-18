import React from 'react';
import { Pressable, Text } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';

export function Tlacitko(props: {
  tokeny: Tokeny; popisek: string; onPress: () => void;
  druh?: 'primarni' | 'vedlejsi'; zakazano?: boolean; vyska?: number;
}) {
  const primarni = props.druh !== 'vedlejsi';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.popisek}
      accessibilityState={{ disabled: props.zakazano === true }}
      disabled={props.zakazano === true}
      onPress={props.onPress}
      style={{
        minHeight: Math.max(ROZMERY.dotykMin, props.vyska ?? 0), borderRadius: ROZMERY.radiusTlacitka,
        paddingHorizontal: ROZMERY.mezeraVelka, justifyContent: 'center', alignItems: 'center',
        backgroundColor: primarni ? props.tokeny.primarni : props.tokeny.povrchZtlumeny,
        opacity: props.zakazano ? 0.45 : 1,
      }}>
      <Text style={{
        fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu, fontWeight: '700',
        color: primarni ? props.tokeny.naPrimarni : props.tokeny.text,
      }}>{props.popisek}</Text>
    </Pressable>
  );
}
