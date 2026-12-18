import React, { useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';
import type { Jazyk } from '../jadro/typy.ts';
import { t, tSParametry } from '../lokalizace/index.ts';
import type { MiseDefinice } from '../mise/typy.ts';
import { sestavPracovniList, type PracovniList } from '../rodice/pracovniList.ts';
import { Karta } from '../komponenty/Karta.tsx';
import { Tlacitko } from '../komponenty/Tlacitko.tsx';

// Pracovni list k tisku bez PINu, klic s odpovedmi za PINem
// (jednotna rodicovska sekce 17. 12. 2026): ulohy z overenych sablon mise,
// bez dat ditete. Tisk pres prohlizec na webu; v APK zatim bez
// tiskoveho modulu, list jde opsat/vyfotit (bezpecna cesta bez
// nove zavislosti a bez odesilani dat).
export function RodiceList(props: {
  tokeny: Tokeny; jazyk: Jazyk; mise: MiseDefinice | null;
  odemceno: boolean; onOdemknout: () => void;
}) {
  const meritko = props.tokeny.meritkoTextu;
  const [list, setList] = useState<PracovniList | null>(null);
  const [klic, setKlic] = useState(false);
  if (!props.mise) return null;
  const mise = props.mise;
  const nahled = sestavPracovniList(mise, props.jazyk, 'nahled-obsahu').obsah;
  const vytvor = () => {
    setList(sestavPracovniList(mise, props.jazyk, `list-${Date.now()}`));
    setKlic(false);
  };
  return (
    <Karta tokeny={props.tokeny}>
      <Text accessibilityRole="header" style={{
        fontSize: ROZMERY.textDite * meritko, fontWeight: '700', color: props.tokeny.text,
      }}>
        {t(props.jazyk, 'pracovniList')}
      </Text>
      <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny }}>
        {t(props.jazyk, 'pracovniListPopis')}
      </Text>
      <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny }}>
        {tSParametry(props.jazyk, 'listObsahCil', { cil: nahled.cil })}
      </Text>
      <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny }}>
        {tSParametry(props.jazyk, 'listObsahTemata', { temata: nahled.temata.join(', ') })}
      </Text>
      <Tlacitko tokeny={props.tokeny} druh="vedlejsi"
        popisek={t(props.jazyk, list ? 'dalsiList' : 'vytvoritList')} onPress={vytvor} />
      {list ? (
        <View nativeID="pracovni-list" style={{ gap: ROZMERY.mezera }}>
          <Text style={{ fontSize: ROZMERY.textDite * meritko, fontWeight: '700', color: props.tokeny.text }}>
            {list.miseNazev}
          </Text>
          <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, fontWeight: '700', color: props.tokeny.text }}>
            {t(props.jazyk, 'listObsahNadpis')}
          </Text>
          <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny }}>
            {tSParametry(props.jazyk, 'listObsahCil', { cil: list.obsah.cil })}
          </Text>
          <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny }}>
            {tSParametry(props.jazyk, 'listObsahTemata', { temata: list.obsah.temata.join(', ') })}
          </Text>
          <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny }}>
            {tSParametry(props.jazyk, 'listObsahTypy', { typy: list.obsah.typyPrikladu.join(', ') })}
          </Text>
          <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny }}>
            {tSParametry(props.jazyk, 'listObsahRozsah', { rozsah: list.obsah.rozsah })}
          </Text>
          <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny }}>
            {tSParametry(props.jazyk, 'listObsahPocet', {
              pocet: list.obsah.pocetUloh, variaci: list.obsah.pocetVariaci,
            })}
          </Text>
          {list.polozky.map((polozka, i) => (
            <Text key={i} style={{ fontSize: ROZMERY.textDite * meritko, color: props.tokeny.text }}>
              {i === 0 ? `${t(props.jazyk, 'listUkazka')}: ` : `${i}. `}{polozka.zadani} ______
            </Text>
          ))}
          {props.odemceno ? (
            <Tlacitko tokeny={props.tokeny} druh="vedlejsi"
              popisek={t(props.jazyk, klic ? 'skrytKlic' : 'zobrazitKlic')}
              onPress={() => setKlic(!klic)} />
          ) : (
            <>
              <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny }}>
                🔒 {t(props.jazyk, 'klicZaPin')}
              </Text>
              <Tlacitko tokeny={props.tokeny} druh="vedlejsi"
                popisek={t(props.jazyk, 'odemknoutPin')} onPress={props.onOdemknout} />
            </>
          )}
          {klic && props.odemceno ? (
            <View style={{ gap: 4 }}>
              <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, fontWeight: '700', color: props.tokeny.text }}>
                {t(props.jazyk, 'klicProRodice')}
              </Text>
              <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny }}>
                {list.polozky.map((p, i) => `${i + 1}. ${p.odpoved}`).join(' · ')}
              </Text>
            </View>
          ) : null}
          {Platform.OS === 'web' ? (
            <Tlacitko tokeny={props.tokeny} druh="vedlejsi"
              popisek={t(props.jazyk, 'tisknout')}
              onPress={() => {
                const g = globalThis as {
                  print?: () => void;
                  document?: {
                    createElement: (tag: string) => { textContent: string };
                    head: { appendChild: (el: unknown) => void };
                  };
                };
                if (g.document) {
                  const styl = g.document.createElement('style');
                  styl.textContent = '@media print { body * { visibility: hidden; }'
                    + ' #pracovni-list, #pracovni-list * { visibility: visible; }'
                    + ' #pracovni-list { position: absolute; inset: 0; } }';
                  g.document.head.appendChild(styl);
                }
                g.print?.();
              }} />
          ) : (
            <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny }}>
              {t(props.jazyk, 'tiskJenWeb')}
            </Text>
          )}
        </View>
      ) : null}
    </Karta>
  );
}
