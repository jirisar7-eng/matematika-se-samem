import React from 'react';
import { Text, View } from 'react-native';
import type { Tokeny } from '../design/tokeny.ts';
import type { PredmetDruh, TvarDruh, Vizual } from '../mise/typy.ts';
import { VizualMestecka } from './VizualMestecka.tsx';
import { VizualDilny } from './VizualDilny.tsx';
import { VizualVypravy } from './VizualVypravy.tsx';
import { VizualKuchyne } from './VizualKuchyne.tsx';

// Pocitaci vizual kresleny kodem: pocet vykreslenych kusu vzdy
// presne odpovida zadani ulohy (zadny obrazek s cizim poctem).
// Preskrtnute kusy (ubirani) zustavaji videt, jen ztlumene s krizkem.
// pocitaniPoJednom prida cisla 1, 2, 3... jako jinou cestu po chybe.

const BARVY: Record<PredmetDruh, [string, string]> = {
  jablko: ['#D64541', '#7CB342'],
  houba: ['#C6536B', '#7A5FBF'],
  list: ['#3E9B4F', '#E08A2E'],
  siska: ['#8D5A2B', '#B07D4F'],
  zalud: ['#C98F3D', '#8D5A2B'],
  kvet: ['#E87EA1', '#4FA3DC'],
  rohlik: ['#D9A45B', '#B96A1B'],
  balonek: ['#D64541', '#2E7FB8'],
  kostka: ['#2E7FB8', '#E08A2E'],
  mince: ['#E8A93D', '#C9CFD6'],
  auticko: ['#D64541', '#3E9B4F'],
  kniha: ['#7A5FBF', '#C6536B'],
  sroubek: ['#8A939E', '#C9CFD6'],
  prkno: ['#C98F3D', '#A96F28'],
  hrebik: ['#6E7B8B', '#B9C4D0'],
};

