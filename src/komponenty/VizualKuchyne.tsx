import React from 'react';
import { Text, View } from 'react-native';
import type { Tokeny } from '../design/tokeny.ts';
import type { Vizual } from '../mise/typy.ts';

// Vizualy 5. tridy (Samova kuchyne a laborator) kreslene kodem:
// desetinne ctverce (desetiny jako pruhy, setiny jako mrizka 10x10),
// desetinna osa, carovy graf, souradnicova sit, kruh a kruznice,
// sit kvadru a trojuhelnik s uhly. Pocet dilku/bodu/bunek a hodnoty
// vzdy presne podle zadani; vysledek se nekresli (hledany uhel
// je otaznik, hledany bod v siti je videt, protoze se cte).

const RUZOVA = '#C6536B';
const MODRA = '#2E7FB8';
const ORANZOVA = '#E08A2E';
const ZELENA = '#3E9B4F';

function CeleCtverce(props: { pocet: number; barva: string; tokeny: Tokeny }) {
  if (props.pocet <= 0) return null;
  return (
    <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
      {Array.from({ length: props.pocet }, (_, i) => (
        <View key={i} style={{
          width: 58, height: 58, borderRadius: 10, backgroundColor: props.barva,
          borderWidth: 3, borderColor: props.tokeny.text,
          alignItems: 'center', justifyContent: 'center',
        }}>
          <Text style={{ fontSize: 22, fontWeight: '800', color: '#FFFFFF' }}>1</Text>
        </View>
      ))}
    </View>
  );
}

// Jeden celek rozdeleny na desetiny (10 pruhu) nebo setiny (10x10).
function DilCtverec(props: {
  vybarvenoSetin: number; mista: 1 | 2; barva: string; tokeny: Tokeny;
}) {
  const { vybarvenoSetin, mista, barva, tokeny } = props;
  if (mista === 1) {
    const desetiny = Math.round(vybarvenoSetin / 10);
    return (
      <View style={{
        flexDirection: 'row', borderWidth: 3, borderColor: tokeny.text,
        borderRadius: 10, overflow: 'hidden',
      }}>
        {Array.from({ length: 10 }, (_, i) => (
          <View key={i} style={{
            width: 24, height: 58,
            backgroundColor: i < desetiny ? barva : tokeny.povrch,
            borderRightWidth: i + 1 < 10 ? 2 : 0, borderRightColor: tokeny.text,
          }} />
        ))}
      </View>
    );
  }
  return (
    <View style={{
      borderWidth: 3, borderColor: tokeny.text, borderRadius: 10, overflow: 'hidden',
    }}>
      {Array.from({ length: 10 }, (_, y) => (
        <View key={y} style={{ flexDirection: 'row' }}>
          {Array.from({ length: 10 }, (_, x) => {
            const index = y * 10 + x;
            return (
              <View key={x} style={{
                width: 15, height: 15,
                backgroundColor: index < vybarvenoSetin ? barva : tokeny.povrch,
                borderRightWidth: x + 1 < 10 ? 1 : 0,
                borderBottomWidth: y + 1 < 10 ? 1 : 0,
                borderColor: tokeny.okraj,
              }} />
            );
          })}
        </View>
      ))}
    </View>
  );
}

function Desetinne(props: {
  setiny: number; mista: 1 | 2; barva: string; tokeny: Tokeny;
}) {
  const cele = Math.floor(props.setiny / 100);
  const zbytek = props.setiny % 100;
  return (
    <View style={{ alignItems: 'center', gap: 10 }}>
      <CeleCtverce pocet={cele} barva={props.barva} tokeny={props.tokeny} />
      {zbytek > 0 || cele === 0 ? (
        <DilCtverec vybarvenoSetin={zbytek} mista={props.mista}
          barva={props.barva} tokeny={props.tokeny} />
      ) : null}
    </View>
  );
}

