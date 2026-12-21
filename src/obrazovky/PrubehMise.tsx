import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Image, Pressable, ScrollView, Text, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';
import { odpovediVJedneRade, prodlevaPoSpravneOdpovedi, rozlozeniMise, type RozlozeniMise } from '../design/rozlozeni.ts';
import type { UrovenPodpory } from '../jadro/adaptace.ts';
import type { Jazyk, RozpracovanaMise } from '../jadro/typy.ts';
import { jeRozpracovana, prvniNedokoncenyIndex } from '../jadro/rozpracovanaMise.ts';
import { t, tSParametry, type KlicTextu } from '../lokalizace/index.ts';
import { dovednostPodleId, type MiseDefinice, type Moznost, type Uloha } from '../mise/typy.ts';
import { textMise } from '../svety/texty.ts';
import { OBRAZKY_SVETU } from '../svety/obrazky.ts';
import { DEKORACE_SVETU } from '../svety/dekorace.ts';
import { jeObecnaNapoveda, krokNapovedyPredOdpovedi, stavMoznosti as stavMoznostiPravidlo } from '../mise/zobrazeni.ts';
import { PocitaciVizual, TvarObrazek } from '../komponenty/PocitaciVizual.tsx';
import { CaraObrazek, TelesoObrazek } from '../komponenty/VizualMestecka.tsx';
import { SamObrazek } from '../komponenty/SamObrazek.tsx';
import { Tlacitko } from '../komponenty/Tlacitko.tsx';
import type { Zvuk } from '../zvuk/zvuk.ts';

// Tok mise: pribeh -> Sam ukaze -> spolecne -> samostatne -> oslava.
// Jedna uloha najednou, max 4 odpovedi, zadny cas ani trest za chybu:
// po chybe povzbuzeni, napoveda ve 3 krocich a jina cesta
// (pocitani po jednom s cisly na obrazcich). Viditelne ukonceni vzdy.

function popisekMoznosti(jazyk: Jazyk, moznost: Moznost): string {
  return moznost.popisek !== undefined
    ? moznost.popisek
    : moznost.hodnota !== undefined
    ? String(moznost.hodnota)
    : moznost.textKlic
      ? textMise(jazyk, moznost.textKlic, moznost.parametry)
      : moznost.cara
        ? textMise(jazyk, `cara.${moznost.cara}`)
        : moznost.teleso
          ? textMise(jazyk, `teleso.${moznost.teleso}`)
          : textMise(jazyk, `tvar.${moznost.tvar}`);
}

function MoznostTlacitko(props: {
  tokeny: Tokeny; jazyk: Jazyk; moznost: Moznost;
  stav: 'bezna' | 'spravna' | 'vybranaSpatne';
  zakazano: boolean; onPress: () => void; rozlozeni: RozlozeniMise; jednaRada?: boolean;
}) {
  const { moznost } = props;
  const popisek = popisekMoznosti(props.jazyk, moznost);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={popisek}
      disabled={props.zakazano}
      onPress={props.onPress}
      style={{
        flexGrow: 1, flexBasis: props.jednaRada ? 0 : '40%', flexShrink: props.jednaRada ? 1 : undefined, minHeight: Math.max(ROZMERY.dotykMin, props.rozlozeni.vyskaOdpovedi),
        alignItems: 'center', justifyContent: 'center',
        borderRadius: ROZMERY.radiusKarty, borderWidth: 3,
        borderColor: props.stav === 'spravna'
          ? '#3E9B4F'
          : props.stav === 'vybranaSpatne' ? props.tokeny.akcent : props.tokeny.okraj,
        backgroundColor: props.stav === 'spravna' ? '#E4F2E6' : props.tokeny.povrch,
        padding: ROZMERY.mezera,
      }}>
      {moznost.tvar ? (
        <TvarObrazek tvar={moznost.tvar} velikost={Math.round(52 * props.rozlozeni.meritkoVizualu)} />
      ) : moznost.cara ? (
        <CaraObrazek cara={moznost.cara} sirka={Math.round(120 * props.rozlozeni.meritkoVizualu)} />
      ) : moznost.teleso ? (
        <TelesoObrazek teleso={moznost.teleso} velikost={Math.round(64 * props.rozlozeni.meritkoVizualu)} />
      ) : (
        <Text style={{
          fontSize: (moznost.hodnota !== undefined ? Math.round(32 * props.rozlozeni.meritkoVizualu) : props.rozlozeni.zadani) * props.tokeny.meritkoTextu,
          fontWeight: '800', color: props.tokeny.text,
        }}>{popisek}</Text>
      )}
    </Pressable>
  );
}