function Predmet(props: { druh: PredmetDruh; velikost: number; jinaBarva?: boolean }) {
  const s = props.velikost;
  const barva = BARVY[props.druh][props.jinaBarva ? 1 : 0];
  const stred = { alignItems: 'center' as const, justifyContent: 'center' as const };
  if (props.druh === 'jablko') {
    return (
      <View style={{ width: s, height: s, ...stred }}>
        <View style={{ width: s * 0.14, height: s * 0.22, backgroundColor: '#6D4C2F', borderRadius: 2 }} />
        <View style={{ width: s * 0.82, height: s * 0.72, backgroundColor: barva, borderRadius: s * 0.4 }} />
      </View>
    );
  }
  if (props.druh === 'houba') {
    return (
      <View style={{ width: s, height: s, ...stred }}>
        <View style={{
          width: s * 0.9, height: s * 0.5, backgroundColor: barva,
          borderTopLeftRadius: s * 0.45, borderTopRightRadius: s * 0.45,
        }} />
        <View style={{ width: s * 0.36, height: s * 0.34, backgroundColor: '#F3E9D7', borderRadius: 4 }} />
      </View>
    );
  }
  if (props.druh === 'list') {
    return (
      <View style={{ width: s, height: s, ...stred }}>
        <View style={{
          width: s * 0.62, height: s * 0.9, backgroundColor: barva,
          borderTopLeftRadius: s * 0.5, borderBottomRightRadius: s * 0.5,
          transform: [{ rotate: '35deg' }],
        }} />
      </View>
    );
  }
  if (props.druh === 'siska') {
    return (
      <View style={{ width: s, height: s, ...stred }}>
        {[0.55, 0.78, 0.62].map((sirka, i) => (
          <View key={i} style={{
            width: s * sirka, height: s * 0.26, backgroundColor: barva,
            borderRadius: s * 0.16, marginTop: i === 0 ? 0 : -s * 0.05,
          }} />
        ))}
      </View>
    );
  }
  if (props.druh === 'zalud') {
    return (
      <View style={{ width: s, height: s, ...stred }}>
        <View style={{ width: s * 0.66, height: s * 0.26, backgroundColor: '#6D4C2F', borderRadius: s * 0.14 }} />
        <View style={{
          width: s * 0.56, height: s * 0.58, backgroundColor: barva,
          borderBottomLeftRadius: s * 0.3, borderBottomRightRadius: s * 0.3,
        }} />
      </View>
    );
  }
  if (props.druh === 'rohlik') {
    return (
      <View style={{ width: s, height: s, ...stred }}>
        <View style={{
          width: s * 0.92, height: s * 0.44, backgroundColor: barva,
          borderRadius: s * 0.24, transform: [{ rotate: '-18deg' }],
        }} />
      </View>
    );
  }
  if (props.druh === 'balonek') {
    return (
      <View style={{ width: s, height: s, ...stred }}>
        <View style={{ width: s * 0.72, height: s * 0.78, backgroundColor: barva, borderRadius: s * 0.38 }} />
        <View style={{ width: 3, height: s * 0.2, backgroundColor: '#888888' }} />
      </View>
    );
  }
  if (props.druh === 'kostka') {
    return (
      <View style={{ width: s, height: s, ...stred }}>
        <View style={{
          width: s * 0.8, height: s * 0.8, backgroundColor: barva, borderRadius: 6,
          borderWidth: 2, borderColor: 'rgba(0,0,0,0.25)',
        }} />
      </View>
    );
  }
  if (props.druh === 'mince') {
    return (
      <View style={{ width: s, height: s, ...stred }}>
        <View style={{
          width: s * 0.84, height: s * 0.84, backgroundColor: barva, borderRadius: s * 0.42,
          borderWidth: 3, borderColor: '#B96A1B',
        }} />
      </View>
    );
  }
  if (props.druh === 'auticko') {
    return (
      <View style={{ width: s, height: s, ...stred }}>
        <View style={{ width: s * 0.52, height: s * 0.3, backgroundColor: barva, borderTopLeftRadius: 8, borderTopRightRadius: 8 }} />
        <View style={{ width: s * 0.92, height: s * 0.34, backgroundColor: barva, borderRadius: 6 }} />
        <View style={{ flexDirection: 'row', gap: s * 0.34, marginTop: -s * 0.08 }}>
          <View style={{ width: s * 0.2, height: s * 0.2, borderRadius: s * 0.1, backgroundColor: '#333333' }} />
          <View style={{ width: s * 0.2, height: s * 0.2, borderRadius: s * 0.1, backgroundColor: '#333333' }} />
        </View>
      </View>
    );
  }
  if (props.druh === 'kniha') {
    return (
      <View style={{ width: s, height: s, ...stred }}>
        <View style={{
          width: s * 0.66, height: s * 0.86, backgroundColor: barva, borderRadius: 4,
          borderLeftWidth: s * 0.12, borderLeftColor: 'rgba(0,0,0,0.3)',
        }} />
      </View>
    );
  }
  if (props.druh === 'sroubek') {
    return (
      <View style={{ width: s, height: s, ...stred }}>
        <View style={{ width: s * 0.72, height: s * 0.3, backgroundColor: barva, borderRadius: 5, borderWidth: 2, borderColor: 'rgba(0,0,0,0.3)' }} />
        <View style={{ width: s * 0.3, height: s * 0.52, backgroundColor: barva, borderBottomLeftRadius: s * 0.15, borderBottomRightRadius: s * 0.15 }} />
      </View>
    );
  }
  if (props.druh === 'prkno') {
    return (
      <View style={{ width: s, height: s, ...stred }}>
        <View style={{ width: s * 0.95, height: s * 0.42, backgroundColor: barva, borderRadius: 6, borderWidth: 2, borderColor: 'rgba(0,0,0,0.25)', transform: [{ rotate: '-8deg' }] }} />
      </View>
    );
  }
  if (props.druh === 'hrebik') {
    return (
      <View style={{ width: s, height: s, ...stred }}>
        <View style={{ width: s * 0.62, height: s * 0.18, backgroundColor: barva, borderRadius: 4 }} />
        <View style={{ width: s * 0.16, height: s * 0.66, backgroundColor: barva, borderBottomLeftRadius: s * 0.08, borderBottomRightRadius: s * 0.08 }} />
      </View>
    );
  }
  // kvet: stred a okvetni listky v jednom ohranicenem kusu
  return (
    <View style={{ width: s, height: s, ...stred }}>
      {[0, 72, 144, 216, 288].map((uhel) => (
        <View key={uhel} style={{
          position: 'absolute', width: s * 0.36, height: s * 0.36,
          backgroundColor: barva, borderRadius: s * 0.18,
          transform: [
            { rotate: `${uhel}deg` }, { translateY: -s * 0.26 },
          ],
        }} />
      ))}
      <View style={{ width: s * 0.34, height: s * 0.34, backgroundColor: '#E8A93D', borderRadius: s * 0.17 }} />
    </View>
  );
}

export function TvarObrazek(props: { tvar: TvarDruh; velikost?: number; barva?: string }) {
  const s = props.velikost ?? 56;
  const barva = props.barva ?? '#2E7FB8';
  if (props.tvar === 'kruh') {
    return <View style={{ width: s, height: s, backgroundColor: barva, borderRadius: s / 2 }} />;
  }
  if (props.tvar === 'ctverec') {
    return <View style={{ width: s, height: s, backgroundColor: barva, borderRadius: 6 }} />;
  }
  if (props.tvar === 'obdelnik') {
    return <View style={{ width: s * 1.35, height: s * 0.72, backgroundColor: barva, borderRadius: 6 }} />;
  }
  return (
    <View style={{
      width: 0, height: 0,
      borderLeftWidth: s * 0.55, borderRightWidth: s * 0.55,
      borderBottomWidth: s * 0.95,
      borderLeftColor: 'transparent', borderRightColor: 'transparent',
      borderBottomColor: barva,
    }} />
  );
}