function DesetinneOsa(props: {
  minSetiny: number; maxSetiny: number; hodnotaSetiny: number; tokeny: Tokeny;
}) {
  const { minSetiny, maxSetiny, hodnotaSetiny, tokeny } = props;
  const sirka = 300;
  const podil = (hodnotaSetiny - minSetiny) / (maxSetiny - minSetiny);
  const znacky = Array.from({ length: 11 }, (_, i) => minSetiny + i * 10);
  const popis = (setiny: number) => (setiny / 100).toFixed(1).replace('.', ',');
  return (
    <View style={{ alignSelf: 'center', width: sirka + 24, paddingTop: 34 }}>
      <View style={{
        position: 'absolute', top: 0, left: 12 + podil * sirka - 17,
        width: 34, height: 34, borderRadius: 17, backgroundColor: RUZOVA,
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 3, borderColor: tokeny.text,
      }}>
        <Text style={{ fontSize: 17, fontWeight: '800', color: '#FFFFFF' }}>?</Text>
      </View>
      <View style={{
        marginLeft: 12, width: sirka, height: 6, borderRadius: 3,
        backgroundColor: tokeny.text,
      }} />
      <View style={{ marginLeft: 12, width: sirka, flexDirection: 'row', justifyContent: 'space-between' }}>
        {znacky.map((z) => (
          <View key={z} style={{ width: 3, height: z % 50 === 0 ? 18 : 11, backgroundColor: tokeny.text }} />
        ))}
      </View>
      <View style={{
        marginLeft: 0, width: sirka + 24, flexDirection: 'row',
        justifyContent: 'space-between', marginTop: 4,
      }}>
        <Text style={{ fontSize: 17, fontWeight: '800', color: tokeny.text }}>
          {popis(minSetiny)}
        </Text>
        <Text style={{ fontSize: 17, fontWeight: '800', color: tokeny.text }}>
          {popis(minSetiny + 50)}
        </Text>
        <Text style={{ fontSize: 17, fontWeight: '800', color: tokeny.text }}>
          {popis(maxSetiny)}
        </Text>
      </View>
    </View>
  );
}

function CarovyGraf(props: { hodnoty: number[]; tokeny: Tokeny }) {
  const { hodnoty, tokeny } = props;
  const sirka = 300;
  const vyska = 180;
  const max = Math.max(...hodnoty, 1);
  const body = hodnoty.map((h, i) => ({
    x: 24 + (i * (sirka - 48)) / Math.max(1, hodnoty.length - 1),
    y: 18 + (1 - h / max) * (vyska - 52),
    h,
  }));
  return (
    <View style={{ alignSelf: 'center', width: sirka, height: vyska + 30 }}>
      <View style={{
        position: 'absolute', left: 12, top: 8, width: 4, height: vyska - 8,
        backgroundColor: tokeny.text, borderRadius: 2,
      }} />
      <View style={{
        position: 'absolute', left: 12, top: vyska, width: sirka - 20, height: 4,
        backgroundColor: tokeny.text, borderRadius: 2,
      }} />
      {body.slice(1).map((bod, i) => {
        const pred = body[i];
        const dx = bod.x - pred.x;
        const dy = bod.y - pred.y;
        const delka = Math.hypot(dx, dy);
        const uhel = (Math.atan2(dy, dx) * 180) / Math.PI;
        return (
          <View key={i} style={{
            position: 'absolute', left: pred.x, top: pred.y - 3,
            width: delka, height: 6, borderRadius: 3, backgroundColor: MODRA,
            transformOrigin: '0% 50%',
            transform: [{ rotate: `${uhel}deg` }],
          }} />
        );
      })}
      {body.map((bod, i) => (
        <View key={i}>
          <View style={{
            position: 'absolute', left: bod.x - 10, top: bod.y - 10,
            width: 20, height: 20, borderRadius: 10, backgroundColor: RUZOVA,
            borderWidth: 3, borderColor: tokeny.text,
          }} />
          <Text style={{
            position: 'absolute', left: bod.x - 20, top: bod.y - 40, width: 40,
            textAlign: 'center', fontSize: 18, fontWeight: '800', color: tokeny.text,
          }}>{bod.h}</Text>
          <Text style={{
            position: 'absolute', left: bod.x - 20, top: vyska + 8, width: 40,
            textAlign: 'center', fontSize: 16, fontWeight: '700', color: tokeny.text,
          }}>{i + 1}.</Text>
        </View>
      ))}
    </View>
  );
}

