import React, { useEffect, useRef, useState } from 'react';
import { Linking, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';
import { jePlatnyFormatPinu, overPin, vytvorPinZaznam } from '../jadro/pin.ts';
import { vytvorNahodnouSul } from '../jadro/nahoda.ts';
import {
  VYCHOZI_OCHRANA_PINU, jePinZamceny, zaznamenejNeuspesnyPin, zbyvaZamceniSekund,
} from '../jadro/pinOchrana.ts';
import type { Rocnik, StavAplikace } from '../jadro/typy.ts';
import { exportujZalohu, obnovZeZalohy } from '../jadro/zaloha.ts';
import { odeberProfil, pridejProfil, vytvorProfil } from '../jadro/profily.ts';
import { vychoziStav } from '../jadro/vychoziStav.ts';
import { vyhodnotLicenci } from '../licence/stav.ts';
import type { StavLicence } from '../licence/typy.ts';
import { t, tSParametry, type KlicTextu } from '../lokalizace/index.ts';
import { doporucenaMise } from '../mise/index.ts';
import { KLIC_STAVU, prehledDovednosti, souhrnStavu } from '../rodice/prehled.ts';
import { Hlavicka } from '../komponenty/Hlavicka.tsx';
import { Karta } from '../komponenty/Karta.tsx';
import { PinKlavesnice } from '../komponenty/PinKlavesnice.tsx';
import { Tlacitko } from '../komponenty/Tlacitko.tsx';
import { RodiceData } from './RodiceData.tsx';
import { RodiceUcet } from './RodiceUcet.tsx';
import { RodiceAktualizace } from './RodiceAktualizace.tsx';
import { RodiceList } from './RodiceList.tsx';
import { RodiceNapoveda } from './RodiceNapoveda.tsx';
import { Nastaveni } from './Nastaveni.tsx';
import { nastavPropojeni } from '../propojeni/odemceni.ts';
import { miseProSvet } from '../mise/index.ts';
import { SVETY } from '../svety/svety.ts';
import { AKTUALNI_VERZE } from '../aktualizace/metadata.ts';
import { platformniSession } from '../synthesis-id/sessionAdapter.ts';
import { KlientSynthesisId } from '../synthesis-id/klient.ts';
import { overCerstveHesloProObnovuPinu } from '../jadro/obnovaPinu.ts';

// Jednotna rodicovska sekce podle navrhu 17. 12. 2026 (pet kategorii,
// rozcestnik s vyhledavanim, jedno tema na stranku, zpet na rozcestnik).
// Za PINem jen chranene veci (Jiri 17. 12. 2026): profily deti, souhlasy
// a synchronizace uctu, klic pracovniho listu, zaloha/obnova, zmena
// PINu a mazani dat. Instalace aktualizace je bez PINu (Jiri 18. 12.
// 2026 06:18); stazeny soubor se pred instalaci overi SHA-256 a
// instalaci potvrzuje system.
const KONTAKT_EMAIL = 'sam@tatovacesta.cz';
const CERVENA = '#B3261E';

type Kategorie = 'dite' | 'nastaveni' | 'ucet' | 'zabezpeceni' | 'aplikace';

interface Polozka { nazevKlic: KlicTextu; popisKlic: KlicTextu; pin: boolean }
interface KategorieDef {
  id: Kategorie; nazevKlic: KlicTextu; popisKlic: KlicTextu; polozky: Polozka[];
}

const KATEGORIE: KategorieDef[] = [
  {
    id: 'dite', nazevKlic: 'kategorieDite', popisKlic: 'kategorieDitePopis',
    polozky: [
      { nazevKlic: 'profily', popisKlic: 'polozkaProfilyPopis', pin: true },
      { nazevKlic: 'prehledDovednosti', popisKlic: 'polozkaPrehledPopis', pin: false },
      { nazevKlic: 'pracovniList', popisKlic: 'polozkaListPopis', pin: false },
      { nazevKlic: 'verejnaData', popisKlic: 'polozkaDataPopis', pin: false },
    ],
  },
  {
    id: 'nastaveni', nazevKlic: 'nastaveni', popisKlic: 'kategorieNastaveniPopis',
    polozky: [
      { nazevKlic: 'nastaveni', popisKlic: 'polozkaNastaveniPopis', pin: false },
    ],
  },
  {
    id: 'ucet', nazevKlic: 'kategorieUcet', popisKlic: 'kategorieUcetPopis',
    polozky: [
      { nazevKlic: 'ucetNadpis', popisKlic: 'polozkaUcetPopis', pin: false },
      { nazevKlic: 'propojeniNadpis', popisKlic: 'polozkaPropojeniPopis', pin: true },
      { nazevKlic: 'licence', popisKlic: 'polozkaLicencePopis', pin: false },
    ],
  },
  {
    id: 'zabezpeceni', nazevKlic: 'kategorieZabezpeceni', popisKlic: 'kategorieZabezpeceniPopis',
    polozky: [
      { nazevKlic: 'zmenitPin', popisKlic: 'polozkaPinPopis', pin: true },
      { nazevKlic: 'zaloha', popisKlic: 'polozkaZalohaPopis', pin: true },
      { nazevKlic: 'soukromiData', popisKlic: 'polozkaSoukromiPopis', pin: false },
      { nazevKlic: 'opravneniZarizeni', popisKlic: 'polozkaOpravneniPopis', pin: false },
      { nazevKlic: 'smazatData', popisKlic: 'smazatDataPopis', pin: true },
    ],
  },
  {
    id: 'aplikace', nazevKlic: 'kategorieAplikace', popisKlic: 'kategorieAplikacePopis',
    polozky: [
      { nazevKlic: 'aktualizaceNadpis', popisKlic: 'polozkaAktualizacePopis', pin: false },
      { nazevKlic: 'napovedaRodice', popisKlic: 'polozkaNapovedaPopis', pin: false },
      { nazevKlic: 'oAplikaci', popisKlic: 'polozkaOAplikaciPopis', pin: false },
      { nazevKlic: 'kontakt', popisKlic: 'kontaktText', pin: false },
    ],
  },
];

export function Rodice(props: {
  tokeny: Tokeny; stav: StavAplikace; licence: StavLicence;
  odemceno: boolean; onOdemceni: () => void; onZamknuti: () => void;
  onZmenaStavu: (stav: StavAplikace) => void;
}) {
  const jazyk = props.stav.nastaveni.jazyk;
  const meritko = props.tokeny.meritkoTextu;
  const [kategorie, setKategorie] = useState<Kategorie | null>(null);
  const [hledani, setHledani] = useState('');
  const [pinOtevren, setPinOtevren] = useState(false);
  const [poOdemceni, setPoOdemceni] = useState<Kategorie | null>(null);
  const [pin, setPin] = useState('');
  const [chyba, setChyba] = useState(false);
  const [zalohaText, setZalohaText] = useState<string | null>(null);
  const [obnovaText, setObnovaText] = useState('');
  const [obnovaStav, setObnovaStav] = useState<'ok' | 'chyba' | null>(null);
  const [ted, setTed] = useState(() => Date.now());
  const [obnova, setObnova] = useState<'skryta' | 'formular' | 'overuju' | 'novy' | 'opakovani'>('skryta');
  const [obnovaEmail, setObnovaEmail] = useState('');
  const [obnovaHeslo, setObnovaHeslo] = useState('');
  const [obnovaChyba, setObnovaChyba] = useState<string | null>(null);
  const [novyPin, setNovyPin] = useState('');
  const [opakovani, setOpakovani] = useState('');
  const [chybaObnovy, setChybaObnovy] = useState(false);
  const obnovaPokus = useRef(0);
  const [zmenaPinu, setZmenaPinu] = useState<'skryta' | 'novy' | 'opakovani'>('skryta');
  const [pinZmenen, setPinZmenen] = useState(false);
  const [noveJmeno, setNoveJmeno] = useState('');
  const [novyRocnik, setNovyRocnik] = useState<Rocnik>(1);
  const [smazatProfilId, setSmazatProfilId] = useState<string | null>(null);
  const [smazatDataPotvrzeno, setSmazatDataPotvrzeno] = useState(false);

  const ochrana = props.stav.pinOchrana ?? VYCHOZI_OCHRANA_PINU;
  const zbyva = zbyvaZamceniSekund(ochrana, ted);
  useEffect(() => {
    if (zbyva <= 0) return undefined;
    const id = setInterval(() => setTed(Date.now()), 1000);
    return () => clearInterval(id);
  }, [zbyva > 0]);

  const otevriPin = (cil: Kategorie | null) => {
    setPoOdemceni(cil);
    setPinOtevren(true);
  };
  const poUspesnemOdemceni = () => {
    props.onOdemceni();
    setPinOtevren(false);
    if (poOdemceni) setKategorie(poOdemceni);
    setPoOdemceni(null);
  };

  // Obnova zapomenuteho PINu jen cerstvym prihlasenim pres Ucet
  // rodice (Jiri 18. 12. 2026 07:12, kontrakt Uctu rodice):
  // e-mail + heslo se overi na serveru, ulozena session nestaci,
  // teprve pak formular noveho PINu. Bez uctu zadne obejiti neni,
  // jen pravdive vysvetleni.
  const zahajObnovuPinu = (cil: Kategorie | null) => {
    obnovaPokus.current += 1;
    setPoOdemceni(cil);
    setPinOtevren(true);
    setNovyPin(''); setOpakovani(''); setChybaObnovy(false);
    setObnovaEmail(''); setObnovaHeslo(''); setObnovaChyba(null);
    setObnova('formular');
  };
  const zrusObnovuPinu = () => {
    obnovaPokus.current += 1;
    setObnova('skryta'); setNovyPin(''); setOpakovani('');
    setObnovaEmail(''); setObnovaHeslo(''); setObnovaChyba(null);
  };
  const overObnovuPinu = () => {
    const pokus = ++obnovaPokus.current;
    setObnova('overuju');
    setObnovaChyba(null);
    void overCerstveHesloProObnovuPinu(
      new KlientSynthesisId(platformniSession),
      obnovaEmail, obnovaHeslo, props.stav.synthesisZarizeniId ?? undefined,
    ).then((vysledek) => {
      if (obnovaPokus.current !== pokus) return;
      setObnovaHeslo('');
      if (vysledek.ok) {
        setObnova('novy');
        return;
      }
      setObnova('formular');
      setObnovaChyba(vysledek.duvod === 'zamceno'
        ? tSParametry(jazyk, 'ucetZamceno', { sekund: vysledek.retryAfterSeconds ?? 60 })
        : t(jazyk, vysledek.duvod === 'offline'
          ? 'obnovaPinuOffline'
          : vysledek.duvod === 'spatne' ? 'obnovaPinuSpatne'
            : vysledek.duvod === 'vypnuto' ? 'ucetVypnutoServer' : 'ucetAkceChyba'));
    });
  };

  const text = { fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny } as const;
  const nadpisKarty = {
    fontSize: ROZMERY.textDite * meritko, fontWeight: '700' as const, color: props.tokeny.text,
  };
  const vstup = {
    minHeight: ROZMERY.dotykMin, borderWidth: 1, borderColor: props.tokeny.okraj,
    borderRadius: ROZMERY.radiusKarty, padding: ROZMERY.mezera,
    fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.text,
    backgroundColor: props.tokeny.povrch,
  } as const;

  const zamcenaKarta = (nadpisKlic: KlicTextu, cil: Kategorie) => (
    <Karta tokeny={props.tokeny}>
      <Text accessibilityRole="header" style={nadpisKarty}>🔒 {t(jazyk, nadpisKlic)}</Text>
      <Text style={text}>{t(jazyk, 'zamknutoPin')}</Text>
      <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'odemknoutPin')}
        onPress={() => otevriPin(cil)} />
    </Karta>
  );

  const destruktivniTlacitko = (popisek: string, onPress: () => void) => (
    <Pressable accessibilityRole="button" accessibilityLabel={popisek} onPress={onPress}
      style={{
        minHeight: ROZMERY.dotykMin, borderRadius: ROZMERY.radiusTlacitka,
        paddingHorizontal: ROZMERY.mezeraVelka, justifyContent: 'center', alignItems: 'center',
        borderWidth: 2, borderColor: CERVENA, backgroundColor: props.tokeny.povrch,
      }}>
      <Text style={{
        fontSize: ROZMERY.textDite * meritko, fontWeight: '700', color: CERVENA,
        textAlign: 'center',
      }}>{popisek}</Text>
    </Pressable>
  );

  const rocnikVolba = (hodnota: Rocnik, onZmena: (r: Rocnik) => void) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {([1, 2, 3, 4, 5] as const).map((r) => (
        <Pressable key={r} accessibilityRole="button"
          accessibilityLabel={`${r}. ${t(jazyk, 'trida')}`}
          accessibilityState={{ selected: hodnota === r }}
          onPress={() => onZmena(r)}
          style={{
            minWidth: ROZMERY.dotykMin, minHeight: ROZMERY.dotykMin,
            borderRadius: ROZMERY.radiusTlacitka, alignItems: 'center', justifyContent: 'center',
            borderWidth: 2,
            borderColor: hodnota === r ? props.tokeny.akcent : props.tokeny.okraj,
            backgroundColor: hodnota === r ? props.tokeny.povrchZtlumeny : props.tokeny.povrch,
          }}>
          <Text style={{ fontSize: ROZMERY.textDite * meritko, fontWeight: '700', color: props.tokeny.text }}>{r}.</Text>
        </Pressable>
      ))}
    </View>
  );

  // Formular noveho PINu: sdili obnova zapomenuteho PINu po overeni
  // Uctu rodice a zmena PINu za odemcenou relaci.
  const formularNovehoPinu = (
    faze: 'novy' | 'opakovani',
    onHotovo: (pinHodnota: string) => void,
    onZrusit: () => void,
  ) => {
    const hodnota = faze === 'novy' ? novyPin : opakovani;
    const nastav = faze === 'novy' ? setNovyPin : setOpakovani;
    return (
      <View style={{ gap: ROZMERY.mezera, alignItems: 'center' }}>
        <Text style={{ fontSize: ROZMERY.textDite * meritko, color: props.tokeny.text }}>
          {t(jazyk, faze === 'novy' ? 'novyPin' : 'zopakujPin')}
        </Text>
        <PinKlavesnice jazyk={jazyk} tokeny={props.tokeny} hodnota={hodnota}
          onZmena={(h) => { nastav(h); setChybaObnovy(false); }} />
        {chybaObnovy ? <Text style={text}>{t(jazyk, 'pinNesouhlasiOpakovani')}</Text> : null}
        <Tlacitko tokeny={props.tokeny} popisek={t(jazyk, 'pokracovat')}
          zakazano={!jePlatnyFormatPinu(hodnota)}
          onPress={() => {
            if (faze === 'novy') {
              if (zmenaPinu !== 'skryta') setZmenaPinu('opakovani');
              else setObnova('opakovani');
              return;
            }
            if (opakovani !== novyPin) {
              setChybaObnovy(true); setOpakovani(''); setNovyPin('');
              if (zmenaPinu !== 'skryta') setZmenaPinu('novy');
              else setObnova('novy');
              return;
            }
            onHotovo(novyPin);
          }} />
        <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'zrusit')}
          onPress={onZrusit} />
      </View>
    );
  };

  const pinBrana = (() => {
    if (obnova === 'novy' || obnova === 'opakovani') {
      return formularNovehoPinu(obnova, (pinHodnota) => {
        props.onZmenaStavu({
          ...props.stav,
          pin: vytvorPinZaznam(pinHodnota, vytvorNahodnouSul()),
          pinOchrana: { ...VYCHOZI_OCHRANA_PINU },
        });
        setObnova('skryta'); setNovyPin(''); setOpakovani(''); setPin('');
        poUspesnemOdemceni();
      }, zrusObnovuPinu);
    }
    if (obnova === 'formular' || obnova === 'overuju') {
      return (
        <View style={{ gap: ROZMERY.mezera }}>
          <Text style={{ ...text, textAlign: 'center' }}>{t(jazyk, 'obnovaPinuPopis')}</Text>
          <TextInput value={obnovaEmail} onChangeText={setObnovaEmail} autoCapitalize="none"
            keyboardType="email-address" accessibilityLabel={t(jazyk, 'ucetEmail')}
            placeholder={t(jazyk, 'ucetEmail')} placeholderTextColor={props.tokeny.textZtlumeny}
            style={vstup} />
          <TextInput value={obnovaHeslo} onChangeText={setObnovaHeslo} secureTextEntry
            accessibilityLabel={t(jazyk, 'ucetHeslo')}
            placeholder={t(jazyk, 'ucetHeslo')} placeholderTextColor={props.tokeny.textZtlumeny}
            style={vstup} />
          {obnova === 'overuju' ? (
            <Text style={{ ...text, textAlign: 'center' }}>{t(jazyk, 'obnovaPinuOveruju')}</Text>
          ) : null}
          {obnovaChyba ? (
            <Text style={{ ...text, textAlign: 'center' }}>{obnovaChyba}</Text>
          ) : null}
          <Tlacitko tokeny={props.tokeny} popisek={t(jazyk, 'obnovaPinuOverit')}
            zakazano={obnova === 'overuju' || !obnovaEmail.trim() || !obnovaHeslo}
            onPress={overObnovuPinu} />
          <Text style={{ ...text, textAlign: 'center' }}>{t(jazyk, 'obnovaPinuBezUctu')}</Text>
          <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'obnovaPinuPrejitNaUcet')}
            onPress={() => {
              zrusObnovuPinu();
              setPinOtevren(false); setPoOdemceni(null);
              setKategorie('ucet');
            }} />
          <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'zrusit')}
            onPress={zrusObnovuPinu} />
        </View>
      );
    }
    return (
      <View style={{ gap: ROZMERY.mezera, alignItems: 'center' }}>
        <Text style={{ fontSize: ROZMERY.textDite * meritko, color: props.tokeny.text }}>{t(jazyk, 'zadejPin')}</Text>
        <PinKlavesnice jazyk={jazyk} tokeny={props.tokeny} hodnota={pin} onZmena={(h) => { setPin(h); setChyba(false); }} />
        {zbyva > 0 ? (
          <Text style={text}>{tSParametry(jazyk, 'pinZamceny', { sekund: zbyva })}</Text>
        ) : chyba ? (
          <Text style={text}>{t(jazyk, 'spatnyPin')}</Text>
        ) : null}
        <Tlacitko tokeny={props.tokeny} popisek={t(jazyk, 'pokracovat')}
          zakazano={zbyva > 0 || !jePlatnyFormatPinu(pin)}
          onPress={() => {
            if (jePinZamceny(ochrana)) { setTed(Date.now()); return; }
            if (overPin(pin, props.stav.pin)) {
              props.onZmenaStavu({ ...props.stav, pinOchrana: { ...VYCHOZI_OCHRANA_PINU } });
              setPin(''); setChyba(false);
              poUspesnemOdemceni();
            } else {
              props.onZmenaStavu({
                ...props.stav,
                pinOchrana: zaznamenejNeuspesnyPin(ochrana),
              });
              setChyba(true); setPin(''); setTed(Date.now());
            }
          }} />
        <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'zapomenutyPin')}
          onPress={() => zahajObnovuPinu(poOdemceni)} />
      </View>
    );
  })();

  const profilId = props.stav.aktivniProfilId ?? '';
  const zaznamy = props.stav.dovednosti[profilId] ?? {};
  const profil = props.stav.profily.find((x) => x.id === profilId);
  const skupiny = prehledDovednosti(zaznamy, profil?.rocnik ?? 5);
  const souhrn = souhrnStavu(skupiny);
  const svetRocniku = profil ? (SVETY.find((s) => s.rocnik === profil.rocnik)?.id ?? null) : null;
  const miseListu = svetRocniku ? (doporucenaMise(svetRocniku, zaznamy) ?? null) : null;

  const profilyKarta = (
    <Karta tokeny={props.tokeny}>
      <Text accessibilityRole="header" style={nadpisKarty}>{t(jazyk, 'profily')}</Text>
      <Text style={text}>{t(jazyk, 'rocnikText')}</Text>
      {props.stav.profily.map((p) => (
        <View key={p.id} style={{ gap: 6 }}>
          <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, fontWeight: '700', color: props.tokeny.text }}>
            {p.jmeno} · {p.rocnik}. {t(jazyk, 'trida')}
            {p.id === props.stav.aktivniProfilId ? ` · ${t(jazyk, 'profilAktivni')}` : ''}
          </Text>
          {rocnikVolba(p.rocnik, (r) => props.onZmenaStavu({
            ...props.stav,
            profily: props.stav.profily.map((x) => x.id === p.id ? { ...x, rocnik: r } : x),
          }))}
          <Tlacitko tokeny={props.tokeny} druh="vedlejsi"
            popisek={t(jazyk, p.jenVlastniRocnik ? 'omezeniSvetyVypnout' : 'omezeniSvetyZapnout')}
            onPress={() => props.onZmenaStavu({
              ...props.stav,
              profily: props.stav.profily.map((x) => x.id === p.id ? { ...x, jenVlastniRocnik: !x.jenVlastniRocnik } : x),
            })} />
          {p.id !== props.stav.aktivniProfilId ? (
            <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'prepnoutProfil')}
              onPress={() => props.onZmenaStavu({ ...props.stav, aktivniProfilId: p.id })} />
          ) : null}
          {props.stav.profily.length > 1 ? (
            smazatProfilId === p.id ? (
              <>
                <Text style={{ ...text, color: CERVENA }}>
                  {tSParametry(jazyk, 'smazatProfilPotvrzeni', { jmeno: p.jmeno })}
                </Text>
                {destruktivniTlacitko(t(jazyk, 'smazatProfilAno'), () => {
                  props.onZmenaStavu(odeberProfil(props.stav, p.id));
                  setSmazatProfilId(null);
                })}
                <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'zrusit')}
                  onPress={() => setSmazatProfilId(null)} />
              </>
            ) : destruktivniTlacitko(t(jazyk, 'smazatProfil'), () => setSmazatProfilId(p.id))
          ) : null}
        </View>
      ))}
      {props.stav.profily.length <= 1 ? <Text style={text}>{t(jazyk, 'posledniProfil')}</Text> : null}
      <Text style={nadpisKarty}>{t(jazyk, 'pridatProfil')}</Text>
      <TextInput value={noveJmeno} onChangeText={setNoveJmeno}
        accessibilityLabel={t(jazyk, 'jmenoDitete')}
        placeholder={t(jazyk, 'jmenoDitete')} placeholderTextColor={props.tokeny.textZtlumeny}
        style={vstup} />
      {rocnikVolba(novyRocnik, setNovyRocnik)}
      <Tlacitko tokeny={props.tokeny} popisek={t(jazyk, 'pridatProfil')}
        zakazano={noveJmeno.trim().length === 0}
        onPress={() => {
          props.onZmenaStavu(pridejProfil(props.stav, vytvorProfil(noveJmeno, novyRocnik)));
          setNoveJmeno('');
        }} />
    </Karta>
  );

  const obsahKategorie = (id: Kategorie) => {
    if (id === 'dite') {
      return (
        <>
          {props.odemceno ? profilyKarta : zamcenaKarta('profily', 'dite')}
          <Karta tokeny={props.tokeny}>
            <Text accessibilityRole="header" style={nadpisKarty}>{t(jazyk, 'prehledDovednosti')}</Text>
            <Text style={text}>{t(jazyk, 'prehledUvod')}</Text>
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
          <RodiceList tokeny={props.tokeny} jazyk={jazyk} mise={miseListu}
            odemceno={props.odemceno} onOdemknout={() => otevriPin('dite')} />
          <RodiceData tokeny={props.tokeny} jazyk={jazyk} />
        </>
      );
    }
    if (id === 'ucet') {
      return (
        <>
          <RodiceUcet tokeny={props.tokeny} stav={props.stav} odemceno={props.odemceno}
            onZmenaStavu={props.onZmenaStavu} onOdemknout={() => otevriPin('ucet')}
            onObnovaPinu={() => zahajObnovuPinu('ucet')} />
          {props.odemceno ? (
            <Karta tokeny={props.tokeny}>
              <Text accessibilityRole="header" style={nadpisKarty}>{t(jazyk, 'propojeniNadpis')}</Text>
              <Text style={text}>{t(jazyk, 'propojeniText')}</Text>
              <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, fontWeight: '700', color: props.tokeny.text }}>
                {t(jazyk, props.stav.propojeniMiniher ? 'propojeniZapnuto' : 'propojeniVypnuto')}
              </Text>
              <Tlacitko tokeny={props.tokeny} druh="vedlejsi"
                popisek={t(jazyk, props.stav.propojeniMiniher ? 'propojeniVypnout' : 'propojeniZapnout')}
                onPress={() => props.onZmenaStavu(nastavPropojeni(props.stav, !props.stav.propojeniMiniher, miseProSvet))} />
            </Karta>
          ) : zamcenaKarta('propojeniNadpis', 'ucet')}
          <Karta tokeny={props.tokeny}>
            <Text accessibilityRole="header" style={nadpisKarty}>{t(jazyk, 'licence')}</Text>
            <Text style={text}>
              {t(jazyk, {
                aktivni: 'licenceAktivni',
                'offline-grace': 'licenceOffline',
                expirovana: 'licenceExpirovana',
                neaktivni: 'licenceNeaktivni',
              }[vyhodnotLicenci(props.licence)] as KlicTextu)}
            </Text>
          </Karta>
        </>
      );
    }
    if (id === 'zabezpeceni') {
      return (
        <>
          {props.odemceno ? (
            <Karta tokeny={props.tokeny}>
              <Text accessibilityRole="header" style={nadpisKarty}>{t(jazyk, 'zmenitPin')}</Text>
              {pinZmenen ? <Text style={text}>{t(jazyk, 'pinZmenen')}</Text> : null}
              {zmenaPinu === 'skryta' ? (
                <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'zmenitPin')}
                  onPress={() => { setPinZmenen(false); setNovyPin(''); setOpakovani(''); setZmenaPinu('novy'); }} />
              ) : formularNovehoPinu(zmenaPinu, (pinHodnota) => {
                props.onZmenaStavu({
                  ...props.stav,
                  pin: vytvorPinZaznam(pinHodnota, vytvorNahodnouSul()),
                  pinOchrana: { ...VYCHOZI_OCHRANA_PINU },
                });
                setZmenaPinu('skryta'); setNovyPin(''); setOpakovani(''); setPinZmenen(true);
              }, () => { setZmenaPinu('skryta'); setNovyPin(''); setOpakovani(''); })}
            </Karta>
          ) : zamcenaKarta('zmenitPin', 'zabezpeceni')}
          {props.odemceno ? (
            <Karta tokeny={props.tokeny}>
              <Text accessibilityRole="header" style={nadpisKarty}>{t(jazyk, 'zaloha')}</Text>
              <Text style={text}>{t(jazyk, 'zalohaPopis')}</Text>
              <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'exportZalohy')}
                onPress={() => setZalohaText(exportujZalohu(props.stav))} />
              {zalohaText ? (
                <Text selectable style={text}>{zalohaText}</Text>
              ) : null}
              <Text style={text}>{t(jazyk, 'obnovaZalohyPopis')}</Text>
              <TextInput
                value={obnovaText}
                onChangeText={(h) => { setObnovaText(h); setObnovaStav(null); }}
                accessibilityLabel={t(jazyk, 'vlozZalohu')}
                placeholder={t(jazyk, 'vlozZalohu')}
                placeholderTextColor={props.tokeny.textZtlumeny}
                multiline
                style={{ ...vstup, minHeight: ROZMERY.dotykMin }} />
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
          ) : zamcenaKarta('zaloha', 'zabezpeceni')}
          <Karta tokeny={props.tokeny}>
            <Text accessibilityRole="header" style={nadpisKarty}>{t(jazyk, 'soukromiData')}</Text>
            <Text style={text}>{t(jazyk, 'soukromiDataText')}</Text>
            <Text style={{ ...nadpisKarty, fontSize: ROZMERY.textVedlejsi * meritko }}>
              {t(jazyk, 'opravneniZarizeni')}
            </Text>
            <Text style={text}>{t(jazyk, 'opravneniText')}</Text>
          </Karta>
          {props.odemceno ? (
            <Karta tokeny={props.tokeny}>
              <Text accessibilityRole="header" style={{ ...nadpisKarty, color: CERVENA }}>
                {t(jazyk, 'smazatData')}
              </Text>
              <Text style={text}>{t(jazyk, 'smazatDataPopis')}</Text>
              {smazatDataPotvrzeno ? (
                <>
                  <Text style={{ ...text, color: CERVENA }}>{t(jazyk, 'smazatDataPotvrzeni')}</Text>
                  {destruktivniTlacitko(t(jazyk, 'smazatVsechnaData'), () => {
                    void platformniSession.smazToken();
                    props.onZamknuti();
                    props.onZmenaStavu(vychoziStav());
                  })}
                  <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'zrusit')}
                    onPress={() => setSmazatDataPotvrzeno(false)} />
                </>
              ) : destruktivniTlacitko(t(jazyk, 'smazatData'), () => setSmazatDataPotvrzeno(true))}
            </Karta>
          ) : zamcenaKarta('smazatData', 'zabezpeceni')}
        </>
      );
    }
    // aplikace
    return (
      <>
        <RodiceAktualizace tokeny={props.tokeny} jazyk={jazyk}
          automaticke={props.stav.nastaveni.automatickeAktualizace}
          onZmenaAutomaticke={(zapnuto) => props.onZmenaStavu({
            ...props.stav,
            nastaveni: { ...props.stav.nastaveni, automatickeAktualizace: zapnuto },
          })} />
        <RodiceNapoveda tokeny={props.tokeny} jazyk={jazyk} />
        <Karta tokeny={props.tokeny}>
          <Text accessibilityRole="header" style={nadpisKarty}>{t(jazyk, 'oAplikaci')}</Text>
          <Text style={text}>{t(jazyk, 'oAplikaciText')}</Text>
          <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, fontWeight: '700', color: props.tokeny.text }}>
            {tSParametry(jazyk, 'verzeAplikace', { verze: AKTUALNI_VERZE })}
          </Text>
        </Karta>
        <Karta tokeny={props.tokeny}>
          <Text accessibilityRole="header" style={nadpisKarty}>{t(jazyk, 'kontakt')}</Text>
          <Text style={text}>{t(jazyk, 'kontaktText')}</Text>
          <Pressable accessibilityRole="link" accessibilityLabel={KONTAKT_EMAIL}
            onPress={() => { void Linking.openURL(`mailto:${KONTAKT_EMAIL}`); }}
            style={{ minHeight: ROZMERY.dotykMin, justifyContent: 'center' }}>
            <Text selectable style={{
              fontSize: ROZMERY.textDite * meritko, fontWeight: '700', color: props.tokeny.primarni,
            }}>{KONTAKT_EMAIL}</Text>
          </Pressable>
        </Karta>
      </>
    );
  };

  if (pinOtevren && !props.odemceno) {
    return (
      <View style={{ flex: 1 }}>
        <Hlavicka tokeny={props.tokeny} nadpis={t(jazyk, 'chraneneNastaveni')} />
        <ScrollView contentContainerStyle={{ padding: ROZMERY.mezeraVelka, paddingTop: 0, gap: ROZMERY.mezera }}>
          <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={`← ${t(jazyk, 'zpet')}`}
            onPress={() => { setPinOtevren(false); setPoOdemceni(null); zrusObnovuPinu(); }} />
          <Karta tokeny={props.tokeny}>
            <Text style={text}>{t(jazyk, 'chraneneNastaveniPopis')}</Text>
            {pinBrana}
          </Karta>
        </ScrollView>
      </View>
    );
  }

  if (kategorie === 'nastaveni') {
    return (
      <Nastaveni tokeny={props.tokeny} nastaveni={props.stav.nastaveni}
        onZmena={(nastaveni) => props.onZmenaStavu({ ...props.stav, nastaveni })}
        onZpet={() => setKategorie(null)} />
    );
  }

  if (kategorie) {
    const def = KATEGORIE.find((k) => k.id === kategorie);
    return (
      <View style={{ flex: 1 }}>
        <Hlavicka tokeny={props.tokeny} nadpis={def ? t(jazyk, def.nazevKlic) : t(jazyk, 'rodice')} />
        <ScrollView contentContainerStyle={{ padding: ROZMERY.mezeraVelka, paddingTop: 0, gap: ROZMERY.mezera }}>
          <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={`← ${t(jazyk, 'zpet')}`}
            onPress={() => setKategorie(null)} />
          {obsahKategorie(kategorie)}
          {props.odemceno ? (
            <Tlacitko tokeny={props.tokeny} popisek={t(jazyk, 'zamknout')}
              onPress={() => { props.onZamknuti(); setSmazatDataPotvrzeno(false); setSmazatProfilId(null); }} />
          ) : null}
        </ScrollView>
      </View>
    );
  }

  const dotaz = hledani.trim().toLowerCase();
  const viditelne = KATEGORIE.map((kat) => ({
    ...kat,
    polozky: kat.polozky.filter((p) => !dotaz
      || t(jazyk, p.nazevKlic).toLowerCase().includes(dotaz)
      || t(jazyk, p.popisKlic).toLowerCase().includes(dotaz)
      || t(jazyk, kat.nazevKlic).toLowerCase().includes(dotaz)),
  })).filter((kat) => kat.polozky.length > 0);

  return (
    <View style={{ flex: 1 }}>
      <Hlavicka tokeny={props.tokeny} nadpis={t(jazyk, 'rodice')} />
      <ScrollView contentContainerStyle={{ padding: ROZMERY.mezeraVelka, paddingTop: 0, gap: ROZMERY.mezera }}>
        <Text style={text}>{t(jazyk, 'rodiceUvod')}</Text>
        <TextInput value={hledani} onChangeText={setHledani}
          accessibilityLabel={t(jazyk, 'hledatTema')}
          placeholder={t(jazyk, 'hledatTema')} placeholderTextColor={props.tokeny.textZtlumeny}
          style={vstup} />
        {viditelne.length === 0 ? <Text style={text}>{t(jazyk, 'hledaniBezVysledku')}</Text> : null}
        {viditelne.map((kat) => (
          <View key={kat.id} style={{ gap: 6 }}>
            <Text accessibilityRole="header" style={{
              fontSize: ROZMERY.textVedlejsi * meritko, fontWeight: '800',
              color: props.tokeny.textZtlumeny, textTransform: 'uppercase',
            }}>{t(jazyk, kat.nazevKlic)}</Text>
            <Karta tokeny={props.tokeny}>
              {kat.polozky.map((polozka, i) => (
                <Pressable key={`${kat.id}-${polozka.nazevKlic}-${i}`}
                  accessibilityRole="button"
                  accessibilityLabel={`${t(jazyk, polozka.nazevKlic)}${polozka.pin ? `, ${t(jazyk, 'zamknutoPin')}` : ''}`}
                  onPress={() => {
                    if (polozka.pin && !props.odemceno) otevriPin(kat.id);
                    else setKategorie(kat.id);
                  }}
                  style={{
                    minHeight: ROZMERY.dotykMin, flexDirection: 'row', alignItems: 'center', gap: ROZMERY.mezera,
                    paddingVertical: 6,
                    borderTopWidth: i === 0 ? 0 : 1, borderTopColor: props.tokeny.okraj,
                  }}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={{ fontSize: ROZMERY.textDite * meritko, fontWeight: '700', color: props.tokeny.text }}>
                      {polozka.pin ? '🔒 ' : ''}{t(jazyk, polozka.nazevKlic)}
                    </Text>
                    <Text style={text}>{t(jazyk, polozka.popisKlic)}</Text>
                  </View>
                  <Text style={{ fontSize: ROZMERY.textDite * meritko, color: props.tokeny.textZtlumeny }}>›</Text>
                </Pressable>
              ))}
            </Karta>
          </View>
        ))}
        {props.odemceno ? (
          <Tlacitko tokeny={props.tokeny} popisek={t(jazyk, 'zamknout')} onPress={props.onZamknuti} />
        ) : null}
      </ScrollView>
    </View>
  );
}
