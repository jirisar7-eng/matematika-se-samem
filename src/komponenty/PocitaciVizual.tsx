import React from 'react';
import { Image, Text, View } from 'react-native';
import type { Tokeny } from '../design/tokeny.ts';
import type { PredmetDruh, TvarDruh, Vizual } from '../mise/typy.ts';
import { VizualMestecka } from './VizualMestecka.tsx';
import { VizualDilny } from './VizualDilny.tsx';
import { VizualVypravy } from './VizualVypravy.tsx';
import { VizualKuchyne } from './VizualKuchyne.tsx';
import { POCITACI_ASSETY } from './pocitaciAssety.ts';

// Pocitaci vizual kresleny kodem: pocet vykreslenych kusu vzdy
// presne odpovida zadani ulohy (zadny obrazek s cizim poctem).
// Preskrtnute kusy (ubirani) zustavaji videt, jen ztlumene s krizkem.
// pocitaniPoJednom prida cisla 1, 2, 3... jako jinou cestu po chybe.

// Predmet = jeden vygenerovany asset ve stylu Sama; pocet kusu
// ridi kod presne podle zadani. Druha skupina (jinaBarva) ma
// barevny krouzek na pozadi, aby casti sly odlisit.
const PREDMET_ASSET: Record<PredmetDruh, string> = {
  jablko: 'jablko', houba: 'houba', list: 'list', siska: 'siska',
  zalud: 'zalud', kvet: 'kvet', rohlik: 'rohlik', balonek: 'balonek',
  kostka: 'kostka', mince: 'mince-zlata', auticko: 'auticko',
  kniha: 'kniha', sroubek: 'sroubek', prkno: 'prkno', hrebik: 'hrebik',
};

function Predmet(props: { druh: PredmetDruh; velikost: number; jinaBarva?: boolean }) {
  const s = props.velikost;
  return (
    <View style={{
      width: s, height: s, alignItems: 'center', justifyContent: 'center',
      borderRadius: s / 2,
      backgroundColor: props.jinaBarva ? 'rgba(62,155,79,0.18)' : 'transparent',
    }}>
      <Image
        source={POCITACI_ASSETY[PREDMET_ASSET[props.druh]]}
        style={{ width: s * 0.94, height: s * 0.94 }}
        resizeMode="contain"
      />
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