function Souradnice(props: {
  sirka: number; vyska: number; x: number; y: number; tokeny: Tokeny;
}) {
  const bunka = 44;
  const { sirka, vyska, x, y, tokeny } = props;
  return (
    <View style={{ alignSelf: 'center', flexDirection: 'row', gap: 6 }}>
      <View style={{ justifyContent: 'space-between', paddingVertical: 0 }}>
        {Array.from({ length: vyska + 1 }, (_, i) => (
          <Text key={i} style={{
            height: bunka, lineHeight: bunka, fontSize: 16, fontWeight: '700',
            color: tokeny.text, textAlign: 'right', minWidth: 22,
          }}>{vyska - i}</Text>
        ))}
      </View>
      <View>
        <View style={{
          width: sirka * bunka, height: vyska * bunka,
          borderLeftWidth: 4, borderBottomWidth: 4, borderColor: tokeny.text,
          backgroundColor: tokeny.povrch,
        }}>
          {Array.from({ length: vyska }, (_, radek) => (
            <View key={radek} style={{ flexDirection: 'row' }}>
              {Array.from({ length: sirka }, (_, sloupec) => (
                <View key={sloupec} style={{
                  width: bunka, height: bunka, borderWidth: 1, borderColor: tokeny.okraj,
                }} />
              ))}
            </View>
          ))}
          <View style={{
            position: 'absolute',
            left: x * bunka - 13, bottom: y * bunka - 13,
            width: 26, height: 26, borderRadius: 13, backgroundColor: RUZOVA,
            borderWidth: 3, borderColor: tokeny.text,
          }} />
        </View>
        <View style={{ flexDirection: 'row' }}>
          {Array.from({ length: sirka + 1 }, (_, i) => (
            <Text key={i} style={{
              width: bunka, marginLeft: i === 0 ? -bunka / 2 : -0,
              fontSize: 16, fontWeight: '700', color: tokeny.text, textAlign: 'center',
            }}>{i}</Text>
          ))}
        </View>
      </View>
    </View>
  );
}

function Kruh(props: {
  polomer: number; druh: 'kruh' | 'kruznice'; skrytPopisek?: boolean; tokeny: Tokeny;
}) {
  const prumerPx = 190;
  const { polomer, druh, skrytPopisek, tokeny } = props;
  return (
    <View style={{ alignSelf: 'center', width: prumerPx + 40, height: prumerPx + 16 }}>
      <View style={{
        position: 'absolute', left: 20, top: 8, width: prumerPx, height: prumerPx,
        borderRadius: prumerPx / 2,
        backgroundColor: druh === 'kruh' ? '#F6CBD5' : 'transparent',
        borderWidth: 5, borderColor: RUZOVA,
      }} />
      <View style={{
        position: 'absolute', left: 20 + prumerPx / 2, top: 8 + prumerPx / 2 - 3,
        width: prumerPx / 2, height: 6, borderRadius: 3, backgroundColor: MODRA,
      }} />
      <View style={{
        position: 'absolute', left: 20 + prumerPx / 2 - 9, top: 8 + prumerPx / 2 - 9,
        width: 18, height: 18, borderRadius: 9, backgroundColor: tokeny.text,
      }} />
      {/* Hledany polomer bez popisku hodnoty, jen otaznik. */}
      <Text style={{
        position: 'absolute', left: 20 + prumerPx / 2 + 8, top: 8 + prumerPx / 2 - 34,
        fontSize: 20, fontWeight: '800', color: MODRA,
      }}>{skrytPopisek ? '? cm' : `${polomer} cm`}</Text>
    </View>
  );
}

function KvadrSit(props: { a: number; b: number; c: number; tokeny: Tokeny }) {
  const { a, b, c, tokeny } = props;
  const meritko = Math.min(24, 300 / (2 * a + 2 * b));
  const stena = (sirkaCm: number, vyskaCm: number, barva: string, popis: string) => (
    <View style={{
      width: sirkaCm * meritko, height: vyskaCm * meritko,
      backgroundColor: barva, borderWidth: 2, borderColor: tokeny.text,
      alignItems: 'center', justifyContent: 'center',
    }}>
      <Text style={{ fontSize: 14, fontWeight: '800', color: tokeny.text }}>{popis}</Text>
    </View>
  );
  // Sit: radek ctyr sten (a x c, b x c, a x c, b x c) a viko/dno a x b.
  return (
    <View style={{ alignSelf: 'center', gap: 0 }}>
      <View style={{ flexDirection: 'row', marginLeft: b * meritko }}>
        {stena(a, b, '#F6CBD5', `${a}×${b}`)}
      </View>
      <View style={{ flexDirection: 'row' }}>
        {stena(b, c, '#BFD9EC', `${b}×${c}`)}
        {stena(a, c, '#FBE3B9', `${a}×${c}`)}
        {stena(b, c, '#BFD9EC', `${b}×${c}`)}
        {stena(a, c, '#FBE3B9', `${a}×${c}`)}
      </View>
      <View style={{ flexDirection: 'row', marginLeft: b * meritko }}>
        {stena(a, b, '#F6CBD5', `${a}×${b}`)}
      </View>
    </View>
  );
}

