import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View, type ScrollViewInstance } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';
import type { UrovenPodpory } from '../jadro/adaptace.ts';
import type { Jazyk } from '../jadro/typy.ts';
import { t } from '../lokalizace/index.ts';
import type { MiseDefinice, Moznost, Uloha } from '../mise/typy.ts';
import { textMise } from '../svety/texty.ts';
import { OBRAZKY_SVETU } from '../svety/obrazky.ts';
import { PocitaciVizual, TvarObrazek } from '../komponenty/PocitaciVizual.tsx';
import { CaraObrazek, TelesoObrazek } from '../komponenty/VizualMestecka.tsx';
import { SamObrazek } from '../komponenty/SamObrazek.tsx';
import { Tlacitko } from '../komponenty/Tlacitko.tsx';
import type { Zvuk } from '../zvuk/zvuk.ts';

// Tok mise: pribeh -> Sam ukaze -> spolecne -> samostatne -> oslava.
// Jedna uloha najednou, max 4 odpovedi, zadny cas ani trest za chybu:
// po chybe povzbuzeni, napoveda ve 3 krocich a jina cesta
// (pocitani po jednom s cisly na obrazcich). Viditelne ukonceni vzdy.

function MoznostTlacitko(props: {
  tokeny: Tokeny; jazyk: Jazyk; moznost: Moznost;
  stav: 'bezna' | 'spravna' | 'vybranaSpatne';
  zakazano: boolean; onPress: () => void;
}) {
  const { moznost } = props;
  const popisek = moznost.popisek !== undefined
    ? moznost.popisek
    : moznost.hodnota !== undefined
    ? String(moznost.hodnota)
    : moznost.textKlic
      ? textMise(props.jazyk, moznost.textKlic, moznost.parametry)
      : moznost.cara
        ? textMise(props.jazyk, `cara.${moznost.cara}`)
        : moznost.teleso
          ? textMise(props.jazyk, `teleso.${moznost.teleso}`)
          : textMise(props.jazyk, `tvar.${moznost.tvar}`);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={popisek}
      disabled={props.zakazano}
      onPress={props.onPress}
      style={{
        flexGrow: 1, flexBasis: '40%', minHeight: 72,
        alignItems: 'center', justifyContent: 'center',
        borderRadius: ROZMERY.radiusKarty, borderWidth: 3,
        borderColor: props.stav === 'spravna'
          ? '#3E9B4F'
          : props.stav === 'vybranaSpatne' ? props.tokeny.akcent : props.tokeny.okraj,
        backgroundColor: props.stav === 'spravna' ? '#E4F2E6' : props.tokeny.povrch,
        padding: ROZMERY.mezera,
      }}>
      {moznost.tvar ? (
        <TvarObrazek tvar={moznost.tvar} velikost={52} />
      ) : moznost.cara ? (
        <CaraObrazek cara={moznost.cara} sirka={120} />
      ) : moznost.teleso ? (
        <TelesoObrazek teleso={moznost.teleso} velikost={64} />
      ) : (
        <Text style={{
          fontSize: (moznost.hodnota !== undefined ? 32 : ROZMERY.textDiteVelky) * props.tokeny.meritkoTextu,
          fontWeight: '800', color: props.tokeny.text,
        }}>{popisek}</Text>
      )}
    </Pressable>
  );
}

