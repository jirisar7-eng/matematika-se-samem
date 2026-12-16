import React, { useState } from 'react';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';
import { sirkaPolozky } from '../design/rozlozeni.ts';
import type { Jazyk, ZaznamDovednosti } from '../jadro/typy.ts';
import { t, type KlicTextu } from '../lokalizace/index.ts';
import { doporucenaMise, misePodleId, miseProSvet, podporaProMisi, type MiseDefinice } from '../mise/index.ts';
import { textMise } from '../svety/texty.ts';
import { svetPodleId } from '../svety/svety.ts';
import { OBRAZKY_SVETU } from '../svety/obrazky.ts';
import { Hlavicka } from '../komponenty/Hlavicka.tsx';
import { SamObrazek } from '../komponenty/SamObrazek.tsx';
import { Tlacitko } from '../komponenty/Tlacitko.tsx';
import { PrubehMise } from './PrubehMise.tsx';
import type { Zvuk } from '../zvuk/zvuk.ts';

// Obal sveta: seznam misi (dite vidi pribehove nazvy), po vyberu
// prubeh mise. Svet bez obsahu ukazuje puvodni hlasku. Doporucena
// mise z adaptace je vyraznena; uceni cil vidi rodic v prehledu.
export function MiseObal(props: {
  tokeny: Tokeny; jazyk: Jazyk; svetId: string;
  zaznamyDovednosti: Record<string, ZaznamDovednosti>;
  pocatecniMiseId?: string | null;
  onPokus: (dovednostId: string, uspesny: boolean) => void;
  onDokonceni: (mise: MiseDefinice) => void;
  onUkoncit: () => void;
  zvuk: Zvuk;
  predcitaniPovoleno: boolean;
}) {
  const { width } = useWindowDimensions();
  const svet = svetPodleId(props.svetId);
  const miseSveta = miseProSvet(props.svetId);
  const [vybranaId, setVybranaId] = useState<string | null>(props.pocatecniMiseId ?? null);
  const [seed, setSeed] = useState(() => `${props.svetId}-${Date.now()}`);
  const vybrana = vybranaId ? misePodleId(vybranaId) : undefined;
  const doporucena = doporucenaMise(props.svetId, props.zaznamyDovednosti);

  if (vybrana) {
    const dalsi = miseSveta.find((m) => m.poradi === vybrana.poradi + 1);
    return (
      <PrubehMise key={`${vybrana.id}-${seed}`} tokeny={props.tokeny} jazyk={props.jazyk}
        mise={vybrana} seed={`${seed}-${vybrana.id}`}
        podpora={podporaProMisi(vybrana, props.zaznamyDovednosti)}
        onPokus={props.onPokus} onDokonceni={props.onDokonceni}
        zvuk={props.zvuk} predcitaniPovoleno={props.predcitaniPovoleno}
        onUkoncit={props.onUkoncit}
        onDalsiMise={dalsi ? () => {
          setSeed(`${props.svetId}-${Date.now()}`);
          setVybranaId(dalsi.id);
        } : undefined} />
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <Hlavicka tokeny={props.tokeny}
        nadpis={svet ? t(props.jazyk, svet.nazevKlic as KlicTextu) : ''} />
      {miseSveta.length === 0 ? (
        <View style={{
          flex: 1, alignItems: 'center', justifyContent: 'center',
          padding: ROZMERY.mezeraVelka, gap: ROZMERY.mezera,
        }}>
          <SamObrazek velikost={240} zdroj={svet ? OBRAZKY_SVETU[svet.id] : undefined} popis={t(props.jazyk, 'samPopis')} />
          <Text style={{ fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu, color: props.tokeny.text, textAlign: 'center' }}>
            {t(props.jazyk, 'miseZatimNeni')}
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: ROZMERY.mezeraVelka, gap: ROZMERY.mezera }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: ROZMERY.mezera }}>
          <Text style={{ fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu, fontWeight: '700', color: props.tokeny.text }}>
            {t(props.jazyk, 'vyberMisi')}
          </Text>
          {miseSveta.map((mise, indexMise) => (
            <Pressable key={mise.id} accessibilityRole="button"
              accessibilityLabel={textMise(props.jazyk, mise.nazevKlic)}
              onPress={() => {
                setSeed(`${props.svetId}-${Date.now()}`);
                setVybranaId(mise.id);
              }}
              style={{
                width: sirkaPolozky(width),
                minHeight: ROZMERY.dotykMin, justifyContent: 'center',
                backgroundColor: props.tokeny.povrch,
                borderWidth: mise.id === doporucena?.id ? 3 : 2,
                borderColor: mise.id === doporucena?.id
                  ? (svet?.akcent ?? props.tokeny.akcent) : props.tokeny.okraj,
                borderRadius: ROZMERY.radiusKarty, padding: ROZMERY.mezera,
              }}>
              <Text style={{ fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu, fontWeight: '700', color: props.tokeny.text }}>
                {indexMise + 1}. {textMise(props.jazyk, mise.nazevKlic)}
              </Text>
            </Pressable>
          ))}
          </View>
        </ScrollView>
      )}
      <View style={{ padding: ROZMERY.mezeraVelka, paddingTop: 0 }}>
        <Tlacitko tokeny={props.tokeny} druh="vedlejsi"
          popisek={`✕ ${t(props.jazyk, 'ukoncitMisi')}`} onPress={props.onUkoncit} />
      </View>
    </View>
  );
}