function TrojuhelnikUhly(props: { uhly: [number, number, number]; tokeny: Tokeny }) {
  const { uhly, tokeny } = props;
  const popis = (u: number) => (u === 0 ? '?' : `${u}°`);
  // Kresba podle skutecnych uhlu: hledany uhel (0) se dopocita
  // do 180, aby tvar odpovidal popiskum (pravouhly vypada pravouhle).
  const a = uhly[0] || 180 - uhly[1] - uhly[2];
  const b = uhly[1] || 180 - uhly[0] - uhly[2];
  const rad = (stupne: number) => (stupne * Math.PI) / 180;
  let zakladna = 220;
  let t = (zakladna * Math.sin(rad(b))) / Math.sin(rad(a + b));
  let vyska = t * Math.sin(rad(a));
  if (vyska > 148) {
    zakladna = Math.round(zakladna * (148 / vyska));
    t = (zakladna * Math.sin(rad(b))) / Math.sin(rad(a + b));
    vyska = t * Math.sin(rad(a));
  }
  const ax = 140 - zakladna / 2;
  const bx = 140 + zakladna / 2;
  const cx = ax + t * Math.cos(rad(a));
  const cy = 180 - vyska;
  const strana = (x: number, y: number, delka: number, uhel: number, barva: string) => (
    <View style={{
      position: 'absolute', left: x, top: y, width: delka, height: 7,
      borderRadius: 4, backgroundColor: barva,
      transformOrigin: '0% 50%',
      transform: [{ rotate: `${uhel}deg` }],
    }} />
  );
  const delkaBC = Math.hypot(bx - cx, 180 - cy);
  const uhelBC = (Math.atan2(180 - cy, bx - cx) * 180) / Math.PI;
  return (
    <View style={{ alignSelf: 'center', width: 280, height: 210 }}>
      {strana(ax, 180, zakladna, 0, MODRA)}
      {strana(ax, 180, t, -a, ORANZOVA)}
      {strana(cx, cy, delkaBC, uhelBC, ZELENA)}
      <Text style={{
        position: 'absolute', left: ax + 14, top: 142, fontSize: 21, fontWeight: '800', color: tokeny.text,
      }}>{popis(uhly[0])}</Text>
      <Text style={{
        position: 'absolute', left: bx - 54, top: 142, fontSize: 21, fontWeight: '800', color: tokeny.text,
      }}>{popis(uhly[1])}</Text>
      <Text style={{
        position: 'absolute', left: cx - 18, top: cy + 12, fontSize: 21, fontWeight: '800', color: tokeny.text,
      }}>{popis(uhly[2])}</Text>
    </View>
  );
}

export function VizualKuchyne(props: { tokeny: Tokeny; vizual: Vizual }): React.ReactNode {
  const { vizual, tokeny } = props;
  switch (vizual.typ) {
    case 'desetinne':
      return <Desetinne setiny={vizual.setiny} mista={vizual.mista} barva={RUZOVA} tokeny={tokeny} />;
    case 'desetinneDva':
      return (
        <View style={{ gap: 18, alignItems: 'center' }}>
          <Desetinne setiny={vizual.aSetiny} mista={vizual.mista} barva={ORANZOVA} tokeny={tokeny} />
          <Desetinne setiny={vizual.bSetiny} mista={vizual.mista} barva={MODRA} tokeny={tokeny} />
        </View>
      );
    case 'desetinneOsa':
      return (
        <DesetinneOsa minSetiny={vizual.minSetiny} maxSetiny={vizual.maxSetiny}
          hodnotaSetiny={vizual.hodnotaSetiny} tokeny={tokeny} />
      );
    case 'carovyGraf':
      return <CarovyGraf hodnoty={vizual.hodnoty} tokeny={tokeny} />;
    case 'souradnice':
      return (
        <Souradnice sirka={vizual.sirka} vyska={vizual.vyska}
          x={vizual.x} y={vizual.y} tokeny={tokeny} />
      );
    case 'kruh':
      return (
        <Kruh polomer={vizual.polomer} druh={vizual.druh}
          skrytPopisek={vizual.skrytPopisek} tokeny={tokeny} />
      );
    case 'kvadrSit':
      return <KvadrSit a={vizual.a} b={vizual.b} c={vizual.c} tokeny={tokeny} />;
    case 'trojuhelnikUhly':
      return <TrojuhelnikUhly uhly={vizual.uhly} tokeny={tokeny} />;
    default:
      return null;
  }
}