function UlohaKrok(props: {
  tokeny: Tokeny; jazyk: Jazyk; uloha: Uloha;
  spolecne: boolean; podpora: UrovenPodpory;
  zvuk: Zvuk; predcitaniPovoleno: boolean;
  onPokus: (dovednostId: string, uspesny: boolean) => void;
  onDalsi: () => void;
}) {
  const { uloha, jazyk } = props;
  const [vybrana, setVybrana] = useState<string | null>(null);
  const [spravne, setSpravne] = useState(false);
  const [napoveda, setNapoveda] = useState(
    props.spolecne && props.podpora >= 2 ? 1 : 0,
  );
  const [pokusZaznamenan, setPokusZaznamenan] = useState(false);

  const odpovez = (moznost: Moznost) => {
    if (spravne) return;
    const jeSpravna = moznost.id === uloha.spravnaId;
    if (!pokusZaznamenan) {
      props.onPokus(uloha.dovednostId, jeSpravna);
      setPokusZaznamenan(true);
    }
    setVybrana(moznost.id);
    if (jeSpravna) {
      setSpravne(true);
      props.zvuk.efekt('uspech');
    } else {
      setNapoveda((n) => Math.min(3, n + 1));
      props.zvuk.efekt('povzbuzeni');
    }
  };

  return (
    <View style={{ gap: ROZMERY.mezeraVelka }}>
      <Text style={{ fontSize: ROZMERY.textVedlejsi * props.tokeny.meritkoTextu, fontWeight: '700', color: props.tokeny.textZtlumeny }}>
        {t(jazyk, props.spolecne ? 'tedSpolu' : 'tedTy')}
      </Text>
      <Text style={{ fontSize: ROZMERY.textDiteVelky * props.tokeny.meritkoTextu, fontWeight: '700', color: props.tokeny.text }}>
        {textMise(jazyk, uloha.zadaniKlic, uloha.parametry)}
      </Text>
      {props.predcitaniPovoleno ? (
        <Tlacitko tokeny={props.tokeny} druh="vedlejsi"
          popisek={t(jazyk, 'precistZadani')}
          onPress={() => props.zvuk.precti(
            textMise(jazyk, uloha.zadaniKlic, uloha.parametry), jazyk)} />
      ) : null}
      <PocitaciVizual tokeny={props.tokeny} vizual={uloha.vizual}
        pocitaniPoJednom={napoveda >= 2 && !spravne} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: ROZMERY.mezera }}>
        {uloha.moznosti.map((moznost) => (
          <MoznostTlacitko key={moznost.id} tokeny={props.tokeny} jazyk={jazyk}
            moznost={moznost} zakazano={spravne}
            stav={spravne && moznost.id === uloha.spravnaId
              ? 'spravna'
              : vybrana === moznost.id && !spravne ? 'vybranaSpatne' : 'bezna'}
            onPress={() => odpovez(moznost)} />
        ))}
      </View>
      {vybrana && !spravne ? (
        <Text style={{ fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu, color: props.tokeny.text }}>
          {t(jazyk, 'zkusJinak')}
        </Text>
      ) : null}
      {napoveda > 0 && !spravne ? (
        <Text style={{ fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu, color: props.tokeny.textZtlumeny }}>
          {textMise(jazyk, uloha.napovedyKlice[napoveda - 1], uloha.parametry)}
        </Text>
      ) : null}
      {spravne ? (
        <View style={{ gap: ROZMERY.mezera }}>
          <Text style={{ fontSize: ROZMERY.textDiteVelky * props.tokeny.meritkoTextu, fontWeight: '800', color: props.tokeny.text }}>
            {t(jazyk, 'spravne')}
          </Text>
          <Text style={{ fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu, color: props.tokeny.textZtlumeny }}>
            {textMise(jazyk, uloha.vysvetleniKlic, uloha.parametry)}
          </Text>
          <Tlacitko tokeny={props.tokeny} popisek={t(jazyk, 'dalsi')} onPress={props.onDalsi} />
        </View>
      ) : napoveda < 3 ? (
        <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'napoveda')}
          onPress={() => setNapoveda((n) => Math.min(3, n + 1))} />
      ) : null}
    </View>
  );
}

