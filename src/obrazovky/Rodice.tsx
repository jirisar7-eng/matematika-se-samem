import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';
import { jePlatnyFormatPinu, overPin, vytvorPinZaznam } from '../jadro/pin.ts';
import { vytvorNahodnouSul } from '../jadro/nahoda.ts';
import {
  VYCHOZI_OCHRANA_PINU, jePinZamceny, zaznamenejNeuspesnyPin, zbyvaZamceniSekund,
} from '../jadro/pinOchrana.ts';
import type { StavAplikace } from '../jadro/typy.ts';
import { exportujZalohu, obnovZeZalohy } from '../jadro/zaloha.ts';
import { vyhodnotLicenci } from '../licence/stav.ts';
import type { StavLicence } from '../licence/typy.ts';
import { t, tSParametry, type KlicTextu } from '../lokalizace/index.ts';
import { doporucenaMise } from '../mise/index.ts';
import { KLIC_STAVU, prehledDovednosti, souhrnStavu } from '../rodice/prehled.ts';
import { sirkaPolozky } from '../design/rozlozeni.ts';
import { Hlavicka } from '../komponenty/Hlavicka.tsx';
import { Karta } from '../komponenty/Karta.tsx';
import { PinKlavesnice } from '../komponenty/PinKlavesnice.tsx';
import { Tlacitko } from '../komponenty/Tlacitko.tsx';
import { RodiceData } from './RodiceData.tsx';
import { RodiceList } from './RodiceList.tsx';
import { RodiceNapoveda } from './RodiceNapoveda.tsx';
import { nastavPropojeni } from '../propojeni/odemceni.ts';
import { miseProSvet } from '../mise/index.ts';

