import React from 'react';
import { Image, type ImageSourcePropType } from 'react-native';
import { ROZMERY } from '../design/tokeny.ts';

const sam = require('../../assets/sam.webp') as ImageSourcePropType;

// Sam je vzdy skutecny obrazek maskota, nikdy emoji ani zastupna grafika.
export function SamObrazek(props: { velikost?: number; zdroj?: ImageSourcePropType; popis: string }) {
  const velikost = props.velikost ?? 180;
  return (
    <Image
      source={props.zdroj ?? sam}
      accessibilityLabel={props.popis}
      style={{ width: velikost, height: velikost, borderRadius: ROZMERY.radiusKarty }}
      resizeMode="cover"
    />
  );
}
