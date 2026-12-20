import React from 'react';
import { Image, Text, View } from 'react-native';
import type { Tokeny } from '../design/tokeny.ts';
import type { CaraDruh, TelesoDruh, Vizual } from '../mise/typy.ts';
import { POCITACI_ASSETY } from './pocitaciAssety.ts';

// Vizualy 2. tridy kreslene kodem: desitky, osa, stavby z krychli,
// cary, hodiny, usecky, ctvercova sit, mince, cast celku a telesa.
// Pocet kusu vzdy presne odpovida zadani (inventura v testech).

const AKCENT = '#E08A2E';
const MODRA = '#2E7FB8';
const ZELENA = '#3E9B4F';

export function CaraObrazek(props: { cara: CaraDruh; sirka?: number; barva?: string }) {
  const w = props.sirka ?? 110;
  const barva = props.barva ?? MODRA;
  const cara = { height: 5, backgroundColor: barva, borderRadius: 3 };
  if (props.cara === 'prima') {
    return (
      <View style={{ width: w, height: 44, justifyContent: 'center' }}>
        <View style={{ ...cara, transform: [{ rotate: '-18deg' }] }} />
      </View>
    );
  }
  if (props.cara === 'usecka') {
    return (
      <View style={{ width: w, height: 44, justifyContent: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: '#B3261E' }} />
          <View style={{ ...cara, flex: 1 }} />
          <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: '#B3261E' }} />
        </View>
      </View>
    );
  }
  if (props.cara === 'poloprima') {
    return (
      <View style={{ width: w, height: 44, justifyContent: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: '#B3261E' }} />
          <View style={{ ...cara, flex: 1 }} />
          <Text style={{ fontSize: 22, fontWeight: '800', color: barva }}>›</Text>
        </View>
      </View>
    );
  }
  if (props.cara === 'lomena') {
    // Dve rovne casti spojene v rohu uprostred (zadna mezera).
    return (
      <View style={{ width: w, height: 52 }}>
        <View style={{
          ...cara, position: 'absolute', width: w * 0.58,
          left: 0, top: 30, transform: [{ rotate: '-30deg' }],
        }} />
        <View style={{
          ...cara, position: 'absolute', width: w * 0.58,
          right: 0, top: 30, transform: [{ rotate: '30deg' }],
        }} />
      </View>
    );
  }
  // krivka: rada teckovanych bodu ve vlne
  return (
    <View style={{ width: w, height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      {[0, -14, 0, 14, 0, -14, 0].map((posun, i) => (
        <View key={i} style={{
          width: 11, height: 11, borderRadius: 6, backgroundColor: barva,
          transform: [{ translateY: posun }],
        }} />
      ))}
    </View>
  );
}

export function TelesoObrazek(props: { teleso: TelesoDruh; velikost?: number }) {
  const s = props.velikost ?? 62;
  if (props.teleso === 'koule') {
    return <View style={{ width: s, height: s, borderRadius: s / 2, backgroundColor: '#E87EA1' }} />;
  }
  if (props.teleso === 'krychle') {
    // Dva posunute ctverce (predni a zadni stena), aby byla krychle
    // rozeznatelna od plocheho ctverce.
    return (
      <View style={{ width: s, height: s }}>
        <View style={{
          position: 'absolute', top: 0, right: 0,
          width: s * 0.68, height: s * 0.68, backgroundColor: '#6FB3DC',
          borderRadius: 5, borderWidth: 3, borderColor: '#1B5A85',
        }} />
        <View style={{
          position: 'absolute', bottom: 0, left: 0,
          width: s * 0.68, height: s * 0.68, backgroundColor: MODRA,
          borderRadius: 5, borderWidth: 3, borderColor: '#1B5A85',
        }} />
      </View>
    );
  }
  if (props.teleso === 'jehlan') {
    return (
      <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'flex-end' }}>
        <View style={{
          width: 0, height: 0,
          borderLeftWidth: s * 0.46, borderRightWidth: s * 0.46,
          borderBottomWidth: s * 0.82,
          borderLeftColor: 'transparent', borderRightColor: 'transparent',
          borderBottomColor: AKCENT,
        }} />
        <View style={{ width: s * 0.92, height: s * 0.16, backgroundColor: '#B96A1B', borderRadius: 4 }} />
      </View>
    );
  }
  if (props.teleso === 'kuzel') {
    return (
      <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'flex-end' }}>
        <View style={{
          width: 0, height: 0,
          borderLeftWidth: s * 0.4, borderRightWidth: s * 0.4,
          borderBottomWidth: s * 0.8,
          borderLeftColor: 'transparent', borderRightColor: 'transparent',
          borderBottomColor: ZELENA,
        }} />
        <View style={{ width: s * 0.8, height: s * 0.22, backgroundColor: '#2C7A3E', borderRadius: s * 0.4 }} />
      </View>
    );
  }
  // valec
  return (
    <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: s * 0.66, height: s * 0.2, backgroundColor: '#9B86D9', borderRadius: s * 0.33 }} />
      <View style={{ width: s * 0.66, height: s * 0.58, backgroundColor: '#7A5FBF' }} />
      <View style={{ width: s * 0.66, height: s * 0.2, backgroundColor: '#5E4696', borderRadius: s * 0.33, marginTop: -s * 0.1 }} />
    </View>
  );
}

