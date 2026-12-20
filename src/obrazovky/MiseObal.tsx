import React, { useState } from 'react';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';
import { sirkaPolozky } from '../design/rozlozeni.ts';
import type { Jazyk, Odmena, RozpracovanaMise, ZaznamDovednosti } from '../jadro/typy.ts';
import { t, type KlicTextu } from '../lokalizace/index.ts';
import { doporucenaMise, misePodleId, miseProSvet, podporaProMisi, type MiseDefinice } from '../mise/index.ts';
import { textMise } from '../svety/texty.ts';
import { svetPodleId } from '../svety/svety.ts';
import { OBRAZKY_SVETU } from '../svety/obrazky.ts';
import { Hlavicka } from '../komponenty/Hlavicka.tsx';
import { SamObrazek } from '../komponenty/SamObrazek.tsx';
import { Tlacitko } from '../komponenty/Tlacitko.tsx';
import { PrubehMise } from './PrubehMise.tsx';
import { Mestecko } from './Mestecko.tsx';
import { ScenaSveta, type TextySceny } from './ScenaSveta.tsx';
import type { PrvekSceny } from '../svety/scena/prvky.ts';
import { POZADI_LESA, PRVKY_LESA } from '../svety/01-samuv-les/scena.ts';
import { POZADI_DILNY, PRVKY_DILNY } from '../svety/03-samova-dilna/scena.ts';
import { POZADI_VYPRAVY, PRVKY_VYPRAVY } from '../svety/04-samova-vyprava/scena.ts';
import { POZADI_KUCHYNE, PRVKY_KUCHYNE } from '../svety/05-kuchyne-a-laborator/scena.ts';
import { BUDOVY_MESTECKA } from '../svety/02-mestecko-a-obchod/budovy.ts';
import type { ImageSourcePropType } from 'react-native';

// Graficke sceny svetu 1, 3, 4 a 5 (svet 2 ma vlastni mestecko).
const SCENY: Record<string, {
  pozadi: ImageSourcePropType; prvky: PrvekSceny[]; texty: TextySceny;
}> = {
  'samuv-les': {
    pozadi: POZADI_LESA, prvky: PRVKY_LESA,
    texty: { uvodKlic: 'lesUvod', zpetKlic: 'zpetDoLesa', misePrvkuKlic: 'miseMistaLes', stavPrefix: 'stavLes' },
  },
  'samova-dilna': {
    pozadi: POZADI_DILNY, prvky: PRVKY_DILNY,
    texty: { uvodKlic: 'dilnaUvod', zpetKlic: 'zpetDoDilny', misePrvkuKlic: 'miseMistaDilna', stavPrefix: 'stavDilna' },
  },
  'samova-vyprava': {
    pozadi: POZADI_VYPRAVY, prvky: PRVKY_VYPRAVY,
    texty: { uvodKlic: 'vypravaUvod', zpetKlic: 'zpetNaVypravu', misePrvkuKlic: 'miseZastavky', stavPrefix: 'stavVyprava' },
  },
  'kuchyne-laborator': {
    pozadi: POZADI_KUCHYNE, prvky: PRVKY_KUCHYNE,
    texty: { uvodKlic: 'kuchyneUvod', zpetKlic: 'zpetDoKuchyne', misePrvkuKlic: 'miseMistaKuchyne', stavPrefix: 'stavKuchyne' },
  },
};
import type { Zvuk } from '../zvuk/zvuk.ts';

