import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';
import { jePlatnyFormatPinu, overPin, vytvorPinZaznam } from '../jadro/pin.ts';
import { vytvorNahodnouSul } from '../jadro/nahoda.ts';
import {
  VYCHOZI_OCHRANA_PINU, jePinZamceny, zaznamenejNeuspesnyPin, zbyvaZamceniSekund,
} from '../jadro/pinOchrana.ts';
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
  onZmenaStavu: (stav: StavAplikace) => void;
}) {
  const jazyk = props.stav.nastaveni.jazyk;
  const [pin, setPin] = useState('');
  const [chyba, setChyba] = useState(false);
  const [zalohaText, setZalohaText] = useState<string | null>(null);
  const [ted, setTed] = useState(() => Date.now());
  const [obnova, setObnova] = useState<'skryta' | 'drzeni' | 'novy' | 'opakovani'>('skryta');
  const [novyPin, setNovyPin] = useState('');
  const [opakovani, setOpakovani] = useState('');
  const [chybaObnovy, setChybaObnovy] = useState(false);
  const casovacDrzeni = useRef<ReturnType<typeof setTimeout> | null>(null);

  const ochrana = props.stav.pinOchrana ?? VYCHOZI_OCHRANA_PINU;
  const zbyva = zbyvaZamceniSekund(ochrana, ted);
  useEffect(() => {
    if (zbyva <= 0) return undefined;
    const id = setInterval(() => setTed(Date.now()), 1000);
    return () => clearInterval(id);
  }, [zbyva > 0]);

  if (!props.odemceno) {
    if (obnova === 'novy' || obnova === 'opakovani') {
      const hodnota = obnova === 'novy' ? novyPin : opakovani;
      const nastav = obnova === 'novy' ? setNovyPin : setOpakovani;
      return (
        <View style={{ flex: 1, padding: ROZMERY.mezeraVelka, gap: ROZMERY.mezeraVelka, alignItems: 'center' }}>
          <Hlavicka tokeny={props.tokeny} nadpis={t(jazyk, 'rodice')} />
          <Text style={{ fontSize: ROZMERY.textDite, color: props.tokeny.text }}>
            {t(jazyk, obnova === 'novy' ? 'novyPin' : 'zopakujPin')}
          </Text>
          <PinKlavesnice tokeny={props.tokeny} hodnota={hodnota}
            onZmena={(h) => { nastav(h); setChybaObnovy(false); }} />
          {chybaObnovy ? (
            <Text style={{ fontSize: ROZMERY.textVedlejsi, color: props.tokeny.textZtlumeny }}>
              {t(jazyk, 'pinNesouhlasiOpakovani')}
            </Text>
          ) : null}
          <Tlacitko tokeny={props.tokeny} popisek={t(jazyk, 'pokracovat')}
            zakazano={!jePlatnyFormatPinu(hodnota)}
            onPress={() => {
              if (obnova === 'novy') { setObnova('opakovani'); return; }
              if (opakovani !== novyPin) {
                setChybaObnovy(true); setOpakovani(''); setNovyPin(''); setObnova('novy');
                return;
              }
              props.onZmenaStavu({
                ...props.stav,
                pin: vytvorPinZaznam(novyPin, vytvorNahodnouSul()),
                pinOchrana: { ...VYCHOZI_OCHRANA_PINU },
              });
              setObnova('skryta'); setNovyPin(''); setOpakovani(''); setPin('');
              props.onOdemceni();
            }} />
        </View>
      );
    }
    return (
      <View style={{ flex: 1, padding: ROZMERY.mezeraVelka, gap: ROZMERY.mezeraVelka, alignItems: 'center' }}>
        <Hlavicka tokeny={props.tokeny} nadpis={t(jazyk, 'rodice')} />
        <Text style={{ fontSize: ROZMERY.textDite, color: props.tokeny.text }}>{t(jazyk, 'zadejPin')}</Text>
        <PinKlavesnice tokeny={props.tokeny} hodnota={pin} onZmena={(h) => { setPin(h); setChyba(false); }} />
        {zbyva > 0 ? (
          <Text style={{ fontSize: ROZMERY.textVedlejsi, color: props.tokeny.textZtlumeny }}>
            {tSParametry(jazyk, 'pinZamceny', { sekund: zbyva })}
          </Text>
        ) : chyba ? (
          <Text style={{ fontSize: ROZMERY.textVedlejsi, color: props.tokeny.textZtlumeny }}>
            {t(jazyk, 'spatnyPin')}
          </Text>
        ) : null}
        <Tlacitko tokeny={props.tokeny} popisek={t(jazyk, 'pokracovat')}
          zakazano={zbyva > 0 || !jePlatnyFormatPinu(pin)}
          onPress={() => {
            if (jePinZamceny(ochrana)) { setTed(Date.now()); return; }
            if (overPin(pin, props.stav.pin)) {
              props.onZmenaStavu({ ...props.stav, pinOchrana: { ...VYCHOZI_OCHRANA_PINU } });
              props.onOdemceni(); setPin(''); setChyba(false);
            } else {
              props.onZmenaStavu({
                ...props.stav,
                pinOchrana: zaznamenejNeuspesnyPin(ochrana),
              });
              setChyba(true); setPin(''); setTed(Date.now());
            }
          }} />
        {obnova === 'skryta' ? (
          <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'zapomenutyPin')}
            onPress={() => setObnova('drzeni')} />
        ) : (
          <>
            <Text style={{ fontSize: ROZMERY.textVedlejsi, color: props.tokeny.textZtlumeny, textAlign: 'center' }}>
              {t(jazyk, 'obnovaPinuPopis')}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t(jazyk, 'drzProObnovu')}
              onPressIn={() => {
                casovacDrzeni.current = setTimeout(() => setObnova('novy'), 5000);
              }}
              onPressOut={() => {
                if (casovacDrzeni.current) clearTimeout(casovacDrzeni.current);
              }}
              style={{
                minHeight: ROZMERY.dotykMin, borderRadius: ROZMERY.radiusTlacitka,
                paddingHorizontal: ROZMERY.mezeraVelka, justifyContent: 'center', alignItems: 'center',
                backgroundColor: props.tokeny.povrchZtlumeny,
              }}>
              <Text style={{ fontSize: ROZMERY.textDite, fontWeight: '700', color: props.tokeny.text }}>
                {t(jazyk, 'drzProObnovu')}
              </Text>
            </Pressable>
          </>
        )}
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