// Jedno cislo jako desitkove tyce (presne 10 tycek v kazde) a
// jednotkove koralky z assetu ve stylu Sama.
function CisloDesitky(props: {
  desitky: number; jednotky: number; tokeny: Tokeny;
  druhe?: boolean; popisek?: boolean; preskrtnute?: boolean;
}) {
  const tycka = props.druhe ? 'tycka-zelena' : 'tycka-modra';
  const koralek = props.druhe ? 'jednotka-ruzova' : 'jednotka-oranzova';
  const hodnota = props.desitky * 10 + props.jednotky;
  return (
    <View style={{ alignItems: 'center', gap: 6, flex: props.popisek ? 1 : undefined, opacity: props.preskrtnute ? 0.45 : 1 }}>
      <View style={{
        flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center',
        gap: 6, maxWidth: 230, alignItems: 'flex-start',
        borderWidth: 2, borderColor: props.tokeny.okraj, borderRadius: 16, padding: 8,
        backgroundColor: props.druhe ? 'rgba(62,155,79,0.08)' : 'rgba(46,127,184,0.08)',
      }}>
        {Array.from({ length: props.desitky }, (_, i) => (
          <View key={`d${i}`} style={{
            flexDirection: 'row', gap: 1, padding: 3, borderWidth: 2,
            borderColor: props.tokeny.okraj, borderRadius: 8,
            backgroundColor: props.tokeny.povrch,
          }}>
            {Array.from({ length: 10 }, (_, j) => (
              <Image key={j} source={POCITACI_ASSETY[tycka]}
                style={{ width: 5, height: 38 }} resizeMode="stretch" />
            ))}
          </View>
        ))}
        {props.jednotky > 0 ? (
          <View style={{
            flexDirection: 'row', flexWrap: 'wrap', gap: 3, padding: 5, maxWidth: 86,
            borderWidth: 2, borderStyle: 'dashed', borderColor: props.tokeny.okraj,
            borderRadius: 10, alignItems: 'center', justifyContent: 'center',
            backgroundColor: props.tokeny.povrch,
          }}>
            {Array.from({ length: props.jednotky }, (_, j) => (
              <Image key={j} source={POCITACI_ASSETY[koralek]}
                style={{ width: 20, height: 20 }} resizeMode="contain" />
            ))}
          </View>
        ) : null}
        {props.desitky === 0 && props.jednotky === 0 ? (
          <Text style={{ fontSize: 20, fontWeight: '800', color: props.tokeny.textZtlumeny }}>0</Text>
        ) : null}
        {props.preskrtnute ? (
          <Text style={{
            position: 'absolute', alignSelf: 'center', top: '32%',
            fontSize: 44, fontWeight: '800', color: '#B3261E',
          }}>✕</Text>
        ) : null}
      </View>
      {props.popisek ? (
        <Text style={{ fontSize: 22, fontWeight: '800', color: props.tokeny.text }}>
          {hodnota}
        </Text>
      ) : null}
    </View>
  );
}

function Desitky(props: {
  desitky: number; jednotky: number; tokeny: Tokeny;
  druhe?: { desitky: number; jednotky: number };
  operace?: 'plus' | 'minus';
}) {
  if (!props.druhe) {
    return <CisloDesitky desitky={props.desitky} jednotky={props.jednotky} tokeny={props.tokeny} />;
  }
  // Obe cisla ze zadani zvlast se znamenkem, nikdy jen vysledek.
  return (
    <View style={{
      flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-start', gap: 8, width: '100%', maxWidth: 560, alignSelf: 'center',
    }}>
      <CisloDesitky desitky={props.desitky} jednotky={props.jednotky}
        tokeny={props.tokeny} popisek />
      <Text style={{
        fontSize: 34, fontWeight: '800', color: props.tokeny.text, marginTop: 18,
      }}>{props.operace === 'minus' ? '−' : '+'}</Text>
      <CisloDesitky desitky={props.druhe.desitky} jednotky={props.druhe.jednotky}
        tokeny={props.tokeny} popisek druhe preskrtnute={props.operace === 'minus'} />
    </View>
  );
}

