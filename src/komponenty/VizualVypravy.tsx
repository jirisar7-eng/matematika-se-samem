import React from 'react';
import { Text, View } from 'react-native';
import type { Tokeny } from '../design/tokeny.ts';
import type { Vizual } from '../mise/typy.ts';

// Vizualy 4. tridy (Samova vyprava) kreslene kodem: velke cislo
// po radech, pisemne nasobeni a deleni, zlomkove pruhy, tabulka,
// sloupcovy graf, teplomer, uhly, primky, osova soumernost ve
// ctvercove siti a strany trojuhelnika. Pocet dilku/sloupcu/bunek
// a hodnoty vzdy presne podle zadani; vysledek se nekresli.

const MODRA = '#2E7FB8';
const ORANZOVA = '#E08A2E';
const ZELENA = '#3E9B4F';
const CERVENA = '#C6536B';

function VelkeCislo(props: { hodnota: number; tokeny: Tokeny }) {
  const cislice = String(props.hodnota).split('');
  const bunka = cislice.length > 7 ? 30 : cislice.length > 5 ? 40 : 54;
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, flexWrap: 'wrap' }}>
      {cislice.map((c, i) => {
        // Mezera mezi tisici: skupinu tri cislic zprava oddelime vic.
        const odKonce = cislice.length - i;
        return (
          <View key={i} style={{
            width: bunka, height: cislice.length > 7 ? 52 : 68, borderRadius: 10, alignItems: 'center',
            justifyContent: 'center', backgroundColor: props.tokeny.povrch,
            borderWidth: 2, borderColor: props.tokeny.okraj,
            marginLeft: odKonce % 3 === 0 && i > 0 ? 12 : 0,
          }}>
            <Text style={{ fontSize: cislice.length > 7 ? 22 : 36, fontWeight: '800', color: props.tokeny.text }}>{c}</Text>
          </View>
        );
      })}
    </View>
  );
}