// Obal sveta: seznam misi (dite vidi pribehove nazvy), po vyberu
// prubeh mise. Svet bez obsahu ukazuje puvodni hlasku. Doporucena
// mise z adaptace je vyraznena; uceni cil vidi rodic v prehledu.
export function MiseObal(props: {
  tokeny: Tokeny; jazyk: Jazyk; svetId: string;
  zaznamyDovednosti: Record<string, ZaznamDovednosti>;
  odmeny?: Odmena[];
  pocatecniMiseId?: string | null;
  onPokus: (dovednostId: string, uspesny: boolean) => void;
  onDokonceni: (mise: MiseDefinice) => void;
  onUkoncit: () => void;
  // Rozehrana mise profilu a ukladani jejiho postupu.
  ulozenyPostup?: RozpracovanaMise | null;
  onPostup?: (postup: RozpracovanaMise | null) => void;
  zvuk: Zvuk;
  predcitaniPovoleno: boolean;
  klidnyRezim?: boolean;
}) {
  const { width } = useWindowDimensions();
  const svet = svetPodleId(props.svetId);
  const miseSveta = miseProSvet(props.svetId);
  // Dilci svet ukazuje jen sve prvky sceny rocniku; poradi misi prvku
  // se prepocita na mise dilciho sveta, stav zustava z nalepek.
  const vRozsahu = (poradiMisi: number[]) => svet
    && poradiMisi.every((p) => p >= svet.miseOd && p <= svet.miseDo);
  const posun = (poradiMisi: number[]) => poradiMisi.map((p) => p - (svet?.miseOd ?? 1) + 1);
  const scena = svet ? SCENY[svet.scenaId] : undefined;
  const prvkySceny = scena?.prvky
    .filter((prvek) => vRozsahu(prvek.poradiMisi))
    .map((prvek) => ({ ...prvek, poradiMisi: posun(prvek.poradiMisi) }));
  const budovyMestecka = BUDOVY_MESTECKA
    .filter((budova) => vRozsahu(budova.poradiMisi))
    .map((budova) => ({ ...budova, poradiMisi: posun(budova.poradiMisi) }));
  const [vybranaId, setVybranaId] = useState<string | null>(props.pocatecniMiseId ?? null);
  // Seed rozehrane mise drzi stejne ulohy pro pokracovani.
  const seedProMisi = (miseId: string) => (
    props.ulozenyPostup?.miseId === miseId
      ? props.ulozenyPostup.seed
      : `${props.svetId}-${Date.now()}`);
  const [seed, setSeed] = useState(() => (
    props.pocatecniMiseId ? seedProMisi(props.pocatecniMiseId) : `${props.svetId}-${Date.now()}`));
  const [startFaze, setStartFaze] = useState<'pribeh' | 'ukazka'>('pribeh');
  const vyberMisi = (miseId: string) => {
    setSeed(seedProMisi(miseId));
    setStartFaze('pribeh');
    setVybranaId(miseId);
  };
  const vybrana = vybranaId ? misePodleId(vybranaId) : undefined;
  const doporucena = doporucenaMise(props.svetId, props.zaznamyDovednosti);

  if (vybrana) {
    const dalsi = miseSveta.find((m) => m.poradi === vybrana.poradi + 1);
    return (
      <PrubehMise key={`${vybrana.id}-${seed}`} tokeny={props.tokeny} jazyk={props.jazyk}
        mise={vybrana} seed={seed} svetId={props.svetId}
        ulozenyPostup={props.ulozenyPostup?.miseId === vybrana.id ? props.ulozenyPostup : null}
        onPostup={props.onPostup}
        pocatecniFaze={startFaze}
        onZacitZnovu={() => {
          props.onPostup?.(null);
          setSeed(`${props.svetId}-${Date.now()}`);
          setStartFaze('ukazka');
        }}
        podpora={podporaProMisi(vybrana, props.zaznamyDovednosti)}
        onPokus={props.onPokus} onDokonceni={props.onDokonceni}
        zvuk={props.zvuk} predcitaniPovoleno={props.predcitaniPovoleno} klidnyRezim={props.klidnyRezim}
        onUkoncit={props.onUkoncit}
        onDalsiMise={dalsi ? () => vyberMisi(dalsi.id) : undefined} />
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
      ) : svet?.scenaId === 'mestecko-obchod' ? (
        <Mestecko tokeny={props.tokeny} jazyk={props.jazyk}
          miseSveta={miseSveta} odmeny={props.odmeny ?? []} budovy={budovyMestecka}
          doporucenaId={doporucena?.id}
          onVyberMise={(mise) => vyberMisi(mise.id)} />
      ) : scena && prvkySceny ? (
        <ScenaSveta tokeny={props.tokeny} jazyk={props.jazyk}
          miseSveta={miseSveta} odmeny={props.odmeny ?? []}
          doporucenaId={doporucena?.id}
          pozadi={scena.pozadi}
          prvky={prvkySceny}
          texty={scena.texty}
          onVyberMise={(mise) => vyberMisi(mise.id)} />
      ) : (
        <ScrollView contentContainerStyle={{ padding: ROZMERY.mezeraVelka, gap: ROZMERY.mezera }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: ROZMERY.mezera }}>
          <Text style={{ fontSize: ROZMERY.textDite * props.tokeny.meritkoTextu, fontWeight: '700', color: props.tokeny.text }}>
            {t(props.jazyk, 'vyberMisi')}
          </Text>
          {miseSveta.map((mise, indexMise) => (
            <Pressable key={mise.id} accessibilityRole="button"
              accessibilityLabel={textMise(props.jazyk, mise.nazevKlic)}
              onPress={() => vyberMisi(mise.id)}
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
          popisek={`← ${t(props.jazyk, 'zpetNaMapu')}`} onPress={props.onUkoncit} />
      </View>
    </View>
  );
}