// Rodicovska cast je vzdy za PINem. Zalohu bez PINu/hashu lze exportovat;
// obnova a sdileni souboru doda platforma (souborovy dialog).
export function Rodice(props: {
  tokeny: Tokeny; stav: StavAplikace; licence: StavLicence;
  odemceno: boolean; onOdemceni: () => void; onZamknuti: () => void;
  onNastaveni: () => void;
  onZmenaStavu: (stav: StavAplikace) => void;
}) {
  const jazyk = props.stav.nastaveni.jazyk;
  const { width: sirkaOkna } = useWindowDimensions();
  const [pin, setPin] = useState('');
  const [chyba, setChyba] = useState(false);
  const [zalohaText, setZalohaText] = useState<string | null>(null);
  const [obnovaText, setObnovaText] = useState('');
  const [obnovaStav, setObnovaStav] = useState<'ok' | 'chyba' | null>(null);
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
          <Text style={{ fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu, color: props.tokeny.text }}>
            {t(jazyk, obnova === 'novy' ? 'novyPin' : 'zopakujPin')}
          </Text>
          <PinKlavesnice jazyk={jazyk} tokeny={props.tokeny} hodnota={hodnota}
            onZmena={(h) => { nastav(h); setChybaObnovy(false); }} />
          {chybaObnovy ? (
            <Text style={{ fontSize: ROZMERY.textVedlejsi * props.tokeny.meritkoTextu, color: props.tokeny.textZtlumeny }}>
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
        <Text style={{ fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu, color: props.tokeny.text }}>{t(jazyk, 'zadejPin')}</Text>
        <PinKlavesnice jazyk={jazyk} tokeny={props.tokeny} hodnota={pin} onZmena={(h) => { setPin(h); setChyba(false); }} />
        {zbyva > 0 ? (
          <Text style={{ fontSize: ROZMERY.textVedlejsi * props.tokeny.meritkoTextu, color: props.tokeny.textZtlumeny }}>
            {tSParametry(jazyk, 'pinZamceny', { sekund: zbyva })}
          </Text>
        ) : chyba ? (
          <Text style={{ fontSize: ROZMERY.textVedlejsi * props.tokeny.meritkoTextu, color: props.tokeny.textZtlumeny }}>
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
            <Text style={{ fontSize: ROZMERY.textVedlejsi * props.tokeny.meritkoTextu, color: props.tokeny.textZtlumeny, textAlign: 'center' }}>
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
              <Text style={{ fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu, fontWeight: '700', color: props.tokeny.text }}>
                {t(jazyk, 'drzProObnovu')}
              </Text>
            </Pressable>
          </>
        )}
      </View>
    );
  }

  const profilId = props.stav.aktivniProfilId ?? '';
  const zaznamy = props.stav.dovednosti[profilId] ?? {};
  const profil = props.stav.profily.find((x) => x.id === profilId);
  const skupiny = prehledDovednosti(zaznamy, profil?.rocnik ?? 5);
  const souhrn = souhrnStavu(skupiny);
  const meritko = props.tokeny.meritkoTextu;
  const svetRocniku = profil?.rocnik === 1 ? 'samuv-les'
    : profil?.rocnik === 2 ? 'mestecko-obchod'
    : profil?.rocnik === 3 ? 'samova-dilna' : null;
  const miseListu = svetRocniku ? (doporucenaMise(svetRocniku, zaznamy) ?? null) : null;
  return (
    <View style={{ flex: 1 }}>
      <Hlavicka tokeny={props.tokeny} nadpis={t(jazyk, 'rodice')} />
      <ScrollView contentContainerStyle={{ padding: ROZMERY.mezeraVelka, gap: ROZMERY.mezera, flexDirection: 'row', flexWrap: 'wrap' }}>
        <View style={{ width: '100%' }}>
        <Karta tokeny={props.tokeny}>
          <Text accessibilityRole="header" style={{ fontSize: ROZMERY.textDite * meritko, fontWeight: '700', color: props.tokeny.text }}>
            {t(jazyk, 'prehledDovednosti')}
          </Text>
          <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny }}>
            {t(jazyk, 'prehledUvod')}
          </Text>
          <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, fontWeight: '700', color: props.tokeny.text }}>
            {(['jista', 'zvlada', 'uci-se', 'nova'] as const)
              .map((stav) => `${t(jazyk, KLIC_STAVU[stav])}: ${souhrn[stav]}`)
              .join(' · ')}
          </Text>
          {skupiny.map((skupina) => (
            <View key={skupina.svetId} style={{ gap: 4 }}>
              <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, fontWeight: '700', color: props.tokeny.text }}>
                {t(jazyk, skupina.svetNazevKlic)}
              </Text>
              {skupina.radky.map((radek) => (
                <Text key={radek.nazevKlic} style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.text }}>
                  {t(jazyk, radek.nazevKlic)} — {t(jazyk, radek.stavKlic)}. {t(jazyk, radek.vysvetleniKlic)}
                </Text>
              ))}
            </View>
          ))}
        </Karta>
        </View>
        <View style={{ width: sirkaPolozky(sirkaOkna) }}>
        <Karta tokeny={props.tokeny}>
          <Text style={{ fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu, fontWeight: '700', color: props.tokeny.text }}>
            {t(jazyk, 'profily')}
          </Text>
          {props.stav.profily.map((p) => (
            <Text key={p.id} style={{ fontSize: ROZMERY.textVedlejsi * props.tokeny.meritkoTextu, color: props.tokeny.text }}>
              {p.jmeno} · {p.rocnik}. {t(jazyk, 'trida')}
            </Text>
          ))}
        </Karta>
        </View>
        <View style={{ width: sirkaPolozky(sirkaOkna) }}>
        <Karta tokeny={props.tokeny}>
          <Text style={{ fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu, fontWeight: '700', color: props.tokeny.text }}>
            {t(jazyk, 'licence')}
          </Text>
          <Text style={{ fontSize: ROZMERY.textVedlejsi * props.tokeny.meritkoTextu, color: props.tokeny.textZtlumeny }}>
            {t(jazyk, {
              aktivni: 'licenceAktivni',
              'offline-grace': 'licenceOffline',
              expirovana: 'licenceExpirovana',
              neaktivni: 'licenceNeaktivni',
            }[vyhodnotLicenci(props.licence)] as KlicTextu)}
          </Text>
        </Karta>
        </View>
        <View style={{ width: sirkaPolozky(sirkaOkna) }}>
        <Karta tokeny={props.tokeny}>
          <Text style={{ fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu, fontWeight: '700', color: props.tokeny.text }}>
            {t(jazyk, 'propojeniNadpis')}
          </Text>
          <Text style={{ fontSize: ROZMERY.textVedlejsi * props.tokeny.meritkoTextu, color: props.tokeny.textZtlumeny }}>
            {t(jazyk, 'propojeniText')}
          </Text>
          <Text style={{ fontSize: ROZMERY.textVedlejsi * props.tokeny.meritkoTextu, fontWeight: '700', color: props.tokeny.text }}>
            {t(jazyk, props.stav.propojeniMiniher ? 'propojeniZapnuto' : 'propojeniVypnuto')}
          </Text>
          <Tlacitko tokeny={props.tokeny} druh="vedlejsi"
            popisek={t(jazyk, props.stav.propojeniMiniher ? 'propojeniVypnout' : 'propojeniZapnout')}
            onPress={() => props.onZmenaStavu(nastavPropojeni(props.stav, !props.stav.propojeniMiniher, miseProSvet))} />
        </Karta>
        </View>
        <View style={{ width: sirkaPolozky(sirkaOkna) }}>
          <RodiceNapoveda tokeny={props.tokeny} jazyk={jazyk} />
        </View>
        <View style={{ width: sirkaPolozky(sirkaOkna) }}>
          <RodiceList tokeny={props.tokeny} jazyk={jazyk} mise={miseListu} />
        </View>
        <View style={{ width: sirkaPolozky(sirkaOkna) }}>
          <RodiceData tokeny={props.tokeny} jazyk={jazyk} />
        </View>
        <View style={{ width: '100%' }}>
          <Karta tokeny={props.tokeny}>
            <Text accessibilityRole="header" style={{ fontSize: ROZMERY.textDite * meritko, fontWeight: '700', color: props.tokeny.text }}>
              {t(jazyk, 'zaloha')}
            </Text>
            <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny }}>
              {t(jazyk, 'zalohaPopis')}
            </Text>
            <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'exportZalohy')}
              onPress={() => setZalohaText(exportujZalohu(props.stav))} />
            {zalohaText ? (
              <Text selectable style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny }}>{zalohaText}</Text>
            ) : null}
            <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny }}>
              {t(jazyk, 'obnovaZalohyPopis')}
            </Text>
            <TextInput
              value={obnovaText}
              onChangeText={(h) => { setObnovaText(h); setObnovaStav(null); }}
              accessibilityLabel={t(jazyk, 'vlozZalohu')}
              placeholder={t(jazyk, 'vlozZalohu')}
              placeholderTextColor={props.tokeny.textZtlumeny}
              multiline
              style={{
                minHeight: ROZMERY.dotykMin, borderWidth: 1, borderColor: props.tokeny.okraj,
                borderRadius: ROZMERY.radiusKarty, padding: ROZMERY.mezera,
                fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.text,
                backgroundColor: props.tokeny.povrch,
              }} />
            <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'importZalohy')}
              zakazano={obnovaText.trim().length === 0}
              onPress={() => {
                try {
                  props.onZmenaStavu(obnovZeZalohy(obnovaText, props.stav));
                  setObnovaText('');
                  setObnovaStav('ok');
                } catch {
                  setObnovaStav('chyba');
                }
              }} />
            {obnovaStav ? (
              <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.text }}>
                {t(jazyk, obnovaStav === 'ok' ? 'zalohaObnovena' : 'zalohaChyba')}
              </Text>
            ) : null}
          </Karta>
        </View>
        <View style={{ width: '100%', gap: ROZMERY.mezera }}>
          <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'nastaveni')} onPress={props.onNastaveni} />
          <Tlacitko tokeny={props.tokeny} popisek={t(jazyk, 'zamknout')} onPress={props.onZamknuti} />
        </View>
      </ScrollView>
    </View>
  );
}
