import React from 'react';
import { ScrollView, Switch, Text, View } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';
import type { Nastaveni as NastaveniTyp, RezimVzhledu } from '../jadro/typy.ts';
import { t, type KlicTextu } from '../lokalizace/index.ts';
import { Hlavicka } from '../komponenty/Hlavicka.tsx';
import { Karta } from '../komponenty/Karta.tsx';
import { Volba } from '../komponenty/Volba.tsx';
import { Tlacitko } from '../komponenty/Tlacitko.tsx';

function RadekPrepinace(props: {
  tokeny: Tokeny; popisek: string; hodnota: boolean; onZmena: (h: boolean) => void;
  zakazano?: boolean;
}) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: ROZMERY.dotykMin }}>
      <Text style={{ fontSize: ROZMERY.textDite, color: props.tokeny.text }}>{props.popisek}</Text>
      <Switch value={props.hodnota && !props.zakazano} disabled={props.zakazano}
        onValueChange={props.onZmena} accessibilityLabel={props.popisek}
        trackColor={{ false: props.tokeny.okraj, true: props.tokeny.primarni }}
        thumbColor={props.tokeny.povrch} />
    </View>
  );
}

export function Nastaveni(props: {
  tokeny: Tokeny; nastaveni: NastaveniTyp;
  onZmena: (nastaveni: NastaveniTyp) => void;
  onZpet: () => void;
}) {
  const n = props.nastaveni;
  const zmen = (cast: Partial<NastaveniTyp>) => props.onZmena({ ...n, ...cast });
  const vzhledy: { id: RezimVzhledu; klic: KlicTextu }[] = [
    { id: 'svetly', klic: 'vzhledSvetly' },
    { id: 'tmavy', klic: 'vzhledTmavy' },
    { id: 'oled', klic: 'vzhledOled' },
  ];
  return (
    <View style={{ flex: 1 }}>
      <Hlavicka tokeny={props.tokeny} nadpis={t(n.jazyk, 'nastaveni')} />
      <ScrollView contentContainerStyle={{ padding: ROZMERY.mezeraVelka, paddingTop: 0, gap: ROZMERY.mezera }}>
        <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={`← ${t(n.jazyk, 'zpet')}`} onPress={props.onZpet} />
        <Karta tokeny={props.tokeny}>
          <RadekPrepinace tokeny={props.tokeny} popisek={t(n.jazyk, 'zvuk')}
            hodnota={n.zvuk} zakazano={n.klidnyRezim}
            onZmena={(h) => zmen({ zvuk: h })} />
          <RadekPrepinace tokeny={props.tokeny} popisek={t(n.jazyk, 'predcitani')}
            hodnota={n.predcitani} onZmena={(h) => zmen({ predcitani: h })} />
          <RadekPrepinace tokeny={props.tokeny} popisek={t(n.jazyk, 'klidnyRezim')}
            hodnota={n.klidnyRezim} onZmena={(h) => zmen({ klidnyRezim: h })} />
        </Karta>
        <Karta tokeny={props.tokeny}>
          <Text style={{ fontSize: ROZMERY.textDite, fontWeight: '700', color: props.tokeny.text }}>
            {t(n.jazyk, 'vzhled')}
          </Text>
          {vzhledy.map((v) => (
            <Volba key={v.id} tokeny={props.tokeny} popisek={t(n.jazyk, v.klic)}
              vybrano={n.vzhled === v.id} onPress={() => zmen({ vzhled: v.id })} />
          ))}
        </Karta>
        <Karta tokeny={props.tokeny}>
          <Text style={{ fontSize: ROZMERY.textDite, fontWeight: '700', color: props.tokeny.text }}>
            {t(n.jazyk, 'jazyk')} · {t(n.jazyk, 'mena')}
          </Text>
          <Volba tokeny={props.tokeny} popisek="Čeština · Kč" vybrano={n.jazyk === 'cs'}
            onPress={() => zmen({ jazyk: 'cs', mena: 'CZK' })} />
          <Volba tokeny={props.tokeny} popisek="Slovenčina · €" vybrano={n.jazyk === 'sk'}
            onPress={() => zmen({ jazyk: 'sk', mena: 'EUR' })} />
        </Karta>
      </ScrollView>
    </View>
  );
}
