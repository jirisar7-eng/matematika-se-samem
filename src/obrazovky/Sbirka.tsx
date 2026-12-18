import React from 'react';
import { ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';
import { sirkaPolozky } from '../design/rozlozeni.ts';
import type { Jazyk, Odmena, Profil, UdalostOdemceni } from '../jadro/typy.ts';
import { jeSvetViditelny } from '../jadro/svetyRocniku.ts';
import { polozkySbirky, postupMap } from '../jadro/sbirka.ts';
import { t, tSParametry, type KlicTextu } from '../lokalizace/index.ts';
import { svetPodleId } from '../svety/svety.ts';
import { OBRAZKY_SVETU } from '../svety/obrazky.ts';
import { textMise } from '../svety/texty.ts';
import { Hlavicka } from '../komponenty/Hlavicka.tsx';
import { Karta } from '../komponenty/Karta.tsx';
import { SamObrazek } from '../komponenty/SamObrazek.tsx';

// Funkcni sbirka: casti mapy podle postupu svetu a nalepky s nazvy
// misi. Zadna mena, loot boxy, zebricky ani surova ID.
export function Sbirka(props: { tokeny: Tokeny; jazyk: Jazyk; profil: Profil | null; odmeny: Odmena[]; odemceni?: UdalostOdemceni[] }) {
  const { width } = useWindowDimensions();
  const meritko = props.tokeny.meritkoTextu;
  const odemceniViditelne = (props.odemceni ?? []).filter((u) => jeSvetViditelny(props.profil, u.svetId));
  const polozky = polozkySbirky(props.odmeny)
    .filter((x) => !x.svetId || jeSvetViditelny(props.profil, x.svetId));
  const mapy = postupMap(props.odmeny)
    .filter((x) => jeSvetViditelny(props.profil, x.svetId));
  const nazevSveta = (svetId: string | null) => {
    const svet = svetId ? svetPodleId(svetId) : undefined;
    if (svet) return t(props.jazyk, svet.nazevKlic as KlicTextu);
    // Stare odmeny a udalosti nesou puvodni id sveta rocniku.
    const puvodni: Record<string, string> = {
      'samuv-les': 'svetLes', 'mestecko-obchod': 'svetMestecko',
      'samova-dilna': 'svetDilna', 'samova-vyprava': 'svetVyprava',
      'kuchyne-laborator': 'svetKuchyne',
    };
    return svetId && puvodni[svetId]
      ? t(props.jazyk, puvodni[svetId] as KlicTextu) : '';
  };
  return (
    <View style={{ flex: 1 }}>
      <Hlavicka tokeny={props.tokeny} nadpis={t(props.jazyk, 'sbirka')} />
      <ScrollView contentContainerStyle={{ padding: ROZMERY.mezeraVelka, gap: ROZMERY.mezera }}>
        <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny }}>
          {t(props.jazyk, 'sbirkaUvod')}
        </Text>
        <Karta tokeny={props.tokeny}>
          <Text style={{ fontSize: ROZMERY.textDite * meritko, fontWeight: '700', color: props.tokeny.text }}>
            {t(props.jazyk, 'sbirkaMinihryNadpis')}
          </Text>
          {odemceniViditelne.length === 0 ? (
            <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny }}>
              {t(props.jazyk, 'sbirkaMinihryPrazdne')}
            </Text>
          ) : odemceniViditelne.map((u) => (
            <Text key={u.id} style={{ fontSize: ROZMERY.textDite * meritko, color: props.tokeny.text }}>
              {t(props.jazyk, u.minihraKlic as KlicTextu)} — {nazevSveta(u.svetId)}
            </Text>
          ))}
          {odemceniViditelne.length > 0 ? (
            <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny }}>
              {t(props.jazyk, 'sbirkaMinihryText')}
            </Text>
          ) : null}
        </Karta>
        {mapy.map((mapa) => (
          <Karta key={mapa.svetId} tokeny={props.tokeny}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: ROZMERY.mezera }}>
              <SamObrazek velikost={72} zdroj={OBRAZKY_SVETU[mapa.svetId]}
                popis={nazevSveta(mapa.svetId)} />
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={{ fontSize: ROZMERY.textDite * meritko, fontWeight: '700', color: props.tokeny.text }}>
                  {t(props.jazyk, 'sbirkaMapaNadpis')}: {nazevSveta(mapa.svetId)}
                </Text>
                <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny }}>
                  {mapa.hotova
                    ? t(props.jazyk, 'mapaHotova')
                    : tSParametry(props.jazyk, 'mapaPostup', {
                      ziskane: mapa.ziskane, celkem: mapa.celkem,
                    })}
                </Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  {Array.from({ length: mapa.celkem }, (_, i) => (
                    <View key={i} style={{
                      width: 16, height: 16, borderRadius: 8,
                      backgroundColor: i < mapa.ziskane
                        ? props.tokeny.akcent : props.tokeny.povrchZtlumeny,
                      borderWidth: 1, borderColor: props.tokeny.okraj,
                    }} />
                  ))}
                </View>
              </View>
            </View>
          </Karta>
        ))}
        {polozky.length === 0 ? (
          <Karta tokeny={props.tokeny}>
            <View style={{ alignItems: 'center', gap: ROZMERY.mezera }}>
              <SamObrazek velikost={140} popis={t(props.jazyk, 'samPopis')} />
              <Text style={{ fontSize: ROZMERY.textDite * meritko, color: props.tokeny.text, textAlign: 'center' }}>
                {t(props.jazyk, 'sbirkaPrazdna')}
              </Text>
            </View>
          </Karta>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: ROZMERY.mezera }}>
            {polozky.map((polozka) => (
              <View key={polozka.odmenaId} style={{ width: sirkaPolozky(width) }}>
                <Karta tokeny={props.tokeny}>
                  <Text style={{ fontSize: ROZMERY.textDite * meritko, fontWeight: '700', color: props.tokeny.text }}>
                    {polozka.druh === 'cast-mapy'
                      ? `${t(props.jazyk, 'castMapy')}: ${nazevSveta(polozka.svetId)}`
                      : polozka.miseNazevKlic
                        ? textMise(props.jazyk, polozka.miseNazevKlic)
                        : t(props.jazyk, 'nalepkaObecna')}
                  </Text>
                  {polozka.svetId ? (
                    <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny }}>
                      {nazevSveta(polozka.svetId)}
                    </Text>
                  ) : null}
                </Karta>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
