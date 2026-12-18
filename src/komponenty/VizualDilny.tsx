import React from 'react';
import { Text, View } from 'react-native';
import type { Tokeny } from '../design/tokeny.ts';
import type { Vizual } from '../mise/typy.ts';

// Vizualy 3. tridy (Samova dilna) kreslene kodem: stovkove desky,
// pisemne pocitani pod sebou, obvod, plocha ve ctvercove siti
// a kalendar. Pocet kusu/stran/dnu vzdy presne podle zadani.

const FIALOVA = '#7A5FBF';
const MODRA = '#2E7FB8';
const ORANZOVA = '#E08A2E';
const ZELENA = '#3E9B4F';

function Stovky(props: {
  tisice: number; stovky: number; desitky: number; jednotky: number; tokeny: Tokeny;
}) {
  const deska = (barva: string, popis: string, i: number) => (
    <View key={`${popis}-${i}`} style={{
      width: 62, height: 62, borderRadius: 10, backgroundColor: barva,
      borderWidth: 2, borderColor: 'rgba(0,0,0,0.25)',
      alignItems: 'center', justifyContent: 'center',
    }}>
      <Text style={{ fontSize: 17, fontWeight: '800', color: '#FFFFFF' }}>{popis}</Text>
    </View>
  );
  return (
    <View style={{ gap: 12, alignItems: 'center' }}>
      {props.tisice > 0 ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
          {Array.from({ length: props.tisice }, (_, i) => deska(FIALOVA, '1000', i))}
        </View>
      ) : null}
      {props.stovky > 0 ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, maxWidth: 360 }}>
          {Array.from({ length: props.stovky }, (_, i) => deska(MODRA, '100', i))}
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, alignItems: 'center' }}>
        {Array.from({ length: props.desitky }, (_, i) => (
          <View key={`d${i}`} style={{
            flexDirection: 'row', gap: 2, padding: 4, borderWidth: 2,
            borderColor: props.tokeny.okraj, borderRadius: 8,
          }}>
            {Array.from({ length: 10 }, (_, j) => (
              <View key={j} style={{ width: 6, height: 26, backgroundColor: ZELENA, borderRadius: 3 }} />
            ))}
          </View>
        ))}
        {props.jednotky > 0 ? (
          <View style={{
            flexDirection: 'row', flexWrap: 'wrap', gap: 5, padding: 6, maxWidth: 100,
            borderWidth: 2, borderStyle: 'dashed', borderColor: props.tokeny.okraj,
            borderRadius: 8, alignItems: 'center',
          }}>
            {Array.from({ length: props.jednotky }, (_, j) => (
              <View key={j} style={{ width: 15, height: 15, borderRadius: 8, backgroundColor: ORANZOVA }} />
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

function Pisemne(props: { a: number; b: number; operace: 'plus' | 'minus'; tokeny: Tokeny }) {
  // Policka '?' podle delky vysledku: pri prenosu je vysledek
  // o cislici delsi nez delsi scitanec (napr. 95 + 7 = 102),
  // pri odcitani muze byt kratsi. Sirka sloupcu pokryje vse.
  const vysledek = props.operace === 'plus' ? props.a + props.b : props.a - props.b;
  const delkaVysledku = String(Math.abs(vysledek)).length;
  const sirka = Math.max(
    String(props.a).length, String(props.b).length, delkaVysledku,
  );
  const bunka = sirka > 5 ? 38 : sirka > 4 ? 42 : 44;
  const pismo = sirka > 4 ? 27 : 34;
  const radek = (cislo: number, znamenko: string) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Text style={{
        width: 34, fontSize: 34, fontWeight: '800', color: props.tokeny.text, textAlign: 'center',
      }}>{znamenko}</Text>
      {String(cislo).padStart(sirka, ' ').split('').map((c, i) => (
        <View key={i} style={{
          width: bunka, height: 56, borderRadius: 8, alignItems: 'center', justifyContent: 'center',
          backgroundColor: props.tokeny.povrch, borderWidth: 2, borderColor: props.tokeny.okraj,
        }}>
          <Text style={{ fontSize: pismo, fontWeight: '800', color: props.tokeny.text }}>{c.trim()}</Text>
        </View>
      ))}
    </View>
  );
  return (
    <View style={{ alignItems: 'center', gap: 8 }}>
      {radek(props.a, '')}
      {radek(props.b, props.operace === 'plus' ? '+' : '−')}
      <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
        <View style={{ width: 34 }} />
        <View style={{
          width: sirka * (bunka + 6) - 6, height: 5, borderRadius: 3, backgroundColor: props.tokeny.text,
        }} />
      </View>
      <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
        <View style={{ width: 34 }} />
        {Array.from({ length: sirka - delkaVysledku }, (_, i) => (
          <View key={`mezera-${i}`} style={{ width: bunka, height: 56 }} />
        ))}
        {Array.from({ length: delkaVysledku }, (_, i) => (
          <View key={i} style={{
            width: bunka, height: 56, borderRadius: 8, alignItems: 'center', justifyContent: 'center',
            borderWidth: 2, borderStyle: 'dashed', borderColor: FIALOVA,
          }}>
            <Text style={{ fontSize: 28, fontWeight: '800', color: FIALOVA }}>?</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function Obvod(props: { sirka: number; vyska: number; jednotka?: string; tokeny: Tokeny }) {
  const j = props.jednotka ?? 'cm';
  const max = Math.max(props.sirka, props.vyska);
  const w = 90 + (props.sirka / max) * 190;
  const h = 60 + (props.vyska / max) * 120;
  const popis = (text: string) => (
    <Text style={{ fontSize: 18, fontWeight: '800', color: props.tokeny.text }}>{text}</Text>
  );
  return (
    <View style={{ alignItems: 'center', gap: 6 }}>
      {popis(`${props.sirka} ${j}`)}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        {popis(`${props.vyska} ${j}`)}
        <View style={{
          width: w, height: h, borderWidth: 6, borderColor: FIALOVA, borderRadius: 8,
          backgroundColor: '#EFEAFB',
        }} />
        {popis(`${props.vyska} ${j}`)}
      </View>
      {popis(`${props.sirka} ${j}`)}
    </View>
  );
}

function Plocha(props: { sirka: number; vyska: number; tokeny: Tokeny }) {
  const bunka = props.sirka > 7 ? 34 : props.sirka > 5 ? 40 : 46;
  return (
    <View style={{
      alignSelf: 'center', borderWidth: 3, borderColor: FIALOVA,
      borderRadius: 8, overflow: 'hidden',
    }}>
      {Array.from({ length: props.vyska }, (_, r) => (
        <View key={r} style={{ flexDirection: 'row' }}>
          {Array.from({ length: props.sirka }, (_, s) => (
            <View key={s} style={{
              width: bunka, height: bunka, borderWidth: 1,
              borderColor: props.tokeny.okraj,
              backgroundColor: (r + s) % 2 === 0 ? '#EFEAFB' : props.tokeny.povrch,
            }} />
          ))}
        </View>
      ))}
    </View>
  );
}

function Kalendar(props: { celkem: number; zvyrazneno: number; tokeny: Tokeny }) {
  return (
    <View style={{
      flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center',
      gap: 6, maxWidth: 7 * 48,
    }}>
      {Array.from({ length: props.celkem }, (_, i) => (
        <View key={i} style={{
          width: 42, height: 42, borderRadius: 9, alignItems: 'center', justifyContent: 'center',
          backgroundColor: i < props.zvyrazneno ? ORANZOVA : props.tokeny.povrch,
          borderWidth: 2, borderColor: props.tokeny.okraj,
        }}>
          <Text style={{
            fontSize: 17, fontWeight: '800',
            color: i < props.zvyrazneno ? '#FFFFFF' : props.tokeny.text,
          }}>{i + 1}</Text>
        </View>
      ))}
    </View>
  );
}

export function VizualDilny(props: { tokeny: Tokeny; vizual: Vizual }): React.ReactNode {
  const { vizual, tokeny } = props;
  switch (vizual.typ) {
    case 'stovky':
      return <Stovky tisice={vizual.tisice ?? 0} stovky={vizual.stovky}
        desitky={vizual.desitky} jednotky={vizual.jednotky} tokeny={tokeny} />;
    case 'pisemne':
      return <Pisemne a={vizual.a} b={vizual.b} operace={vizual.operace} tokeny={tokeny} />;
    case 'obvod':
      return <Obvod sirka={vizual.sirka} vyska={vizual.vyska} jednotka={vizual.jednotka} tokeny={tokeny} />;
    case 'plocha':
      return <Plocha sirka={vizual.sirka} vyska={vizual.vyska} tokeny={tokeny} />;
    case 'kalendar':
      return <Kalendar celkem={vizual.celkem} zvyrazneno={vizual.zvyrazneno} tokeny={tokeny} />;
    default:
      return null;
  }
}