function PisemneNasobeni(props: { a: number; b: number; tokeny: Tokeny }) {
  const sirka = Math.max(String(props.a).length, String(props.b).length);
  const bunka = sirka > 4 ? 40 : 46;
  const radek = (cislo: number, znamenko: string) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      <Text style={{
        width: 30, fontSize: 32, fontWeight: '800', color: props.tokeny.text, textAlign: 'center',
      }}>{znamenko}</Text>
      {String(cislo).padStart(sirka, ' ').split('').map((c, i) => (
        <View key={i} style={{
          width: bunka, height: 56, borderRadius: 8, alignItems: 'center', justifyContent: 'center',
          backgroundColor: props.tokeny.povrch, borderWidth: 2, borderColor: props.tokeny.okraj,
        }}>
          <Text style={{ fontSize: 32, fontWeight: '800', color: props.tokeny.text }}>{c.trim()}</Text>
        </View>
      ))}
    </View>
  );
  return (
    <View style={{ alignItems: 'center', gap: 8 }}>
      {radek(props.a, '')}
      {radek(props.b, '·')}
      <View style={{ flexDirection: 'row', gap: 5, alignItems: 'center' }}>
        <View style={{ width: 30 }} />
        <View style={{
          width: sirka * (bunka + 5) - 5, height: 5, borderRadius: 3, backgroundColor: props.tokeny.text,
        }} />
      </View>
      <View style={{ flexDirection: 'row', gap: 5, alignItems: 'center' }}>
        <View style={{ width: 30 }} />
        {Array.from({ length: sirka + 1 }, (_, i) => (
          <View key={i} style={{
            width: bunka, height: 56, borderRadius: 8, alignItems: 'center', justifyContent: 'center',
            borderWidth: 2, borderStyle: 'dashed', borderColor: MODRA,
          }}>
            <Text style={{ fontSize: 26, fontWeight: '800', color: MODRA }}>?</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function PisemneDeleni(props: { a: number; b: number; tokeny: Tokeny }) {
  return (
    <View style={{ alignItems: 'center', gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Text style={{ fontSize: 40, fontWeight: '800', color: props.tokeny.text }}>
          {props.a} : {props.b} =
        </Text>
        <View style={{
          minWidth: 92, height: 60, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
          borderWidth: 2, borderStyle: 'dashed', borderColor: MODRA, paddingHorizontal: 10,
        }}>
          <Text style={{ fontSize: 30, fontWeight: '800', color: MODRA }}>?</Text>
        </View>
      </View>
      {/* Sipky od delence: delime po castech zleva doprava. */}
      <View style={{ flexDirection: 'row', gap: 26 }}>
        {String(props.a).split('').map((_, i) => (
          <Text key={i} style={{ fontSize: 22, fontWeight: '800', color: ORANZOVA }}>↓</Text>
        ))}
      </View>
    </View>
  );
}

function Pruh(props: { citatel: number; jmenovatel: number; barva: string; tokeny: Tokeny }) {
  const dil = props.jmenovatel > 10 ? 26 : props.jmenovatel > 7 ? 34 : 44;
  return (
    <View style={{
      flexDirection: 'row', borderWidth: 3, borderColor: props.tokeny.text,
      borderRadius: 12, overflow: 'hidden',
    }}>
      {Array.from({ length: props.jmenovatel }, (_, i) => (
        <View key={i} style={{
          width: dil, height: 54,
          backgroundColor: i < props.citatel ? props.barva : props.tokeny.povrch,
          borderRightWidth: i + 1 < props.jmenovatel ? 2 : 0,
          borderRightColor: props.tokeny.text,
        }} />
      ))}
    </View>
  );
}

function Tabulka(props: { hodnoty: number[]; tokeny: Tokeny }) {
  return (
    <View style={{ alignItems: 'center', gap: 0 }}>
      <View style={{ flexDirection: 'row' }}>
        {props.hodnoty.map((_, i) => (
          <View key={i} style={{
            width: 64, height: 44, alignItems: 'center', justifyContent: 'center',
            backgroundColor: MODRA, borderWidth: 2, borderColor: props.tokeny.okraj,
          }}>
            <Text style={{ fontSize: 20, fontWeight: '800', color: '#FFFFFF' }}>{i + 1}.</Text>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row' }}>
        {props.hodnoty.map((h, i) => (
          <View key={i} style={{
            width: 64, height: 56, alignItems: 'center', justifyContent: 'center',
            backgroundColor: props.tokeny.povrch, borderWidth: 2, borderColor: props.tokeny.okraj,
          }}>
            {/* 0 = hledana hodnota (otaznik), skutecne hodnoty jsou kladne. */}
            <Text style={{ fontSize: 26, fontWeight: '800', color: props.tokeny.text }}>{h === 0 ? '?' : h}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function Graf(props: { hodnoty: number[]; tokeny: Tokeny }) {
  const max = Math.max(...props.hodnoty, 1);
  return (
    <View style={{ alignItems: 'center', gap: 6 }}>
      <View style={{
        flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center',
        gap: 18, height: 190, borderBottomWidth: 4, borderBottomColor: props.tokeny.text,
        paddingHorizontal: 14,
      }}>
        {props.hodnoty.map((h, i) => (
          <View key={i} style={{ alignItems: 'center', gap: 5 }}>
            <Text style={{ fontSize: 19, fontWeight: '800', color: props.tokeny.text }}>{h}</Text>
            <View style={{
              width: 46, height: Math.max(10, (h / max) * 140), borderRadius: 7,
              backgroundColor: [MODRA, ORANZOVA, ZELENA, CERVENA][i % 4],
              borderWidth: 2, borderColor: 'rgba(0,0,0,0.25)',
            }} />
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 18, paddingHorizontal: 14 }}>
        {props.hodnoty.map((_, i) => (
          <Text key={i} style={{
            width: 46, textAlign: 'center', fontSize: 17, fontWeight: '700', color: props.tokeny.text,
          }}>{i + 1}.</Text>
        ))}
      </View>
    </View>
  );
}

function Teplomer(props: {
  teplota: number; min: number; max: number; skrytPopisek?: boolean; tokeny: Tokeny;
}) {
  const hodnoty: number[] = [];
  for (let h = props.max; h >= props.min; h -= 2) hodnoty.push(h);
  const vyska = 220;
  const podil = (props.teplota - props.min) / (props.max - props.min);
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 14 }}>
      <View style={{ height: vyska, justifyContent: 'space-between', paddingVertical: 2 }}>
        {hodnoty.map((h) => (
          <Text key={h} style={{
            fontSize: 16, fontWeight: h === 0 ? '800' : '600',
            color: h === 0 ? CERVENA : props.tokeny.text, textAlign: 'right', minWidth: 38,
          }}>{h}°</Text>
        ))}
      </View>
      <View style={{
        width: 34, height: vyska, borderRadius: 17, borderWidth: 3,
        borderColor: props.tokeny.okraj, backgroundColor: props.tokeny.povrch,
        justifyContent: 'flex-end', overflow: 'hidden',
      }}>
        <View style={{
          width: '100%', height: Math.max(8, podil * vyska),
          backgroundColor: props.teplota < 0 ? MODRA : CERVENA,
        }} />
      </View>
      <View style={{ height: vyska, justifyContent: 'center' }}>
        {/* U cteni teploty popisek skryty: dite cte stupnici. */}
        <Text style={{ fontSize: 30, fontWeight: '800', color: props.tokeny.text }}>
          {props.skrytPopisek ? '? °C' : `${props.teplota} °C`}
        </Text>
      </View>
    </View>
  );
}

function Uhel(props: { stupne: number; barva: string; tokeny: Tokeny }) {
  // Dve ramena z jednoho vrcholu: vodorovne a otocen o uhel.
  const delka = 104;
  return (
    <View style={{ width: 128, height: 118 }}>
      <View style={{
        position: 'absolute', left: 12, top: 102, width: delka, height: 6,
        borderRadius: 3, backgroundColor: props.barva,
      }} />
      <View style={{
        position: 'absolute', left: 12, top: 102, width: delka, height: 6,
        borderRadius: 3, backgroundColor: props.barva,
        transformOrigin: '0% 50%',
        transform: [{ rotate: `${-props.stupne}deg` }],
      }} />
      <View style={{
        position: 'absolute', left: 6, top: 96, width: 18, height: 18,
        borderRadius: 9, backgroundColor: props.tokeny.text,
      }} />
      {props.stupne === 90 ? (
        <View style={{
          position: 'absolute', left: 12, top: 78, width: 24, height: 24,
          borderRightWidth: 3, borderTopWidth: 3, borderColor: ORANZOVA,
        }} />
      ) : null}
    </View>
  );
}

function Primky(props: { druh: 'rovnobezky' | 'kolmice' | 'ruzne'; tokeny: Tokeny }) {
  const cara = (styl: object) => (
    <View style={{
      position: 'absolute', width: 210, height: 7, borderRadius: 4,
      backgroundColor: MODRA, ...styl,
    }} />
  );
  return (
    <View style={{ width: 240, height: 170, alignSelf: 'center' }}>
      {props.druh === 'rovnobezky' ? (
        <>
          {cara({ left: 15, top: 42, transform: [{ rotate: '-14deg' }] })}
          {cara({ left: 15, top: 112, transform: [{ rotate: '-14deg' }] })}
        </>
      ) : props.druh === 'kolmice' ? (
        <>
          {cara({ left: 15, top: 82 })}
          {cara({
            left: 15, top: 82, backgroundColor: ORANZOVA,
            transform: [{ rotate: '90deg' }],
          })}
          <View style={{
            position: 'absolute', left: 120, top: 58, width: 24, height: 24,
            borderRightWidth: 3, borderTopWidth: 3, borderColor: ZELENA,
          }} />
        </>
      ) : (
        <>
          {cara({ left: 15, top: 82 })}
          {cara({
            left: 15, top: 82, backgroundColor: ORANZOVA,
            transform: [{ rotate: '38deg' }],
          })}
        </>
      )}
    </View>
  );
}

function Soumernost(props: {
  sirka: number; vyska: number; bunky: Array<[number, number]>; tokeny: Tokeny;
}) {
  const bunka = props.sirka > 8 ? 34 : 42;
  const vybarvene = new Set(props.bunky.map(([x, y]) => `${x},${y}`));
  return (
    <View style={{ alignSelf: 'center', borderWidth: 3, borderColor: props.tokeny.okraj, borderRadius: 8, overflow: 'hidden' }}>
      {Array.from({ length: props.vyska }, (_, y) => (
        <View key={y} style={{ flexDirection: 'row' }}>
          {Array.from({ length: props.sirka }, (_, x) => (
            <View key={x} style={{
              width: bunka, height: bunka, borderWidth: 1, borderColor: props.tokeny.okraj,
              backgroundColor: vybarvene.has(`${x},${y}`) ? MODRA : props.tokeny.povrch,
              borderLeftWidth: x === props.sirka / 2 ? 5 : 1,
              borderLeftColor: x === props.sirka / 2 ? CERVENA : props.tokeny.okraj,
            }} />
          ))}
        </View>
      ))}
    </View>
  );
}

function TrojuhelnikStrany(props: {
  strany: [number, number, number]; skrytaStrana?: number; tokeny: Tokeny;
}) {
  const max = Math.max(...props.strany);
  const barvy = [MODRA, ORANZOVA, ZELENA];
  return (
    <View style={{ gap: 14, alignItems: 'flex-start', alignSelf: 'center' }}>
      {props.strany.map((s, i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{
            width: 40 + (s / max) * 180, height: 9, borderRadius: 5, backgroundColor: barvy[i],
          }} />
          {/* Hledana strana bez popisku hodnoty, jen otaznik. */}
          <Text style={{ fontSize: 21, fontWeight: '800', color: props.tokeny.text }}>
            {i === props.skrytaStrana ? '? cm' : `${s} cm`}
          </Text>
        </View>
      ))}
    </View>
  );
}

export function VizualVypravy(props: { tokeny: Tokeny; vizual: Vizual }): React.ReactNode {
  const { vizual, tokeny } = props;
  switch (vizual.typ) {
    case 'velkeCislo':
      return <VelkeCislo hodnota={vizual.hodnota} tokeny={tokeny} />;
    case 'pisemneNasobeni':
      return <PisemneNasobeni a={vizual.a} b={vizual.b} tokeny={tokeny} />;
    case 'pisemneDeleni':
      return <PisemneDeleni a={vizual.a} b={vizual.b} tokeny={tokeny} />;
    case 'zlomkyDva':
      return (
        <View style={{ gap: 16, alignItems: 'center' }}>
          <Pruh citatel={vizual.a} jmenovatel={vizual.b} barva={ORANZOVA} tokeny={tokeny} />
          <Pruh citatel={vizual.c} jmenovatel={vizual.d} barva={MODRA} tokeny={tokeny} />
        </View>
      );
    case 'tabulka':
      return <Tabulka hodnoty={vizual.hodnoty} tokeny={tokeny} />;
    case 'graf':
      return <Graf hodnoty={vizual.hodnoty} tokeny={tokeny} />;
    case 'teplomer':
      return (
        <Teplomer teplota={vizual.teplota} min={vizual.min} max={vizual.max}
          skrytPopisek={vizual.skrytPopisek} tokeny={tokeny} />
      );
    case 'uhly':
      return (
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 18, flexWrap: 'wrap' }}>
          {vizual.uhly.map((u, i) => (
            <Uhel key={i} stupne={u} barva={i % 2 === 0 ? MODRA : ORANZOVA} tokeny={tokeny} />
          ))}
        </View>
      );
    case 'primky':
      return <Primky druh={vizual.druh} tokeny={tokeny} />;
    case 'soumernost':
      return <Soumernost sirka={vizual.sirka} vyska={vizual.vyska} bunky={vizual.bunky} tokeny={tokeny} />;
    case 'rimske':
      return (
        <View style={{
          alignSelf: 'center', paddingHorizontal: 34, paddingVertical: 18,
          borderRadius: 16, borderWidth: 3, borderColor: MODRA,
          backgroundColor: tokeny.povrch,
        }}>
          <Text style={{ fontSize: 48, fontWeight: '800', color: tokeny.text, letterSpacing: 3 }}>
            {vizual.zapis}
          </Text>
        </View>
      );
    case 'trojuhelnikStrany':
      return (
        <TrojuhelnikStrany strany={vizual.strany}
          skrytaStrana={vizual.skrytaStrana} tokeny={tokeny} />
      );
    default:
      return null;
  }
}