// Kratke odpovedi (znamenka, cisla, ano/ne) vzdy v jedne rade
// stejne velke; dlouhe texty v mrizce po dvou (Jiri 20. 12. 2026).
function MoznostiRadek(props: {
  tokeny: Tokeny; jazyk: Jazyk; moznosti: Moznost[]; rozlozeni: RozlozeniMise;
  stavMoznosti: (moznost: Moznost) => 'bezna' | 'spravna' | 'vybranaSpatne';
  zakazano: boolean; onPress: (moznost: Moznost) => void;
}) {
  const jednaRada = odpovediVJedneRade(
    props.moznosti.map((m) => (m.tvar || m.cara || m.teleso)
      ? 'obrazek-dlouhy' : popisekMoznosti(props.jazyk, m)));
  return (
    <View style={{
      flexDirection: 'row', flexWrap: jednaRada ? 'nowrap' : 'wrap',
      gap: props.rozlozeni.mezera,
    }}>
      {props.moznosti.map((moznost) => (
        <MoznostTlacitko key={moznost.id} tokeny={props.tokeny} jazyk={props.jazyk}
          moznost={moznost} zakazano={props.zakazano} rozlozeni={props.rozlozeni}
          jednaRada={jednaRada} stav={props.stavMoznosti(moznost)}
          onPress={() => props.onPress(moznost)} />
      ))}
    </View>
  );
}

