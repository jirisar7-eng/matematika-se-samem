import React, { useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';
import type { Jazyk } from '../jadro/typy.ts';
import { t } from '../lokalizace/index.ts';
import type { MiseDefinice } from '../mise/typy.ts';
import { sestavPracovniList, type PracovniList } from '../rodice/pracovniList.ts';
import { Karta } from '../komponenty/Karta.tsx';
import { Tlacitko } from '../komponenty/Tlacitko.tsx';

// Pracovni list k tisku za PINem: ulohy z overenych sablon mise,
// bez dat ditete. Tisk pres prohlizec na webu; v APK zatim bez
// tiskoveho modulu, list jde opsat/vyfotit (bezpecna cesta bez
// nove zavislosti a bez odesilani dat).
export function RodiceList(props: {
  tokeny: Tokeny; jazyk: Jazyk; mise: MiseDefinice | null;
}) {
  const meritko = props.tokeny.meritkoTextu;
  const [list, setList] = useState<PracovniList | null>(null);
  const [klic, setKlic] = useState(false);
  if (!props.mise) return null;
  const mise = props.mise;
  const vytvor = () => {
    setList(sestavPracovniList(mise, props.jazyk, `list-${Date.now()}`));
    setKlic(false);
  };
  return (
    <Karta tokeny={props.tokeny}>
      <Text accessibilityRole="header" style={{
        fontSize: ROZMERY.textDite * meritko, fontWeight: '700', color: props.tokeny.text,
      }}>
        {t(props.jazyk, 'pracovniList')}
      </Text>
      <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny }}>
        {t(props.jazyk, 'pracovniListPopis')}
      </Text>
      <Tlacitko tokeny={props.tokeny} druh="vedlejsi"
        popisek={t(props.jazyk, list ? 'dalsiList' : 'vytvoritList')} onPress={vytvor} />
      {list ? (
        <View style={{ gap: ROZMERY.mezera }}>
          <Text style={{ fontSize: ROZMERY.textDite * meritko, fontWeight: '700', color: props.tokeny.text }}>
            {list.miseNazev}
          </Text>
          {list.polozky.map((polozka, i) => (
            <Text key={i} style={{ fontSize: ROZMERY.textDite * meritko, color: props.tokeny.text }}>
              {i + 1}. {polozka.zadani} ______
            </Text>
          ))}
          <Tlacitko tokeny={props.tokeny} druh="vedlejsi"
            popisek={t(props.jazyk, klic ? 'skrytKlic' : 'zobrazitKlic')}
            onPress={() => setKlic(!klic)} />
          {klic ? (
            <View style={{ gap: 4 }}>
              <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, fontWeight: '700', color: props.tokeny.text }}>
                {t(props.jazyk, 'klicProRodice')}
              </Text>
              <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny }}>
                {list.polozky.map((p, i) => `${i + 1}. ${p.odpoved}`).join(' · ')}
              </Text>
            </View>
          ) : null}
          {Platform.OS === 'web' ? (
            <Tlacitko tokeny={props.tokeny} druh="vedlejsi"
              popisek={t(props.jazyk, 'tisknout')}
              onPress={() => {
                const okno = globalThis as { print?: () => void };
                okno.print?.();
              }} />
          ) : (
            <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny }}>
              {t(props.jazyk, 'tiskJenWeb')}
            </Text>
          )}
        </View>
      ) : null}
    </Karta>
  );
}
