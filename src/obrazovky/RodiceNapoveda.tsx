import React from 'react';
import { Text } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';
import type { Jazyk } from '../jadro/typy.ts';
import { t } from '../lokalizace/index.ts';
import { TEMATA_NAPOVEDY } from '../rodice/napoveda.ts';
import { Karta } from '../komponenty/Karta.tsx';

// Napoveda pro rodice primo v aplikaci, bez PINu (temata v rodice/napoveda.ts).
export function RodiceNapoveda(props: { tokeny: Tokeny; jazyk: Jazyk }) {
  const meritko = props.tokeny.meritkoTextu;
  return (
    <Karta tokeny={props.tokeny}>
      <Text accessibilityRole="header" style={{
        fontSize: ROZMERY.textDite * meritko, fontWeight: '700', color: props.tokeny.text,
      }}>
        {t(props.jazyk, 'napovedaRodice')}
      </Text>
      {TEMATA_NAPOVEDY.map((tema) => (
        <React.Fragment key={tema.nadpisKlic}>
          <Text style={{
            fontSize: ROZMERY.textVedlejsi * meritko, fontWeight: '700', color: props.tokeny.text,
          }}>
            {t(props.jazyk, tema.nadpisKlic)}
          </Text>
          <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny }}>
            {t(props.jazyk, tema.textKlic)}
          </Text>
        </React.Fragment>
      ))}
    </Karta>
  );
}