function Osa(props: { min: number; max: number; krok: number; oznacene: number[]; tokeny: Tokeny }) {
  const hodnoty: number[] = [];
  for (let h = props.min; h <= props.max; h += props.krok) hodnoty.push(h);
  const pozice = (h: number) => `${((h - props.min) / (props.max - props.min)) * 100}%`;
  return (
    <View style={{ width: '100%', maxWidth: 420, alignSelf: 'center', paddingHorizontal: 18 }}>
      <View style={{ position: 'relative', height: 86 }}>
        {props.oznacene.map((h) => (
          <View key={`znacka-${h}`} style={{
            position: 'absolute', left: pozice(h), top: 0, marginLeft: -17,
            alignItems: 'center', width: 34,
          }}>
            <View style={{
              backgroundColor: AKCENT, borderRadius: 999, minWidth: 32, height: 32,
              alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4,
            }}>
              <Text style={{ fontSize: 15, fontWeight: '800', color: '#FFFFFF' }}>{h}</Text>
            </View>
            <View style={{ width: 4, height: 14, backgroundColor: AKCENT }} />
          </View>
        ))}
        <View style={{
          position: 'absolute', left: 0, right: 0, top: 46, height: 4,
          backgroundColor: props.tokeny.text, borderRadius: 2,
        }} />
        {hodnoty.map((h) => (
          <View key={h} style={{
            position: 'absolute', left: pozice(h), top: 40, marginLeft: -17,
            alignItems: 'center', width: 34,
          }}>
            <View style={{ width: 4, height: 16, backgroundColor: props.tokeny.text }} />
            <Text style={{ fontSize: 14, fontWeight: '600', color: props.tokeny.text }}>{h}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function Stavba(props: { sloupce: number[] }) {
  const max = Math.max(...props.sloupce, 1);
  const kostka = max > 5 ? 30 : 38;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 16 }}>
      {props.sloupce.map((vyska, i) => (
        <View key={i} style={{ alignItems: 'center', gap: 3 }}>
          {Array.from({ length: vyska }, (_, j) => (
            <Image key={j} source={POCITACI_ASSETY.kostka}
              style={{ width: kostka, height: kostka, opacity: i % 2 === 0 ? 1 : 0.82 }}
              resizeMode="contain" />
          ))}
          {vyska === 0 ? (
            <View style={{
              width: kostka, height: kostka, borderRadius: 6,
              borderWidth: 2, borderStyle: 'dashed', borderColor: '#999999',
            }} />
          ) : null}
        </View>
      ))}
    </View>
  );
}

function Hodiny(props: { hodina: number; minuta: number; tokeny: Tokeny }) {
  const s = 190;
  const uhelHodinove = ((props.hodina % 12) + props.minuta / 60) * 30;
  const uhelMinutove = props.minuta * 6;
  const rucicka = (uhel: number, delka: number, sirka: number, barva: string) => (
    <View style={{
      position: 'absolute', left: s / 2 - sirka / 2, top: s / 2 - delka,
      width: sirka, height: delka, backgroundColor: barva, borderRadius: sirka / 2,
      transformOrigin: '50% 100%',
      transform: [{ rotate: `${uhel}deg` }],
    }} />
  );
  return (
    <View style={{
      width: s, height: s, borderRadius: s / 2, borderWidth: 6,
      borderColor: AKCENT, backgroundColor: props.tokeny.povrch, alignSelf: 'center',
    }}>
      {[12, 3, 6, 9].map((cislo) => {
        const uhel = (cislo % 12) * 30 * (Math.PI / 180);
        const r = s / 2 - 24;
        return (
          <Text key={cislo} style={{
            position: 'absolute', fontSize: 22, fontWeight: '800', color: props.tokeny.text,
            left: s / 2 + Math.sin(uhel) * r - 17, top: s / 2 - Math.cos(uhel) * r - 14,
            width: 34, textAlign: 'center',
          }}>{cislo}</Text>
        );
      })}
      {rucicka(uhelHodinove, 52, 9, props.tokeny.text)}
      {rucicka(uhelMinutove, 76, 6, MODRA)}
      <View style={{
        position: 'absolute', left: s / 2 - 8, top: s / 2 - 8,
        width: 16, height: 16, borderRadius: 8, backgroundColor: '#B3261E',
      }} />
    </View>
  );
}

function Usecky(props: { delky: number[]; popisky?: boolean; tokeny: Tokeny }) {
  const max = Math.max(...props.delky, 1);
  return (
    <View style={{ gap: 20, width: '100%', maxWidth: 400, alignSelf: 'center' }}>
      {props.delky.map((delka, i) => (
        <View key={i} style={{ gap: 5, width: `${Math.max(14, (delka / max) * 100)}%` }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: '#B3261E' }} />
            <View style={{
              height: 6, borderRadius: 3, flex: 1,
              backgroundColor: i % 2 === 0 ? MODRA : AKCENT,
            }} />
            <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: '#B3261E' }} />
          </View>
          {props.popisky ? (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 2 }}>
              {Array.from({ length: delka }, (_, j) => (
                <Text key={j} style={{ fontSize: 13, color: props.tokeny.textZtlumeny }}>
                  {j + 1}
                </Text>
              ))}
              <Text style={{ fontSize: 15, fontWeight: '700', color: props.tokeny.text }}>cm</Text>
            </View>
          ) : null}
        </View>
      ))}
    </View>
  );
}

