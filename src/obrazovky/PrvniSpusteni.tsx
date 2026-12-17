import React, { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';
import { jePlatnyFormatPinu } from '../jadro/pin.ts';
import type { Jazyk, Rocnik } from '../jadro/typy.ts';
import { t } from '../lokalizace/index.ts';
import { SamObrazek } from '../komponenty/SamObrazek.tsx';
import { Tlacitko } from '../komponenty/Tlacitko.tsx';
import { Volba } from '../komponenty/Volba.tsx';
import { PinKlavesnice } from '../komponenty/PinKlavesnice.tsx';

export interface VysledekPrvnihoSpusteni {
  jazyk: Jazyk; rocnik: Rocnik; jmeno: string; pin: string;
}

// Prvni spusteni dela rodic: jazyk, rocnik, profil ditete, rodicovsky PIN.
// Zadny vstupni test pro dite.
export function PrvniSpusteni(props: {
  tokeny: Tokeny;
  onHotovo: (vysledek: VysledekPrvnihoSpusteni) => void;
}) {
  const [jazyk, setJazyk] = useState<Jazyk>('cs');
  const [rocnik, setRocnik] = useState<Rocnik>(1);
  const [jmeno, setJmeno] = useState('');
  const [pin, setPin] = useState('');
  const [pinZnovu, setPinZnovu] = useState('');
  // PIN se potvrzuje i pri prvnim spusteni (audit V1): preklep nesmi
  // rodice trvale zamknout ven z rodicovske casti.
  const pinySouhlasi = jePlatnyFormatPinu(pin) && pin === pinZnovu;
  const hotovo = jmeno.trim().length > 0 && pinySouhlasi;
  const text = { fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu, color: props.tokeny.text, fontWeight: '700' as const };
  return (
    <ScrollView contentContainerStyle={{ padding: ROZMERY.mezeraVelka, gap: ROZMERY.mezeraVelka }}>
      <View style={{ alignItems: 'center', gap: ROZMERY.mezera }}>
        <SamObrazek popis={t(jazyk, 'samPopis')} />
        <Text style={{ fontSize: ROZMERY.nadpis * props.tokeny.meritkoTextu, fontWeight: '800', color: props.tokeny.text }}>
          {t(jazyk, 'prvniSpusteniNadpis')}
        </Text>
      </View>
      <Text style={text}>{t(jazyk, 'vyberJazyk')}</Text>
      <Volba tokeny={props.tokeny} popisek={t(jazyk, 'jazykCs')} vybrano={jazyk === 'cs'} onPress={() => setJazyk('cs')} />
      <Volba tokeny={props.tokeny} popisek={t(jazyk, 'jazykSk')} vybrano={jazyk === 'sk'} onPress={() => setJazyk('sk')} />
      <Text style={text}>{t(jazyk, 'vyberRocnik')}</Text>
      {([1, 2, 3, 4, 5] as Rocnik[]).map((r) => (
        <Volba key={r} tokeny={props.tokeny} popisek={`${r}. ${t(jazyk, 'trida')}`}
          vybrano={rocnik === r} onPress={() => setRocnik(r)} />
      ))}
      <Text style={text}>{t(jazyk, 'jmenoDitete')}</Text>
      <TextInput
        value={jmeno} onChangeText={setJmeno} maxLength={40}
        accessibilityLabel={t(jazyk, 'jmenoDitete')}
        style={{
          minHeight: ROZMERY.dotykMin, borderWidth: 1, borderColor: props.tokeny.okraj,
          borderRadius: ROZMERY.radiusKarty, paddingHorizontal: ROZMERY.mezera,
          fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu, color: props.tokeny.text, backgroundColor: props.tokeny.povrch,
        }} />
      <Text style={text}>{t(jazyk, 'vytvorPin')}</Text>
      <PinKlavesnice jazyk={jazyk} tokeny={props.tokeny} hodnota={pin} onZmena={setPin} />
      <Text style={text}>{t(jazyk, 'zopakujPin')}</Text>
      <PinKlavesnice jazyk={jazyk} tokeny={props.tokeny} hodnota={pinZnovu} onZmena={setPinZnovu} />
      {pinZnovu.length >= 4 && !pinySouhlasi ? (
        <Text style={{ fontSize: ROZMERY.textVedlejsi * props.tokeny.meritkoTextu, color: props.tokeny.textZtlumeny }}>
          {t(jazyk, 'pinNesouhlasiOpakovani')}
        </Text>
      ) : null}
      <Tlacitko tokeny={props.tokeny} popisek={t(jazyk, 'hotovo')} zakazano={!hotovo}
        onPress={() => props.onHotovo({ jazyk, rocnik, jmeno: jmeno.trim(), pin })} />
    </ScrollView>
  );
}
