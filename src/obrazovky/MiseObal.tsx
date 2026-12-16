import React from 'react';
import { Text, View } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';
import type { Jazyk } from '../jadro/typy.ts';
import { t, type KlicTextu } from '../lokalizace/index.ts';
import { svetPodleId } from '../svety/svety.ts';
import { OBRAZKY_SVETU } from '../svety/obrazky.ts';
import { SamObrazek } from '../komponenty/SamObrazek.tsx';
import { Tlacitko } from '../komponenty/Tlacitko.tsx';

// Obal mise bez ukolu: pribeh -> Sam ukaze -> spolu -> samo -> oslava
// sem pozdeji vlozi obsahovy balicek. Viditelne ukonceni je vzdy pritomne.
export function MiseObal(props: {
  tokeny: Tokeny; jazyk: Jazyk; svetId: string; onUkoncit: () => void;
}) {
  const svet = svetPodleId(props.svetId);
  return (
    <View style={{ flex: 1, padding: ROZMERY.mezeraVelka, gap: ROZMERY.mezeraVelka }}>
      <Text style={{ fontSize: ROZMERY.nadpis, fontWeight: '800', color: props.tokeny.text }}>
        {svet ? t(props.jazyk, svet.nazevKlic as KlicTextu) : ''}
      </Text>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: ROZMERY.mezera }}>
        <SamObrazek velikost={240} zdroj={svet ? OBRAZKY_SVETU[svet.id] : undefined} popis="Sam" />
        <Text style={{ fontSize: ROZMERY.textDite, color: props.tokeny.text, textAlign: 'center' }}>
          {t(props.jazyk, 'miseZatimNeni')}
        </Text>
      </View>
      <Tlacitko tokeny={props.tokeny} druh="vedlejsi"
        popisek={`✕ ${t(props.jazyk, 'ukoncitMisi')}`} onPress={props.onUkoncit} />
    </View>
  );
}