function Sit(props: {
  sirka: number; vyska: number; start: [number, number]; kroky: string; tokeny: Tokeny;
}) {
  const bunka = props.sirka > 6 ? 36 : 40;
  // Cesta jako souvisla cara se sipkou v kazdem kroku: samotne
  // tecky nesly zkratky a prvni krok nebyl jednoznacny, text
  // pritom rika 'podle sipek'. Sipka v cilovem policku kroku
  // ukazuje smer, cara spojuje stredy policek po porade kroku.
  const sipky: Record<string, string> = { R: '→', L: '←', D: '↓', U: '↑' };
  const posuny: Record<string, [number, number]> = {
    R: [1, 0], L: [-1, 0], D: [0, 1], U: [0, -1],
  };
  const body: Array<[number, number]> = [props.start];
  const sipkaVPolicku = new Map<string, string>();
  let [x, y] = props.start;
  for (const krok of props.kroky) {
    const [dx, dy] = posuny[krok] ?? [0, 0];
    x += dx;
    y += dy;
    body.push([x, y]);
    sipkaVPolicku.set(`${x},${y}`, sipky[krok] ?? '');
  }
  const cesta = new Set(body.map(([bx, by]) => `${bx},${by}`));
  const cil = `${x},${y}`;
  const startKlic = `${props.start[0]},${props.start[1]}`;
  const stred = (hodnota: number) => (hodnota + 0.5) * bunka;
  return (
    <View style={{
      alignSelf: 'center', borderWidth: 2, borderColor: props.tokeny.okraj,
      borderRadius: 10, overflow: 'hidden', position: 'relative',
      width: props.sirka * bunka, height: props.vyska * bunka,
    }}>
      {Array.from({ length: props.vyska }, (_, radek) => (
        <View key={radek} style={{ flexDirection: 'row' }}>
          {Array.from({ length: props.sirka }, (_, sloupec) => {
            const klic = `${sloupec},${radek}`;
            const jeCil = klic === cil && cil !== startKlic;
            const jeCesta = cesta.has(klic);
            return (
              <View key={sloupec} style={{
                width: bunka, height: bunka, borderWidth: 1, borderColor: props.tokeny.okraj,
                alignItems: 'center', justifyContent: 'center',
                backgroundColor: jeCil ? '#E4F2E6' : jeCesta ? '#FDEBD2' : props.tokeny.povrch,
              }}>
              </View>
            );
          })}
        </View>
      ))}
      {/* Spojnice mezi stredy policek v poradi kroku. */}
      {body.slice(1).map(([bx, by], i) => {
        const [ax, ay] = body[i];
        const vodorovna = ay === by;
        return (
          <View key={`cara-${i}`} style={{
            position: 'absolute',
            left: vodorovna ? Math.min(stred(ax), stred(bx)) : stred(ax) - 3,
            top: vodorovna ? stred(ay) - 3 : Math.min(stred(ay), stred(by)),
            width: vodorovna ? bunka : 6,
            height: vodorovna ? 6 : bunka,
            borderRadius: 3, backgroundColor: AKCENT, opacity: 0.55,
          }} />
        );
      })}
      {/* Sipky az nad carou, aby je cara neprekryvala. */}
      {body.map(([bx, by], i) => (
        <Text key={`sipka-${i}`} style={{
          position: 'absolute', left: bx * bunka, top: by * bunka,
          width: bunka, height: bunka, lineHeight: bunka, textAlign: 'center',
          fontSize: i === 0 ? 22 : 24, fontWeight: '800',
          color: i === 0 ? props.tokeny.text : AKCENT,
        }}>
          {i === 0 ? 'S' : sipkaVPolicku.get(`${bx},${by}`) ?? ''}
        </Text>
      ))}
      {cil !== startKlic ? (
        <Text style={{
          position: 'absolute', left: x * bunka + bunka - 17, top: y * bunka,
          fontSize: 15, fontWeight: '800', color: ZELENA,
        }}>★</Text>
      ) : null}
    </View>
  );
}

