import React, { useState } from 'react';
import {
  Image, Pressable, ScrollView, Text, useWindowDimensions, View,
  type ImageSourcePropType,
} from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';
import { jeTablet } from '../design/rozlozeni.ts';
import type { Jazyk, Odmena } from '../jadro/typy.ts';
import { t, tSParametry, type KlicTextu } from '../lokalizace/index.ts';
import type { MiseDefinice } from '../mise/index.ts';
import { textMise } from '../svety/texty.ts';
import {
  postupSceny, stavPrvku, type PrvekSceny, type StavPrvku,
} from '../svety/scena/prvky.ts';
import { SamObrazek } from '../komponenty/SamObrazek.tsx';
import { Tlacitko } from '../komponenty/Tlacitko.tsx';

// Graficka scena sveta: jeden obrazek cele sceny, prvky se meni podle
// hotovych misi (stejny princip jako mestecko sveta 2). Seznam misi
// zustava jako rovnocenna alternativa pro pristupnost.
export interface TextySceny {
  uvodKlic: string;
  zpetKlic: string;
  misePrvkuKlic: string;
  // Klice stavu jsou `${stavPrefix}0` az `${stavPrefix}3`.
  stavPrefix: string;
}

export function ScenaSveta(props: {
  tokeny: Tokeny;
  jazyk: Jazyk;
  miseSveta: MiseDefinice[];
  odmeny: Odmena[];
  doporucenaId?: string;
  pozadi: ImageSourcePropType;
  prvky: PrvekSceny[];
  texty: TextySceny;
  onVyberMise: (mise: MiseDefinice) => void;
}) {
  const { width } = useWindowDimensions();
  const tablet = jeTablet(width);
  const [rezim, setRezim] = useState<'mapa' | 'seznam'>('mapa');
  const [sirkaSceny, setSirkaSceny] = useState(0);
  const [vybranaId, setVybranaId] = useState<string | null>(null);
  const stavy = stavPrvku(props.prvky, props.miseSveta, props.odmeny);
  const postup = postupSceny(props.miseSveta, props.odmeny);
  const vybrana = stavy.find((s) => s.prvek.id === vybranaId) ?? null;
  const ziskane = new Set(props.odmeny.map((o) => o.id));
  const doporucenaObj = props.miseSveta.find((m) => m.id === props.doporucenaId);
  const efektivniDoporucenaId = doporucenaObj && !ziskane.has(doporucenaObj.odmenaId)
    ? doporucenaObj.id
    : props.miseSveta.find((m) => !ziskane.has(m.odmenaId))?.id;

  const nazevPrvku = (stav: StavPrvku) =>
    t(props.jazyk, stav.prvek.nazevKlic as KlicTextu);
  const popisStavu = (stav: StavPrvku) =>
    t(props.jazyk, `${props.texty.stavPrefix}${stav.stupen}` as KlicTextu);

  const tecky = (stav: StavPrvku) => (
    <View style={{ flexDirection: 'row', gap: 6 }} accessibilityElementsHidden>
      {[0, 1, 2].map((i) => (
        <View key={i} style={{
          width: 14, height: 14, borderRadius: 7,
          backgroundColor: i < stav.stupen ? stav.prvek.akcent : props.tokeny.povrchZtlumeny,
          borderWidth: 1, borderColor: stav.prvek.akcent,
        }} />
      ))}
    </View>
  );

  const tlacitkoMise = (mise: MiseDefinice, index: number) => {
    const hotova = ziskane.has(mise.odmenaId);
    const doporucena = mise.id === efektivniDoporucenaId;
    return (
      <Pressable key={mise.id} accessibilityRole="button"
        accessibilityLabel={`${index + 1}. ${textMise(props.jazyk, mise.nazevKlic)}${hotova ? `, ${t(props.jazyk, 'miseHotovaStitek')}` : ''}`}
        onPress={() => props.onVyberMise(mise)}
        style={{
          width: tablet ? '48%' : '100%', minHeight: ROZMERY.dotykMin,
          justifyContent: 'center', backgroundColor: props.tokeny.povrch,
          borderWidth: doporucena ? 3 : 2,
          borderColor: doporucena ? '#E08A2E' : props.tokeny.okraj,
          borderRadius: ROZMERY.radiusKarty, padding: ROZMERY.mezera,
        }}>
        <Text style={{
          fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu,
          fontWeight: '700', color: props.tokeny.text,
        }}>
          {hotova ? '✓ ' : ''}{index + 1}. {textMise(props.jazyk, mise.nazevKlic)}
        </Text>
        {doporucena ? (
          <Text style={{
            fontSize: ROZMERY.textVedlejsi * props.tokeny.meritkoTextu,
            color: props.tokeny.textZtlumeny,
          }}>{t(props.jazyk, 'tadyPokracuj')}</Text>
        ) : null}
      </Pressable>
    );
  };

  if (vybrana) {
    return (
      <ScrollView contentContainerStyle={{ padding: ROZMERY.mezeraVelka, gap: ROZMERY.mezera }}>
        <Tlacitko tokeny={props.tokeny} druh="vedlejsi"
          popisek={`← ${t(props.jazyk, props.texty.zpetKlic as KlicTextu)}`}
          onPress={() => setVybranaId(null)} />
        <View style={{
          backgroundColor: props.tokeny.povrch, borderWidth: 3,
          borderColor: vybrana.prvek.akcent, borderRadius: ROZMERY.radiusKarty,
          overflow: 'hidden',
        }}>
          <Image source={vybrana.prvek.obrazky[vybrana.stupen]}
            accessibilityRole="image"
            accessibilityLabel={`${nazevPrvku(vybrana)}, ${popisStavu(vybrana)}`}
            style={{ width: '100%', height: tablet ? 360 : 280, backgroundColor: props.tokeny.povrchZtlumeny }} resizeMode="contain" />
          <View style={{ padding: ROZMERY.mezera, gap: 8 }}>
            <Text style={{
              fontSize: ROZMERY.textDiteVelky * props.tokeny.meritkoTextu,
              fontWeight: '800', color: props.tokeny.text,
            }}>{nazevPrvku(vybrana)}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: ROZMERY.mezera }}>
              {tecky(vybrana)}
              <Text style={{
                fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu,
                color: props.tokeny.textZtlumeny,
              }}>{popisStavu(vybrana)}</Text>
            </View>
          </View>
        </View>
        <Text style={{
          fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu,
          fontWeight: '700', color: props.tokeny.text,
        }}>{t(props.jazyk, props.texty.misePrvkuKlic as KlicTextu)}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: ROZMERY.mezera }}>
          {vybrana.mise.map((mise) =>
            tlacitkoMise(mise, props.miseSveta.indexOf(mise)))}
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ padding: ROZMERY.mezeraVelka, gap: ROZMERY.mezera }}>
      <View style={{
        flexDirection: 'row', alignItems: 'center', gap: ROZMERY.mezera,
        backgroundColor: props.tokeny.povrch, borderWidth: 2,
        borderColor: props.tokeny.okraj, borderRadius: ROZMERY.radiusKarty,
        padding: ROZMERY.mezera,
      }}>
        <SamObrazek velikost={tablet ? 104 : 84} popis={t(props.jazyk, 'samPopis')} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={{
            fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu,
            fontWeight: '700', color: props.tokeny.text,
          }}>{t(props.jazyk, props.texty.uvodKlic as KlicTextu)}</Text>
          <Text style={{
            fontSize: ROZMERY.textVedlejsi * props.tokeny.meritkoTextu,
            color: props.tokeny.textZtlumeny,
          }}>{tSParametry(props.jazyk, 'mesteckoPostup', {
            hotovo: postup.hotovo, celkem: postup.celkem,
          })}</Text>
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: ROZMERY.mezera }}>
        {(['mapa', 'seznam'] as const).map((r) => (
          <Pressable key={r} accessibilityRole="button"
            accessibilityState={{ selected: rezim === r }}
            accessibilityLabel={t(props.jazyk, r === 'mapa' ? 'mesteckoMapa' : 'mesteckoSeznam')}
            onPress={() => setRezim(r)}
            style={{
              flex: 1, minHeight: ROZMERY.dotykMin, alignItems: 'center',
              justifyContent: 'center', borderRadius: ROZMERY.radiusTlacitka,
              borderWidth: 2,
              borderColor: rezim === r ? '#E08A2E' : props.tokeny.okraj,
              backgroundColor: rezim === r ? props.tokeny.povrchZtlumeny : props.tokeny.povrch,
              padding: ROZMERY.mezera,
            }}>
            <Text style={{
              fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu,
              fontWeight: '700', color: props.tokeny.text,
            }}>{t(props.jazyk, r === 'mapa' ? 'mesteckoMapa' : 'mesteckoSeznam')}</Text>
          </Pressable>
        ))}
      </View>

      {rezim === 'seznam' ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: ROZMERY.mezera }}>
          {props.miseSveta.map((mise, i) => tlacitkoMise(mise, i))}
        </View>
      ) : (
        <View onLayout={(e) => setSirkaSceny(e.nativeEvent.layout.width)} style={{
          position: 'relative', width: '100%', aspectRatio: 1152 / 1536,
          borderRadius: ROZMERY.radiusKarty, overflow: 'hidden',
          borderWidth: 2, borderColor: props.tokeny.okraj,
        }}>
          <Image source={props.pozadi} accessibilityElementsHidden
            style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, width: '100%', height: '100%' }}
            resizeMode="cover" />
          {[...stavy].reverse()
            // Doporuceny prvek kreslime posledni, aby jeho stitek
            // neprekryl sousedni prvek v popredi.
            .sort((a, b) =>
              Number(a.mise.some((m) => m.id === efektivniDoporucenaId))
              - Number(b.mise.some((m) => m.id === efektivniDoporucenaId)))
            .map((stav) => {
            const poz = stav.prvek.pozice;
            const doporucena = stav.mise.some((m) => m.id === efektivniDoporucenaId);
            // Stitek „Tady pokracuj“ nesmi vyjet ze sceny (overflow hidden).
            const scena = sirkaSceny > 0 ? sirkaSceny : Math.max(0, width - 2 * ROZMERY.mezeraVelka);
            const sirkaStitku = Math.ceil(155 * props.tokeny.meritkoTextu);
            const stredPrvku = (poz.x / 100) * scena;
            const levaHranaStitku = Math.min(
              Math.max(stredPrvku - sirkaStitku / 2, 4),
              Math.max(4, scena - sirkaStitku - 4),
            );
            const posunStitku = levaHranaStitku - ((poz.x - poz.sirka / 2) / 100) * scena;
            return (
              <Pressable key={stav.prvek.id} accessibilityRole="button"
                accessibilityLabel={`${nazevPrvku(stav)}, ${popisStavu(stav)}, ${tSParametry(props.jazyk, 'mesteckoPostup', { hotovo: stav.hotoveMise.length, celkem: stav.mise.length })}`}
                onPress={() => setVybranaId(stav.prvek.id)}
                style={{
                  position: 'absolute',
                  left: `${poz.x - poz.sirka / 2}%`,
                  top: `${poz.y - poz.sirka * 0.72}%`,
                  width: `${poz.sirka}%`, aspectRatio: 1,
                  minHeight: ROZMERY.dotykMin,
                  borderWidth: doporucena ? 4 : 0,
                  borderColor: '#E08A2E', borderRadius: 24,
                  alignItems: 'center', justifyContent: 'flex-end',
                }}>
                {/* Kontaktni stin: prvek sedi na zemi, nelevituje. */}
                <View accessibilityElementsHidden style={{
                  position: 'absolute', bottom: '1%', left: '13%',
                  width: '74%', height: '9%', borderRadius: 999,
                  backgroundColor: 'rgba(28, 38, 18, 0.30)',
                }} />
                <Image source={stav.prvek.obrazky[stav.stupen]}
                  accessibilityElementsHidden
                  style={{ width: '100%', height: '88%' }} resizeMode="contain" />
                {doporucena ? (
                  <View style={{
                    position: 'absolute', bottom: -6, left: posunStitku,
                    width: sirkaStitku, alignItems: 'center',
                  }}>
                    <View style={{
                      backgroundColor: '#E08A2E', borderRadius: 999,
                      paddingHorizontal: 12, paddingVertical: 4,
                      borderWidth: 2, borderColor: '#FFFFFF',
                    }}>
                      <Text numberOfLines={1} style={{
                        fontSize: ROZMERY.textVedlejsi * props.tokeny.meritkoTextu,
                        fontWeight: '800', color: '#FFFFFF',
                      }}>{t(props.jazyk, 'tadyPokracuj')}</Text>
                    </View>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}