function UlohaKrok(props: {
  tokeny: Tokeny; jazyk: Jazyk; uloha: Uloha;
  spolecne: boolean; podpora: UrovenPodpory;
  zvuk: Zvuk; predcitaniPovoleno: boolean; klidnyRezim: boolean;
  rozlozeni: RozlozeniMise;
  onPokus: (dovednostId: string, uspesny: boolean) => void;
  onDalsi: () => void;
  // Ulozena odpoved z rozehrane mise: dite vidi svou volbu a prvni
  // pokus se nezapisuje podruhe.
  pocatecniOdpoved?: string | null;
  onOdpoved?: (moznostId: string) => void;
  // Ukazka: vlastni nadpis a popis, vysvetleni az po odpovedi a
  // pokracovani tlacitkem (dite si Samovo reseni precte v klidu).
  popisekFaze?: string;
  popisFaze?: string;
  automatickyDalsi?: boolean;
}) {
  const { uloha, jazyk } = props;
  const [vybrana, setVybrana] = useState<string | null>(props.pocatecniOdpoved ?? null);
  const [spravne, setSpravne] = useState(false);
  const [napoveda, setNapoveda] = useState(
    props.pocatecniOdpoved ? 1 : props.spolecne && props.podpora >= 2 ? 1 : 0,
  );
  const [pokusZaznamenan, setPokusZaznamenan] = useState(Boolean(props.pocatecniOdpoved));

  const vysvetleni = textMise(jazyk, uloha.vysvetleniKlic, uloha.parametry);
  const pokracovano = useRef(false);
  const pokracuj = () => {
    if (pokracovano.current) return;
    pokracovano.current = true;
    props.onDalsi();
  };
  // Po spravne odpovedi kratka pochvala a automaticky dalsi ukol:
  // dite nemusi hledat tlacitko Další ani rolovat (POCO, 17. 12. 2026).
  // Tuknuti na pochvalu pokracuje hned, casovac se pri odchodu rusi.
  useEffect(() => {
    if (!spravne || props.automatickyDalsi === false) return;
    const casovac = setTimeout(
      pokracuj, prodlevaPoSpravneOdpovedi(vysvetleni.length, props.klidnyRezim));
    return () => clearTimeout(casovac);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spravne]);

  const odpovez = (moznost: Moznost) => {
    if (spravne) return;
    const jeSpravna = moznost.id === uloha.spravnaId;
    if (!pokusZaznamenan) {
      props.onPokus(uloha.dovednostId, jeSpravna);
      setPokusZaznamenan(true);
    }
    setVybrana(moznost.id);
    props.onOdpoved?.(moznost.id);
    if (jeSpravna) {
      setSpravne(true);
      props.zvuk.efekt('uspech');
    } else {
      setNapoveda((n) => Math.min(3, n + 1));
      props.zvuk.efekt('povzbuzeni');
    }
  };

  return (
    <View style={{ gap: props.rozlozeni.mezera }}>
      <Text style={{ fontSize: ROZMERY.textVedlejsi * props.tokeny.meritkoTextu, fontWeight: '700', color: props.tokeny.textZtlumeny }}>
        {props.popisekFaze ?? t(jazyk, props.spolecne ? 'tedSpolu' : 'tedTy')}
      </Text>
      {props.popisFaze ? (
        <Text style={{ fontSize: ROZMERY.textVedlejsi * props.tokeny.meritkoTextu, color: props.tokeny.textZtlumeny }}>
          {props.popisFaze}
        </Text>
      ) : null}
      <Text style={{ fontSize: props.rozlozeni.zadani * props.tokeny.meritkoTextu, fontWeight: '700', color: props.tokeny.text }}>
        {textMise(jazyk, uloha.zadaniKlic, uloha.parametry)}
      </Text>
      {props.predcitaniPovoleno ? (
        <Tlacitko tokeny={props.tokeny} druh="vedlejsi" vyska={props.rozlozeni.vyskaTlacitka}
          popisek={t(jazyk, 'precistZadani')}
          onPress={() => props.zvuk.precti(
            textMise(jazyk, uloha.zadaniKlic, uloha.parametry), jazyk)} />
      ) : null}
      <PocitaciVizual tokeny={props.tokeny} vizual={uloha.vizual}
        meritko={props.rozlozeni.meritkoVizualu}
        pocitaniPoJednom={napoveda >= 2 && !spravne} />
      <MoznostiRadek tokeny={props.tokeny} jazyk={jazyk} moznosti={uloha.moznosti}
        rozlozeni={props.rozlozeni} zakazano={spravne}
        stavMoznosti={(moznost) => stavMoznostiPravidlo(
          moznost.id, uloha.spravnaId, vybrana, spravne)}
        onPress={odpovez} />
      {/* Zpetna vazba, napoveda i pochvala maji vyhrazeny prostor,
          aby se rozlozeni nehybalo a nic nepadalo pod okraj. */}
      <View style={{ minHeight: props.rozlozeni.vyskaTlacitka, justifyContent: 'center', gap: 4 }}>
        {spravne ? (
          <Pressable accessibilityRole="button" accessibilityLabel={t(jazyk, 'dalsi')}
            onPress={pokracuj}
            style={{
              minHeight: Math.max(ROZMERY.dotykMin, props.rozlozeni.vyskaTlacitka),
              justifyContent: 'center', borderRadius: ROZMERY.radiusKarty,
              backgroundColor: '#E4F2E6', paddingHorizontal: ROZMERY.mezera,
              paddingVertical: 8,
            }}>
            <Text style={{ fontSize: props.rozlozeni.zadani * props.tokeny.meritkoTextu, fontWeight: '800', color: props.tokeny.text }}>
              {t(jazyk, 'spravne')}
            </Text>
            <Text style={{ fontSize: props.rozlozeni.textDite * props.tokeny.meritkoTextu, color: props.tokeny.textZtlumeny }}>
              {vysvetleni}
            </Text>
          </Pressable>
        ) : (
          <>
            {vybrana ? (
              <Text style={{ fontSize: props.rozlozeni.textDite * props.tokeny.meritkoTextu, color: props.tokeny.text }}>
                {t(jazyk, 'zkusJinak')}
              </Text>
            ) : null}
            {krokNapovedyPredOdpovedi(napoveda) !== null ? (
              <Text style={{ fontSize: props.rozlozeni.textDite * props.tokeny.meritkoTextu, color: props.tokeny.textZtlumeny }}>
                {textMise(jazyk, uloha.napovedyKlice[krokNapovedyPredOdpovedi(napoveda) as number], uloha.parametry)}
              </Text>
            ) : jeObecnaNapoveda(napoveda) ? (
              <Text style={{ fontSize: props.rozlozeni.textDite * props.tokeny.meritkoTextu, color: props.tokeny.textZtlumeny }}>
                {t(jazyk, 'napovedaSpolecne')}
              </Text>
            ) : null}
          </>
        )}
      </View>
      {spravne && props.automatickyDalsi === false ? (
        <Tlacitko tokeny={props.tokeny} vyska={props.rozlozeni.vyskaTlacitka}
          popisek={t(jazyk, 'dalsi')} onPress={pokracuj} />
      ) : null}
      {!spravne && napoveda < 3 ? (
        <Tlacitko tokeny={props.tokeny} druh="vedlejsi" vyska={props.rozlozeni.vyskaTlacitka}
          popisek={t(jazyk, 'napoveda')}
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
  // Rozehrana mise: ulozeny postup teto mise a ukladani prubehu.
  ulozenyPostup?: RozpracovanaMise | null;
  // Dilci svet pro navrat z Domu/mapy (mise.svetId je scena rocniku).
  svetId?: string;
  onPostup?: (postup: RozpracovanaMise | null) => void;
  onZacitZnovu?: () => void;
  pocatecniFaze?: 'pribeh' | 'ukazka';
  onDalsiMise?: () => void;
  zvuk: Zvuk;
  predcitaniPovoleno: boolean;
  klidnyRezim?: boolean;
}) {
  const { mise, jazyk } = props;
  const ulohy = useMemo(() => mise.generuj(props.seed, jazyk), [mise, props.seed, jazyk]);
  const ukazka = useMemo(() => mise.generujUkazku(props.seed, jazyk), [mise, props.seed, jazyk]);
  const [faze, setFaze] = useState<'pribeh' | 'ukazka' | 'uloha' | 'oslava'>(props.pocatecniFaze ?? 'pribeh');
  const [index, setIndex] = useState(0);
  const [odpovedi, setOdpovedi] = useState<Record<string, string>>(
    () => ({ ...(props.ulozenyPostup?.odpovedi ?? {}) }));
  // Prvni pokus kazde ulohy pro zaverecny souhrn rodici (bez znamek).
  const [prvniPokuse, setPrvniPokuse] = useState<Record<string, boolean>>({});
  const maPostup = jeRozpracovana(props.ulozenyPostup)
    && props.ulozenyPostup?.seed === props.seed;
  const ulozPostup = (
    novaFaze: 'ukazka' | 'uloha', novyIndex: number,
    noveOdpovedi: Record<string, string>,
  ) => {
    props.onPostup?.({
      miseId: mise.id, svetId: props.svetId ?? mise.svetId, seed: props.seed,
      faze: novaFaze, index: novyIndex, odpovedi: noveOdpovedi,
      aktualizovano: new Date().toISOString(),
    });
  };
  // Pokracovani: prvni uloha, ktera jeste neni spravne zodpovezena;
  // kdyz jsou hotove vsechny, mise se uzavre oslavou.
  const pokracujVMisi = () => {
    const dalsiIndex = prvniNedokoncenyIndex(
      ulohy.length, odpovedi, ulohy.map((u) => u.spravnaId));
    if (dalsiIndex === -1) {
      props.onDokonceni(mise);
      setFaze('oslava');
      return;
    }
    setIndex(dalsiIndex);
    setFaze('uloha');
    ulozPostup('uloha', dalsiIndex, odpovedi);
  };
  const posuvnik = useRef<ScrollViewInstance>(null);
  const { height: vyskaOkna, width: sirkaOkna } = useWindowDimensions();
  const rozlozeni = rozlozeniMise(vyskaOkna);

  // Nova faze i nova uloha vzdy od zacatku obrazovky, ne odscrollovane.
  useEffect(() => {
    posuvnik.current?.scrollTo({ y: 0, animated: false });
  }, [faze, index]);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView ref={posuvnik} contentContainerStyle={{
        flexGrow: 1, padding: rozlozeni.odsazeni, gap: rozlozeni.mezera,
        width: '100%', maxWidth: 860, alignSelf: 'center',
      }}>
        <Text style={{ fontSize: rozlozeni.nadpis * props.tokeny.meritkoTextu, fontWeight: '800', color: props.tokeny.text }}>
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

        {/* Obsah mise na stredu obrazovky, ne nalepeny nahore
            (Jiri 20. 12. 2026: hodne volneho mista). */}
        <View style={{ flex: 1, justifyContent: 'center' }}>
        {faze === 'pribeh' ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: rozlozeni.mezera }}>
            <SamObrazek velikost={rozlozeni.velikostSama} zdroj={OBRAZKY_SVETU[mise.svetId]} popis={t(jazyk, 'samPopis')} />
            <Text style={{ fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu, color: props.tokeny.text, textAlign: 'center' }}>
              {textMise(jazyk, mise.pribehKlic)}
            </Text>
            {props.predcitaniPovoleno ? (
              <Tlacitko tokeny={props.tokeny} druh="vedlejsi"
                popisek={t(jazyk, 'precistZadani')}
                onPress={() => props.zvuk.precti(
                  textMise(jazyk, mise.pribehKlic), jazyk)} />
            ) : null}
            {maPostup ? (
              <>
                <Tlacitko tokeny={props.tokeny} popisek={t(jazyk, 'pokracovatVMisi')}
                  onPress={pokracujVMisi} />
                <Tlacitko tokeny={props.tokeny} druh="vedlejsi"
                  popisek={t(jazyk, 'zacitZnovu')}
                  onPress={() => props.onZacitZnovu?.()} />
              </>
            ) : (
              <Tlacitko tokeny={props.tokeny} popisek={t(jazyk, 'zacitMisi')}
                onPress={() => { setFaze('ukazka'); ulozPostup('ukazka', 0, odpovedi); }} />
            )}
          </View>
        ) : faze === 'ukazka' ? (
          // Ukazka je jasne oddelena a interaktivni: dite nejdriv
          // odpovi samo, Samovo reseni a vysvetleni se ukaze az po
          // spravne odpovedi; pokus se nezapisuje do dovednosti.
          <UlohaKrok key={`ukazka-${ukazka.id}`} tokeny={props.tokeny} jazyk={jazyk}
            uloha={ukazka} spolecne podpora={props.podpora}
            zvuk={props.zvuk} predcitaniPovoleno={props.predcitaniPovoleno}
            klidnyRezim={props.klidnyRezim === true} rozlozeni={rozlozeni}
            popisekFaze={t(jazyk, 'ukazkaNadpis')}
            popisFaze={t(jazyk, 'ukazkaPopis')}
            onPokus={() => undefined}
            onDalsi={() => { setFaze('uloha'); ulozPostup('uloha', index, odpovedi); }} />
        ) : faze === 'uloha' ? (
          <UlohaKrok key={`uloha-${index}-${ulohy[index].id}`} tokeny={props.tokeny} jazyk={jazyk}
            uloha={ulohy[index]} spolecne={index < 2} podpora={props.podpora}
            zvuk={props.zvuk} predcitaniPovoleno={props.predcitaniPovoleno}
            klidnyRezim={props.klidnyRezim === true} rozlozeni={rozlozeni}
            onPokus={(dovednostId, uspesny) => {
              setPrvniPokuse((p) => (String(index) in p ? p : { ...p, [String(index)]: uspesny }));
              props.onPokus(dovednostId, uspesny);
            }}
            pocatecniOdpoved={odpovedi[String(index)] ?? null}
            onOdpoved={(moznostId) => {
              const nove = { ...odpovedi, [String(index)]: moznostId };
              setOdpovedi(nove);
              ulozPostup('uloha', index, nove);
            }}
            onDalsi={() => {
              if (index + 1 < ulohy.length) {
                setIndex(index + 1);
                ulozPostup('uloha', index + 1, odpovedi);
              } else {
                props.onDokonceni(mise);
                setFaze('oslava');
              }
            }} />
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: rozlozeni.mezera }}>
            <SamObrazek velikost={rozlozeni.velikostSama} zdroj={OBRAZKY_SVETU[mise.svetId]} popis={t(jazyk, 'samPopis')} />
            <Text style={{ fontSize: ROZMERY.textDiteVelky * props.tokeny.meritkoTextu, fontWeight: '800', color: props.tokeny.text, textAlign: 'center' }}>
              {t(jazyk, 'miseHotova')}
            </Text>
            <Text style={{ fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu, color: props.tokeny.text, textAlign: 'center' }}>
              {textMise(jazyk, mise.svetId === 'mestecko-obchod' ? 'oslava.mestecko' : mise.svetId === 'samova-dilna' ? 'oslava.dilna' : mise.svetId === 'samova-vyprava' ? 'oslava.vyprava' : mise.svetId === 'kuchyne-laborator' ? 'oslava.kuchyne' : 'oslava.text')} {t(jazyk, 'ziskalJsiNalepku')}
            </Text>
            <View style={{ alignSelf: 'stretch', gap: 6, borderRadius: ROZMERY.radiusKarty, borderWidth: 2, borderColor: props.tokeny.okraj, backgroundColor: props.tokeny.povrch, padding: ROZMERY.mezera }}>
              <Text style={{ fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu, fontWeight: '800', color: props.tokeny.text }}>
                {t(jazyk, 'souhrnProRodice')}
              </Text>
              <Text style={{ fontSize: ROZMERY.textVedlejsi * props.tokeny.meritkoTextu, color: props.tokeny.text }}>
                {tSParametry(jazyk, 'souhrnUloh', { pocet: ulohy.length, napoprve: Object.values(prvniPokuse).filter(Boolean).length })}
              </Text>
              <Text style={{ fontSize: ROZMERY.textVedlejsi * props.tokeny.meritkoTextu, color: props.tokeny.textZtlumeny }}>
                {t(jazyk, 'souhrnProcviceno')}: {[...new Set(ulohy.map((u) => u.dovednostId))]
                  .map((id) => dovednostPodleId(id)?.nazevKlic)
                  .filter(Boolean)
                  .map((klic) => t(jazyk, klic as KlicTextu))
                  .join(', ')}
              </Text>
            </View>
            {props.onDalsiMise ? (
              <Tlacitko tokeny={props.tokeny} popisek={t(jazyk, 'dalsiMise')} onPress={props.onDalsiMise} />
            ) : null}
            <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'zpetNaMapu')}
              onPress={props.onUkoncit} />
          </View>
        )}
        </View>
        {/* Nerusiva dekorace sveta mise do volneho mista pod
            obsahem; jen na dost vysokych obrazovkach, aby mise
            nemusela rolovat. Bez textu a cisel, nic neprozrazuje. */}
        {(faze === 'ukazka' || faze === 'uloha') && vyskaOkna >= 780
          && DEKORACE_SVETU[props.svetId ?? mise.svetId] ? (
          <Image source={DEKORACE_SVETU[props.svetId ?? mise.svetId]}
            accessible={false}
            style={{
              width: '100%', height: Math.min(240, Math.round(sirkaOkna / 3.2)),
              borderRadius: ROZMERY.radiusKarty, opacity: 0.95,
            }}
            resizeMode="cover" />
        ) : null}
      </ScrollView>
      <View style={{ padding: rozlozeni.odsazeni, paddingTop: 0 }}>
        <Tlacitko tokeny={props.tokeny} druh="vedlejsi" vyska={rozlozeni.vyskaTlacitka}
          popisek={`✕ ${t(jazyk, 'ukoncitMisi')}`}
          onPress={() => { props.zvuk.zastav(); props.onUkoncit(); }} />
      </View>
    </View>
  );
}