function Mince(props: { hodnoty: number[] }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, maxWidth: 380 }}>
      {props.hodnoty.map((hodnota, i) => {
        const velikost = hodnota >= 20 ? 76 : hodnota >= 10 ? 68 : hodnota >= 5 ? 62 : 54;
        return (
          <View key={i} style={{
            width: velikost, height: velikost,
            alignItems: 'center', justifyContent: 'center',
          }}>
            <Image
              source={POCITACI_ASSETY[hodnota >= 10 ? 'mince-zlata' : 'mince-stribrna']}
              style={{ position: 'absolute', width: velikost, height: velikost }}
              resizeMode="contain"
            />
            <Text style={{ fontSize: 22, fontWeight: '800', color: '#3A2E1B' }}>{hodnota}</Text>
          </View>
        );
      })}
    </View>
  );
}

function Cast(props: { celkem: number; zvyrazneno: number; tokeny: Tokeny }) {
  return (
    <View style={{ alignItems: 'center', gap: 8 }}>
      <View style={{
        flexDirection: 'row', borderWidth: 3, borderColor: props.tokeny.text,
        borderRadius: 14, overflow: 'hidden',
      }}>
        {Array.from({ length: props.celkem }, (_, i) => (
          <View key={i} style={{
            width: props.celkem > 16 ? 14 : props.celkem > 10 ? 24 : props.celkem > 6 ? 34 : 52, height: 62,
            backgroundColor: i < props.zvyrazneno ? AKCENT : props.tokeny.povrch,
            borderRightWidth: i + 1 < props.celkem ? 2 : 0,
            borderRightColor: props.tokeny.text,
          }} />
        ))}
      </View>
      {/* Bez popisku zlomku: dite dilky pocita, neopisuje odpoved. */}
    </View>
  );
}

export function VizualMestecka(props: { tokeny: Tokeny; vizual: Vizual }): React.ReactNode {
  const { vizual, tokeny } = props;
  switch (vizual.typ) {
    case 'desitky':
      return <Desitky desitky={vizual.desitky} jednotky={vizual.jednotky} druhe={vizual.druhe} operace={vizual.operace} tokeny={tokeny} />;
    case 'osa':
      return <Osa min={vizual.min} max={vizual.max} krok={vizual.krok} oznacene={vizual.oznacene} tokeny={tokeny} />;
    case 'stavba':
      return <Stavba sloupce={vizual.sloupce} />;
    case 'cary':
      return (
        <View style={{ gap: 16, alignItems: 'center' }}>
          {vizual.cary.map((cara, i) => <CaraObrazek key={i} cara={cara} sirka={190} />)}
          {vizual.body ? (
            <View style={{ flexDirection: 'row', gap: 26 }}>
              {Array.from({ length: vizual.body }, (_, i) => (
                <View key={i} style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: '#B3261E' }} />
              ))}
            </View>
          ) : null}
        </View>
      );
    case 'hodiny':
      return <Hodiny hodina={vizual.hodina} minuta={vizual.minuta} tokeny={tokeny} />;
    case 'usecky':
      return <Usecky delky={vizual.delky} popisky={vizual.popisky} tokeny={tokeny} />;
    case 'sit':
      return <Sit sirka={vizual.sirka} vyska={vizual.vyska} start={vizual.start} kroky={vizual.kroky} tokeny={tokeny} />;
    case 'mince':
      return <Mince hodnoty={vizual.hodnoty} />;
    case 'cast':
      return <Cast celkem={vizual.celkem} zvyrazneno={vizual.zvyrazneno} tokeny={tokeny} />;
    case 'telesa':
      return (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 20 }}>
          {vizual.telesa.map((teleso, i) => <TelesoObrazek key={i} teleso={teleso} velikost={74} />)}
        </View>
      );
    default:
      return null;
  }
}
