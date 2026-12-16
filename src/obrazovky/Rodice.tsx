import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';
import { overPin } from '../jadro/pin.ts';
import type { StavAplikace } from '../jadro/typy.ts';
import { exportujZalohu } from '../jadro/zaloha.ts';
import { vyhodnotLicenci } from '../licence/stav.ts';
import type { StavLicence } from '../licence/typy.ts';
import { t, tSParametry, type KlicTextu } from '../lokalizace/index.ts';
import { dovednostPodleId } from '../mise/index.ts';
import type { StavDovednosti } from '../jadro/typy.ts';

// Auditni nalez V6: rodic vidi lokalizovane nazvy dovednosti
// a slovni stavy, nikdy syrova ID ani enumy.
const KLIC_STAVU: Record<StavDovednosti, KlicTextu> = {
  nova: 'stavNova',
  'uci-se': 'stavUciSe',
  zvlada: 'stavZvlada',
  jista: 'stavJista',
};
import { Hlavicka } from '../komponenty/Hlavicka.tsx';
import { Karta } from '../komponenty/Karta.tsx';
import { PinKlavesnice } from '../komponenty/PinKlavesnice.tsx';
import { Tlacitko } from '../komponenty/Tlacitko.tsx';
import { RodiceData } from './RodiceData.tsx';

// Rodicovska cast je vzdy za PINem. Zalohu bez PINu/hashu lze exportovat;
// obnova a sdileni souboru doda platforma (souborovy dialog).
export function Rodice(props: {
  tokeny: Tokeny; stav: StavAplikace; licence: StavLicence;
  odemceno: boolean; onOdemceni: () => void;
  onNastaveni: () => void;
}) {
  const jazyk = props.stav.nastaveni.jazyk;
  const [pin, setPin] = useState('');
  const [chyba, setChyba] = useState(false);
  const [zalohaText, setZalohaText] = useState<string | null>(null);

  if (!props.odemceno) {
    return (
      <View style={{ flex: 1, padding: ROZMERY.mezeraVelka, gap: ROZMERY.mezeraVelka, alignItems: 'center' }}>
        <Hlavicka tokeny={props.tokeny} nadpis={t(jazyk, 'rodice')} />
        <Text style={{ fontSize: ROZMERY.textDite, color: props.tokeny.text }}>{t(jazyk, 'zadejPin')}</Text>
        <PinKlavesnice tokeny={props.tokeny} hodnota={pin} onZmena={(h) => { setPin(h); setChyba(false); }} />
        {chyba ? (
          <Text style={{ fontSize: ROZMERY.textVedlejsi, color: props.tokeny.textZtlumeny }}>
            {t(jazyk, 'spatnyPin')}
          </Text>
        ) : null}
        <Tlacitko tokeny={props.tokeny} popisek={t(jazyk, 'pokracovat')} onPress={() => {
          if (overPin(pin, props.stav.pin)) { props.onOdemceni(); setPin(''); }
          else setChyba(true);
        }} />
      </View>
    );
  }

  const profilId = props.stav.aktivniProfilId ?? '';
  const dovednosti = Object.values(props.stav.dovednosti[profilId] ?? {});
  return (
    <View style={{ flex: 1 }}>
      <Hlavicka tokeny={props.tokeny} nadpis={t(jazyk, 'rodice')} />
      <ScrollView contentContainerStyle={{ padding: ROZMERY.mezeraVelka, gap: ROZMERY.mezera }}>
        <Karta tokeny={props.tokeny}>
          <Text style={{ fontSize: ROZMERY.textDite, fontWeight: '700', color: props.tokeny.text }}>
            {t(jazyk, 'prehledDovednosti')}
          </Text>
          {dovednosti.length === 0 ? (
            <Text style={{ fontSize: ROZMERY.textVedlejsi, color: props.tokeny.textZtlumeny }}>
              {t(jazyk, 'zadneDovednosti')}
            </Text>
          ) : dovednosti.map((d) => {
            const definice = dovednostPodleId(d.dovednostId);
            const nazev = definice
              ? t(jazyk, definice.nazevKlic as KlicTextu)
              : t(jazyk, 'dovednostJina');
            return (
              <Text key={d.dovednostId} style={{ fontSize: ROZMERY.textVedlejsi, color: props.tokeny.text }}>
                {nazev}: {t(jazyk, KLIC_STAVU[d.stav])} (
                {tSParametry(jazyk, 'uspesnychPokusu', { uspesne: d.uspesne, pokusy: d.pokusy })})
              </Text>
            );
          })}
        </Karta>
        <Karta tokeny={props.tokeny}>
          <Text style={{ fontSize: ROZMERY.textDite, fontWeight: '700', color: props.tokeny.text }}>
            {t(jazyk, 'profily')}
          </Text>
          {props.stav.profily.map((p) => (
            <Text key={p.id} style={{ fontSize: ROZMERY.textVedlejsi, color: props.tokeny.text }}>
              {p.jmeno} · {p.rocnik}. {t(jazyk, 'trida')}
            </Text>
          ))}
        </Karta>
        <Karta tokeny={props.tokeny}>
          <Text style={{ fontSize: ROZMERY.textDite, fontWeight: '700', color: props.tokeny.text }}>
            {t(jazyk, 'licence')}
          </Text>
          <Text style={{ fontSize: ROZMERY.textVedlejsi, color: props.tokeny.textZtlumeny }}>
            {t(jazyk, {
              aktivni: 'licenceAktivni',
              'offline-grace': 'licenceOffline',
              expirovana: 'licenceExpirovana',
              neaktivni: 'licenceNeaktivni',
            }[vyhodnotLicenci(props.licence)] as KlicTextu)}
          </Text>
        </Karta>
        <RodiceData tokeny={props.tokeny} jazyk={jazyk} />
        <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'nastaveni')} onPress={props.onNastaveni} />
        <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'exportZalohy')}
          onPress={() => setZalohaText(exportujZalohu(props.stav))} />
        {zalohaText ? (
          <Text style={{ fontSize: ROZMERY.textVedlejsi, color: props.tokeny.textZtlumeny }}>{zalohaText}</Text>
        ) : null}
      </ScrollView>
    </View>
  );
}