export function PrubehMise(props: {
  tokeny: Tokeny; jazyk: Jazyk; mise: MiseDefinice;
  podpora: UrovenPodpory; seed: string;
  onPokus: (dovednostId: string, uspesny: boolean) => void;
  onDokonceni: (mise: MiseDefinice) => void;
  onUkoncit: () => void;
  onDalsiMise?: () => void;
  zvuk: Zvuk;
  predcitaniPovoleno: boolean;
}) {
  const { mise, jazyk } = props;
  const ulohy = useMemo(() => mise.generuj(props.seed, jazyk), [mise, props.seed, jazyk]);
  const ukazka = useMemo(() => mise.generujUkazku(props.seed, jazyk), [mise, props.seed, jazyk]);
  const [faze, setFaze] = useState<'pribeh' | 'ukazka' | 'uloha' | 'oslava'>('pribeh');
  const [index, setIndex] = useState(0);
  const posuvnik = useRef<ScrollViewInstance>(null);

  // Nova faze i nova uloha vzdy od zacatku obrazovky, ne odscrollovane.
  useEffect(() => {
    posuvnik.current?.scrollTo({ y: 0, animated: false });
  }, [faze, index]);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView ref={posuvnik} contentContainerStyle={{
        flexGrow: 1, padding: ROZMERY.mezeraVelka, gap: ROZMERY.mezeraVelka,
        width: '100%', maxWidth: 860, alignSelf: 'center',
      }}>
        <Text style={{ fontSize: ROZMERY.nadpis * props.tokeny.meritkoTextu, fontWeight: '800', color: props.tokeny.text }}>
          {textMise(jazyk, mise.nazevKlic)}
        </Text>
        {faze === 'uloha' ? (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {ulohy.map((uloha, i) => (
              <View key={uloha.id} style={{
                width: 14, height: 14, borderRadius: 7,
                backgroundColor: i <= index ? props.tokeny.akcent : props.tokeny.okraj,
              }} />
            ))}
          </View>
        ) : null}

        {faze === 'pribeh' ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: ROZMERY.mezeraVelka }}>
            <SamObrazek velikost={240} zdroj={OBRAZKY_SVETU[mise.svetId]} popis={t(jazyk, 'samPopis')} />
            <Text style={{ fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu, color: props.tokeny.text, textAlign: 'center' }}>
              {textMise(jazyk, mise.pribehKlic)}
            </Text>
            {props.predcitaniPovoleno ? (
              <Tlacitko tokeny={props.tokeny} druh="vedlejsi"
                popisek={t(jazyk, 'precistZadani')}
                onPress={() => props.zvuk.precti(
                  textMise(jazyk, mise.pribehKlic), jazyk)} />
            ) : null}
            <Tlacitko tokeny={props.tokeny} popisek={t(jazyk, 'zacitMisi')}
              onPress={() => setFaze('ukazka')} />
          </View>
        ) : faze === 'ukazka' ? (
          <View style={{ gap: ROZMERY.mezeraVelka }}>
            <Text style={{ fontSize: ROZMERY.textVedlejsi * props.tokeny.meritkoTextu, fontWeight: '700', color: props.tokeny.textZtlumeny }}>
              {t(jazyk, 'samUkazuje')}
            </Text>
            <Text style={{ fontSize: ROZMERY.textDiteVelky * props.tokeny.meritkoTextu, fontWeight: '700', color: props.tokeny.text }}>
              {textMise(jazyk, ukazka.zadaniKlic, ukazka.parametry)}
            </Text>
            {props.predcitaniPovoleno ? (
              <Tlacitko tokeny={props.tokeny} druh="vedlejsi"
                popisek={t(jazyk, 'precistZadani')}
                onPress={() => props.zvuk.precti(
                  textMise(jazyk, ukazka.zadaniKlic, ukazka.parametry), jazyk)} />
            ) : null}
            <PocitaciVizual tokeny={props.tokeny} vizual={ukazka.vizual} />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: ROZMERY.mezera }}>
              {ukazka.moznosti.map((moznost) => (
                <MoznostTlacitko key={moznost.id} tokeny={props.tokeny} jazyk={jazyk}
                  moznost={moznost} zakazano
                  stav={moznost.id === ukazka.spravnaId ? 'spravna' : 'bezna'}
                  onPress={() => undefined} />
              ))}
            </View>
            <Text style={{ fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu, color: props.tokeny.textZtlumeny }}>
              {textMise(jazyk, ukazka.vysvetleniKlic, ukazka.parametry)}
            </Text>
            <Tlacitko tokeny={props.tokeny} popisek={t(jazyk, 'dalsi')}
              onPress={() => setFaze('uloha')} />
          </View>
        ) : faze === 'uloha' ? (
          <UlohaKrok key={ulohy[index].id} tokeny={props.tokeny} jazyk={jazyk}
            uloha={ulohy[index]} spolecne={index < 2} podpora={props.podpora}
            zvuk={props.zvuk} predcitaniPovoleno={props.predcitaniPovoleno}
            onPokus={props.onPokus}
            onDalsi={() => {
              if (index + 1 < ulohy.length) setIndex(index + 1);
              else {
                props.onDokonceni(mise);
                setFaze('oslava');
              }
            }} />
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: ROZMERY.mezeraVelka }}>
            <SamObrazek velikost={240} zdroj={OBRAZKY_SVETU[mise.svetId]} popis={t(jazyk, 'samPopis')} />
            <Text style={{ fontSize: ROZMERY.textDiteVelky * props.tokeny.meritkoTextu, fontWeight: '800', color: props.tokeny.text, textAlign: 'center' }}>
              {t(jazyk, 'miseHotova')}
            </Text>
            <Text style={{ fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu, color: props.tokeny.text, textAlign: 'center' }}>
              {textMise(jazyk, mise.svetId === 'mestecko-obchod' ? 'oslava.mestecko' : mise.svetId === 'samova-dilna' ? 'oslava.dilna' : mise.svetId === 'samova-vyprava' ? 'oslava.vyprava' : mise.svetId === 'kuchyne-laborator' ? 'oslava.kuchyne' : 'oslava.text')} {t(jazyk, 'ziskalJsiNalepku')}
            </Text>
            {props.onDalsiMise ? (
              <Tlacitko tokeny={props.tokeny} popisek={t(jazyk, 'dalsiMise')} onPress={props.onDalsiMise} />
            ) : null}
            <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'zpetNaMapu')}
              onPress={props.onUkoncit} />
          </View>
        )}
      </ScrollView>
      <View style={{ padding: ROZMERY.mezeraVelka, paddingTop: 0 }}>
        <Tlacitko tokeny={props.tokeny} druh="vedlejsi"
          popisek={`✕ ${t(jazyk, 'ukoncitMisi')}`}
          onPress={() => { props.zvuk.zastav(); props.onUkoncit(); }} />
      </View>
    </View>
  );
}