export function PocitaciVizual(props: {
  tokeny: Tokeny;
  vizual: Vizual;
  pocitaniPoJednom?: boolean;
  // Adaptivni meritko podle vysky displeje (mise bez rolovani).
  meritko?: number;
}) {
  if (props.vizual.typ === 'zadny') return null;
  if (props.vizual.typ !== 'skupiny' && props.vizual.typ !== 'tvary') {
    const kuchyne = VizualKuchyne({ tokeny: props.tokeny, vizual: props.vizual });
    if (kuchyne) return kuchyne;
    const vyprava = VizualVypravy({ tokeny: props.tokeny, vizual: props.vizual });
    if (vyprava) return vyprava;
    const dilna = VizualDilny({ tokeny: props.tokeny, vizual: props.vizual });
    return dilna ?? <VizualMestecka tokeny={props.tokeny} vizual={props.vizual} />;
  }
  if (props.vizual.typ === 'tvary') {
    return (
      <View style={{
        flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center',
        gap: Math.round(14 * (props.meritko ?? 1)), maxWidth: 360,
      }}>
        {props.vizual.tvary.map((tvar, i) => (
          <TvarObrazek key={i} tvar={tvar} velikost={Math.round(52 * (props.meritko ?? 1))} />
        ))}
      </View>
    );
  }
  const skupiny = props.vizual.skupiny;
  const celkem = skupiny.reduce((soucet, s) => soucet + s.pocet, 0);
  // Dve skupiny musi byt vzdy vedle sebe (vlevo/vpravo u porovnavani),
  // proto mensi predmety a zadne zalomeni skupin pod sebe.
  const viceSkupin = skupiny.length > 1;
  const hodneSkupin = skupiny.length > 2;
  const zakladniVelikost = skupiny.length > 4 ? 20
    : hodneSkupin ? (celkem > 24 ? 22 : 26)
    : viceSkupin ? (celkem > 24 ? 24 : celkem > 14 ? 30 : 36)
    : celkem > 20 ? 28 : celkem > 10 ? 36 : 50;
  const velikost = Math.max(16, Math.round(zakladniVelikost * (props.meritko ?? 1)));
  let poradi = 0;
  return (
    <View style={{
      flexDirection: 'row', flexWrap: skupiny.length === 2 ? 'nowrap' : 'wrap',
      justifyContent: 'center', alignItems: 'flex-start', gap: Math.round((viceSkupin ? 12 : 20) * (props.meritko ?? 1)),
    }}>
      {skupiny.map((skupina, gi) => (
        <View key={gi} style={{
          flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center',
          gap: 6,
          flex: hodneSkupin ? undefined : viceSkupin ? 1 : undefined,
          flexBasis: skupiny.length > 6 ? '30%'
            : skupiny.length > 4 ? '18%'
            : hodneSkupin ? '30%' : undefined,
          maxWidth: viceSkupin ? undefined : velikost * 5 + 24,
          borderWidth: 2, borderStyle: skupina.pocet === 0 ? 'dashed' : 'solid',
          borderColor: props.tokeny.okraj, borderRadius: 18, padding: Math.max(6, Math.round(10 * (props.meritko ?? 1))),
          minWidth: hodneSkupin ? velikost + 12 : velikost + 20, minHeight: velikost + 20,
          alignItems: 'center',
        }}>
          {Array.from({ length: skupina.pocet }, (_, i) => {
            const preskrtnuty = i >= skupina.pocet - (skupina.preskrtnuto ?? 0);
            if (!preskrtnuty) poradi += 1;
            const cislo = poradi;
            return (
              <View key={i} style={{ opacity: preskrtnuty ? 0.35 : 1 }}>
                <Predmet druh={skupina.predmet} velikost={velikost} jinaBarva={skupina.jinaBarva} />
                {preskrtnuty ? (
                  <Text style={{
                    position: 'absolute', alignSelf: 'center', top: velikost * 0.18,
                    fontSize: velikost * 0.6, fontWeight: '800', color: '#B3261E',
                  }}>✕</Text>
                ) : props.pocitaniPoJednom ? (
                  <View style={{
                    position: 'absolute', right: -2, top: -2,
                    backgroundColor: props.tokeny.primarni, borderRadius: 999,
                    minWidth: 20, height: 20, alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Text style={{ fontSize: 13, fontWeight: '800', color: props.tokeny.naPrimarni }}>
                      {cislo}
                    </Text>
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}
