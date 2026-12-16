import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';
import type { Jazyk } from '../jadro/typy.ts';
import { t } from '../lokalizace/index.ts';

const KLAVESY = ['1','2','3','4','5','6','7','8','9','','0','⌫'];

export function PinKlavesnice(props: {
  tokeny: Tokeny; hodnota: string; onZmena: (hodnota: string) => void; jazyk?: Jazyk;
}) {
  const stisk = (klavesa: string) => {
    if (klavesa === '⌫') props.onZmena(props.hodnota.slice(0, -1));
    else if (klavesa && props.hodnota.length < 6) props.onZmena(props.hodnota + klavesa);
  };
  return (
    <View style={{ gap: ROZMERY.mezera, alignItems: 'center' }}>
      <Text style={{ fontSize: ROZMERY.textDiteVelky * props.tokeny.meritkoTextu, color: props.tokeny.text, letterSpacing: 8 }}>
        {'●'.repeat(props.hodnota.length) + '○'.repeat(Math.max(0, 4 - props.hodnota.length))}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', width: 264, gap: 12 }}>
        {KLAVESY.map((klavesa, i) => (
          <Pressable
            key={i}
            accessibilityRole="button"
            accessibilityLabel={klavesa === '⌫' ? t(props.jazyk ?? 'cs', 'smazatCislici') : klavesa || undefined}
            disabled={!klavesa}
            accessibilityState={{ disabled: !klavesa }}
            onPress={() => stisk(klavesa)}
            style={{
              width: 80, minHeight: ROZMERY.dotykMin, alignItems: 'center', justifyContent: 'center',
              borderRadius: ROZMERY.radiusKarty,
              backgroundColor: klavesa ? props.tokeny.povrchZtlumeny : 'transparent',
            }}>
            <Text style={{ fontSize: ROZMERY.textDiteVelky * props.tokeny.meritkoTextu, color: props.tokeny.text }}>{klavesa}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
