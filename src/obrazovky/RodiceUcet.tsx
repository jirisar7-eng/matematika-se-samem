import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { ROZMERY, type Tokeny } from '../design/tokeny.ts';
import type { StavAplikace } from '../jadro/typy.ts';
import { t, tSParametry, type KlicTextu } from '../lokalizace/index.ts';
import { Karta } from '../komponenty/Karta.tsx';
import { Tlacitko } from '../komponenty/Tlacitko.tsx';
import { KlientSynthesisId } from '../synthesis-id/klient.ts';
import { platformniSession } from '../synthesis-id/sessionAdapter.ts';
import { namapujProfil, navrhMapovani, ziveSdileneProfily } from '../synthesis-id/mapovani.ts';
import { klicDuvoduSynchronizace, synchronizuj, zajistiIdZarizeni } from '../synthesis-id/sluzba.ts';
import {
  ChybaSynthesisId,
  type DruhSouhlasu, type SdilenyProfil, type StavUctu, type ZarizeniUctu,
} from '../synthesis-id/typy.ts';

// Ucet rodice (Synthesis ID) podle spolecneho kontraktu projektu
// se Samem 18. 12. 2026. Bez PINu: stav bez e-mailu, prihlasovaci
// formular, zapomenute heslo, popis obnovy PINu a veta
// o registraci. Za PINem v poradi kontraktu: souhlasy, sdilene
// profily, synchronizace, prihlasena zarizeni, heslo, data uctu
// (export bez udaju Bezpecne se Samem, smazani celeho uctu pres
// v1 - Jiri 18. 12. 2026 schvalil ve vsech trech aplikacich)
// a odhlaseni na konci. Nacitani, offline a vyprsela session maji
// vlastni text a nesplyvaji s neprihlasenim. Bez uctu aplikace
// funguje plne lokalne; heslo se nikam neuklada.
const CERVENA = '#B3261E';

type Faze = 'nacitani' | 'neprihlaseno' | 'prihlaseno' | 'offline' | 'vyprselo' | 'chyba';

export function RodiceUcet(props: {
  tokeny: Tokeny; stav: StavAplikace; odemceno: boolean;
  onZmenaStavu: (stav: StavAplikace) => void; onOdemknout: () => void;
  onObnovaPinu: () => void;
}) {
  const jazyk = props.stav.nastaveni.jazyk;
  const meritko = props.tokeny.meritkoTextu;
  const klient = useMemo(() => new KlientSynthesisId(platformniSession), []);
  const [faze, setFaze] = useState<Faze>('nacitani');
  const [ucet, setUcet] = useState<StavUctu | null>(null);
  const [sdilene, setSdilene] = useState<SdilenyProfil[]>([]);
  const [zarizeni, setZarizeni] = useState<ZarizeniUctu[] | null>(null);
  const [registrace, setRegistrace] = useState<boolean | null | undefined>(undefined);
  const [email, setEmail] = useState('');
  const [heslo, setHeslo] = useState('');
  const [prohlaseni, setProhlaseni] = useState(false);
  const [hesloZarizeni, setHesloZarizeni] = useState('');
  const [soucasneHeslo, setSoucasneHeslo] = useState('');
  const [noveHeslo, setNoveHeslo] = useState('');
  const [hesloExportu, setHesloExportu] = useState('');
  const [exportText, setExportText] = useState<string | null>(null);
  const [smazatFaze, setSmazatFaze] = useState<'skryta' | 'potvrzeni' | 'organizace'>('skryta');
  const [hesloSmazani, setHesloSmazani] = useState('');
  const [opsanyEmail, setOpsanyEmail] = useState('');
  const [zprava, setZprava] = useState<string | null>(null);
  const [pracuje, setPracuje] = useState(false);

  const nactiRegistraci = async () => {
    setRegistrace(await klient.registraceOtevrena());
  };

  const nacti = async () => {
    if (!(await klient.jePrihlaseny())) {
      setUcet(null);
      setFaze('neprihlaseno');
      void nactiRegistraci();
      return;
    }
    try {
      const stavUctu = await klient.stavUctu();
      setUcet(stavUctu);
      setFaze('prihlaseno');
      if (stavUctu.consents.sharedProfiles.granted) {
        setSdilene(ziveSdileneProfily(await klient.sdileneProfily()));
      } else {
        setSdilene([]);
      }
    } catch (e) {
      setUcet(null);
      if (e instanceof ChybaSynthesisId && e.code === 'offline') {
        setFaze('offline');
      } else if (e instanceof ChybaSynthesisId && e.status === 401) {
        await klient.odhlas();
        setFaze('vyprselo');
        void nactiRegistraci();
      } else {
        setFaze('chyba');
      }
    }
  };
  useEffect(() => { void nacti(); }, []);

  const nactiZarizeni = async () => {
    try {
      setZarizeni(await klient.zarizeni());
    } catch {
      setZarizeni(null);
      setZprava(t(jazyk, 'zarizeniChyba'));
    }
  };
  useEffect(() => {
    if (faze === 'prihlaseno' && props.odemceno) void nactiZarizeni();
  }, [faze, props.odemceno]);

  const chybovyText = (e: unknown): string => {
    if (e instanceof ChybaSynthesisId) {
      if (e.code === 'offline') return t(jazyk, 'ucetOfflineAkce');
      if (e.status === 423 || e.code === 'account_locked') {
        return tSParametry(jazyk, 'ucetZamceno', { sekund: e.retryAfterSeconds ?? 60 });
      }
      if (e.code === 'feature_disabled') return t(jazyk, 'ucetVypnutoServer');
      if (e.code === 'consent_required') return t(jazyk, 'ucetSouhlasChybi');
      if (e.status === 401) return t(jazyk, 'ucetSpatneHeslo');
    }
    return t(jazyk, 'ucetAkceChyba');
  };

  const obal = async (akce: () => Promise<void>): Promise<boolean> => {
    setPracuje(true);
    setZprava(null);
    try {
      await akce();
      setPracuje(false);
      return true;
    } catch (e) {
      setZprava(chybovyText(e));
      setPracuje(false);
      return false;
    }
  };

  const poOdhlaseni = (text: string | null) => {
    setUcet(null);
    setSdilene([]);
    setZarizeni(null);
    setHeslo(''); setHesloZarizeni(''); setSoucasneHeslo(''); setNoveHeslo('');
    setHesloExportu(''); setExportText(null);
    setSmazatFaze('skryta'); setHesloSmazani(''); setOpsanyEmail('');
    setFaze('neprihlaseno');
    setZprava(text);
    void nactiRegistraci();
  };

  const fronta = Object.values(props.stav.odemceni).flat();
  const ceka = fronta.filter((u) => !u.odeslano).length;
  const odmitnuto = fronta.filter((u) => u.odmitnuti).length;
  const navrh = navrhMapovani(props.stav, sdilene);

  const text = { fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.textZtlumeny } as const;
  const textSilny = {
    fontSize: ROZMERY.textVedlejsi * meritko, fontWeight: '700' as const, color: props.tokeny.text,
  };
  const nadpisSekce = {
    fontSize: ROZMERY.textDite * meritko, fontWeight: '700' as const, color: props.tokeny.text,
  };
  const vstup = {
    minHeight: ROZMERY.dotykMin, borderWidth: 1, borderColor: props.tokeny.okraj,
    borderRadius: ROZMERY.radiusKarty, padding: ROZMERY.mezera,
    fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.text,
    backgroundColor: props.tokeny.povrch,
  } as const;

  const poleHesla = (
    hodnota: string, onZmena: (h: string) => void, popisekKlic: KlicTextu,
  ) => (
    <TextInput value={hodnota} onChangeText={onZmena} secureTextEntry
      accessibilityLabel={t(jazyk, popisekKlic)}
      placeholder={t(jazyk, popisekKlic)} placeholderTextColor={props.tokeny.textZtlumeny}
      style={vstup} />
  );

  const destruktivniTlacitko = (popisek: string, zakazano: boolean, onPress: () => void) => (
    <Pressable accessibilityRole="button" accessibilityLabel={popisek}
      accessibilityState={{ disabled: zakazano }} disabled={zakazano} onPress={onPress}
      style={{
        minHeight: ROZMERY.dotykMin, borderRadius: ROZMERY.radiusTlacitka,
        paddingHorizontal: ROZMERY.mezeraVelka, justifyContent: 'center', alignItems: 'center',
        borderWidth: 2, borderColor: CERVENA, backgroundColor: props.tokeny.povrch,
        opacity: zakazano ? 0.5 : 1,
      }}>
      <Text style={{
        fontSize: ROZMERY.textDite * meritko, fontWeight: '700', color: CERVENA,
        textAlign: 'center',
      }}>{popisek}</Text>
    </Pressable>
  );

  const souhlasRadek = (druh: DruhSouhlasu, popisek: KlicTextu, zapnuto: boolean) => (
    <View key={druh} style={{ gap: 4 }}>
      <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.text }}>
        {t(jazyk, popisek)} — {t(jazyk, zapnuto ? 'souhlasZapnuto' : 'souhlasVypnuto')}
      </Text>
      <Tlacitko tokeny={props.tokeny} druh="vedlejsi"
        popisek={t(jazyk, zapnuto ? 'souhlasVypnout' : 'souhlasZapnout')}
        zakazano={pracuje || (!zapnuto && !prohlaseni)}
        onPress={() => void obal(async () => {
          await klient.nastavSouhlas(druh, !zapnuto, { jazyk, prohlaseni });
          await nacti();
        })} />
    </View>
  );

  const nazevAplikace = (clientApp: string | null): string => t(jazyk, ({
    'bezpecne-se-samem': 'appBezpecne',
    'samovy-minihry': 'appMinihry',
    'matematika-se-samem': 'appMatematika',
  } as Record<string, KlicTextu>)[clientApp ?? ''] ?? 'appNeznama');

  const formatCasu = (iso: string | null): string | null => {
    if (!iso) return null;
    const datum = new Date(iso.replace(' ', 'T'));
    if (Number.isNaN(datum.getTime())) return null;
    return datum.toLocaleString(jazyk === 'sk' ? 'sk-SK' : 'cs-CZ');
  };

  const smazUcet = async (potvrzeniOrganizace: boolean) => {
    if (!ucet) return;
    if (opsanyEmail.trim().toLowerCase() !== ucet.ucet.email.toLowerCase()) {
      setZprava(t(jazyk, 'smazatUcetEmailNesedi'));
      return;
    }
    setPracuje(true);
    setZprava(null);
    try {
      await klient.smazCelyUcet(hesloSmazani, opsanyEmail, potvrzeniOrganizace);
      setPracuje(false);
      poOdhlaseni(t(jazyk, 'smazatUcetHotovo'));
    } catch (e) {
      setPracuje(false);
      if (e instanceof ChybaSynthesisId && e.code === 'organization_admin_last') {
        setSmazatFaze('organizace');
      } else {
        setZprava(chybovyText(e));
      }
    }
  };

  const prihlasovaciFormular = (
    <>
      <Text style={text}>{t(jazyk, 'obnovaPinuPopis')}</Text>
      <TextInput value={email} onChangeText={setEmail} autoCapitalize="none"
        keyboardType="email-address" accessibilityLabel={t(jazyk, 'ucetEmail')}
        placeholder={t(jazyk, 'ucetEmail')} placeholderTextColor={props.tokeny.textZtlumeny}
        style={vstup} />
      {poleHesla(heslo, setHeslo, 'ucetHeslo')}
      <Tlacitko tokeny={props.tokeny} popisek={t(jazyk, 'ucetPrihlasit')}
        zakazano={pracuje || !email.trim() || !heslo}
        onPress={() => void obal(async () => {
          const seZarizenim = zajistiIdZarizeni(props.stav, () => Math.random().toString(36).slice(2, 10));
          props.onZmenaStavu(seZarizenim);
          await klient.prihlas(email, heslo, seZarizenim.synthesisZarizeniId);
          setHeslo('');
          await nacti();
        })} />
      <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'ucetZapomenuteHeslo')}
        zakazano={pracuje || !email.trim()}
        onPress={() => void obal(async () => {
          await klient.zapomenuteHeslo(email);
          setZprava(t(jazyk, 'ucetResetOdeslan'));
        })} />
      <Text style={text}>
        {t(jazyk, registrace === true
          ? 'ucetRegistraceOtevrena'
          : registrace === false ? 'ucetRegistraceZavrena' : 'ucetRegistraceNeznama')}
      </Text>
    </>
  );

  return (
    <Karta tokeny={props.tokeny}>
      <Text accessibilityRole="header" style={nadpisSekce}>
        {t(jazyk, 'ucetNadpis')}
      </Text>
      <Text style={text}>{t(jazyk, 'ucetText')}</Text>
      {faze === 'nacitani' ? (
        <Text style={textSilny}>{t(jazyk, 'ucetNacitani')}</Text>
      ) : faze === 'offline' || faze === 'chyba' ? (
        <>
          <Text style={textSilny}>
            {t(jazyk, faze === 'offline' ? 'ucetOffline' : 'ucetStavChyba')}
          </Text>
          <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'ucetZkusitZnovu')}
            zakazano={pracuje}
            onPress={() => { setFaze('nacitani'); void nacti(); }} />
        </>
      ) : faze === 'neprihlaseno' || faze === 'vyprselo' ? (
        <>
          <Text style={textSilny}>
            {t(jazyk, faze === 'vyprselo' ? 'ucetSessionVyprsela' : 'ucetNeprihlaseny')}
          </Text>
          {prihlasovaciFormular}
        </>
      ) : !props.odemceno || !ucet ? (
        <>
          <Text style={textSilny}>{t(jazyk, 'ucetPrihlasenoBezEmailu')}</Text>
          <Text style={text}>🔒 {t(jazyk, 'ucetChranenePopis')}</Text>
          <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'odemknoutPin')}
            onPress={props.onOdemknout} />
          <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'obnovaPinuPresUcet')}
            onPress={props.onObnovaPinu} />
        </>
      ) : (
        <>
          <Text style={textSilny}>
            {tSParametry(jazyk, 'ucetPrihlaseny', { email: ucet.ucet.email })}
          </Text>
          <Text style={text}>
            {t(jazyk, ucet.ucet.emailVerified ? 'ucetEmailOvereny' : 'ucetEmailNeovereny')}
          </Text>
          {!ucet.ucet.emailVerified ? (
            <Tlacitko tokeny={props.tokeny} druh="vedlejsi"
              popisek={t(jazyk, 'ucetPoslatOvereniZnovu')} zakazano={pracuje}
              onPress={() => void obal(async () => {
                await klient.posliOvereniZnovu(ucet.ucet.email);
                setZprava(t(jazyk, 'ucetOvereniOdeslano'));
              })} />
          ) : null}
          <Pressable accessibilityRole="checkbox" accessibilityLabel={t(jazyk, 'ucetProhlaseni')}
            accessibilityState={{ checked: prohlaseni }}
            onPress={() => setProhlaseni(!prohlaseni)}
            style={{ minHeight: ROZMERY.dotykMin, justifyContent: 'center' }}>
            <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.text }}>
              {prohlaseni ? '☑ ' : '☐ '}{t(jazyk, 'ucetProhlaseni')}
            </Text>
          </Pressable>
          {souhlasRadek('shared_profiles', 'souhlasProfily', ucet.consents.sharedProfiles.granted)}
          {souhlasRadek('sync', 'souhlasSync',
            ucet.consents.projects['matematika-se-samem']?.sync === true)}
          {souhlasRadek('cross_app_unlock', 'souhlasPropojeni', ucet.consents.crossAppUnlock.granted)}
          <Text style={nadpisSekce}>{t(jazyk, 'sdileneProfily')}</Text>
          <Text style={text}>{t(jazyk, 'mapovaniPopis')}</Text>
          {sdilene.length === 0 ? <Text style={text}>{t(jazyk, 'sdileneProfilyZadne')}</Text> : null}
          {props.stav.profily.map((profil) => {
            const namapovany = sdilene.find((s) => s.id === props.stav.synthesisMapovani[profil.id]);
            const navrzeny = sdilene.find((s) => s.id === navrh[profil.id]);
            return (
              <View key={profil.id} style={{ gap: 4 }}>
                <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.text }}>
                  {profil.jmeno} — {namapovany ? namapovany.name : t(jazyk, 'mapovaniNenamapovano')}
                  {!namapovany && navrzeny ? ` (${navrzeny.name}?)` : ''}
                </Text>
                {namapovany ? (
                  <Tlacitko tokeny={props.tokeny} druh="vedlejsi"
                    popisek={t(jazyk, 'mapovaniZrusit')}
                    onPress={() => props.onZmenaStavu(namapujProfil(props.stav, profil.id, null))} />
                ) : sdilene.map((s) => (
                  <Tlacitko key={s.id} tokeny={props.tokeny} druh="vedlejsi"
                    popisek={tSParametry(jazyk, 'mapovaniPotvrdit', { jmeno: s.name })}
                    onPress={() => props.onZmenaStavu(namapujProfil(props.stav, profil.id, s.id))} />
                ))}
              </View>
            );
          })}
          <Text style={text}>
            {tSParametry(jazyk, 'frontaStav', { ceka, odmitnuto })}
          </Text>
          <Tlacitko tokeny={props.tokeny} popisek={t(jazyk, 'syncTed')} zakazano={pracuje}
            onPress={() => void obal(async () => {
              const seZarizenim = zajistiIdZarizeni(props.stav, () => Math.random().toString(36).slice(2, 10));
              const vysledek = await synchronizuj(klient, seZarizenim, seZarizenim.synthesisZarizeniId);
              props.onZmenaStavu(vysledek.stav);
              setZprava(vysledek.zastaveno
                ? t(jazyk, klicDuvoduSynchronizace(vysledek.zastaveno))
                : tSParametry(jazyk, 'syncHotovo', { odeslano: vysledek.odeslano }));
              await nacti();
            })} />
          <Text style={nadpisSekce}>{t(jazyk, 'zarizeniNadpis')}</Text>
          <Text style={text}>{t(jazyk, 'zarizeniPopis')}</Text>
          {zarizeni === null ? (
            <Text style={text}>{t(jazyk, 'ucetNacitani')}</Text>
          ) : zarizeni.length === 0 ? (
            <Text style={text}>{t(jazyk, 'zarizeniZadne')}</Text>
          ) : zarizeni.map((z, i) => {
            const cas = formatCasu(z.lastSeenAt);
            return (
              <Text key={`${z.clientApp ?? ''}-${z.deviceId ?? ''}-${i}`}
                style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.text }}>
                {nazevAplikace(z.clientApp)}
                {z.deviceLabel ? ` · ${z.deviceLabel}` : ''}
                {z.current ? ` · ${t(jazyk, 'zarizeniAktualni')}` : ''}
                {cas ? ` · ${tSParametry(jazyk, 'zarizeniNaposledy', { cas })}` : ''}
              </Text>
            );
          })}
          {poleHesla(hesloZarizeni, setHesloZarizeni, 'ucetHeslo')}
          <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'odhlasitOstatni')}
            zakazano={pracuje || !hesloZarizeni}
            onPress={() => void obal(async () => {
              const pocet = await klient.odhlasOstatni(hesloZarizeni);
              setHesloZarizeni('');
              setZprava(tSParametry(jazyk, 'odhlaseniOstatniHotovo', { pocet }));
              await nactiZarizeni();
            })} />
          <Text style={text}>{t(jazyk, 'odhlasitVsudePopis')}</Text>
          <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'odhlasitVsude')}
            zakazano={pracuje || !hesloZarizeni}
            onPress={() => void obal(async () => {
              await klient.odhlasVsude(hesloZarizeni);
              poOdhlaseni(null);
            })} />
          <Text style={nadpisSekce}>{t(jazyk, 'hesloNadpis')}</Text>
          {poleHesla(soucasneHeslo, setSoucasneHeslo, 'hesloSoucasne')}
          {poleHesla(noveHeslo, setNoveHeslo, 'hesloNove')}
          <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'hesloZmenit')}
            zakazano={pracuje || !soucasneHeslo || !noveHeslo}
            onPress={() => {
              if (noveHeslo.length < 12) { setZprava(t(jazyk, 'hesloKratke')); return; }
              if (noveHeslo === soucasneHeslo) { setZprava(t(jazyk, 'hesloStejne')); return; }
              void obal(async () => {
                await klient.zmenHeslo(soucasneHeslo, noveHeslo);
                setSoucasneHeslo(''); setNoveHeslo('');
                setZprava(t(jazyk, 'hesloZmeneno'));
                await nactiZarizeni();
              });
            }} />
          <Text style={nadpisSekce}>{t(jazyk, 'dataUctuNadpis')}</Text>
          <Text style={text}>{t(jazyk, 'exportUctuPopis')}</Text>
          {poleHesla(hesloExportu, setHesloExportu, 'ucetHeslo')}
          <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'exportUctu')}
            zakazano={pracuje || !hesloExportu}
            onPress={() => void obal(async () => {
              const data = await klient.exportUctu(hesloExportu);
              setHesloExportu('');
              setExportText(JSON.stringify(data, null, 2));
              setZprava(t(jazyk, 'exportUctuHotovo'));
            })} />
          {exportText ? (
            <Text selectable style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.text }}>
              {exportText}
            </Text>
          ) : null}
          <Text style={{ ...nadpisSekce, color: CERVENA }}>{t(jazyk, 'smazatUcet')}</Text>
          <Text style={text}>{t(jazyk, 'smazatUcetPopis')}</Text>
          {smazatFaze === 'skryta' ? (
            destruktivniTlacitko(t(jazyk, 'smazatUcet'), pracuje, () => setSmazatFaze('potvrzeni'))
          ) : (
            <>
              {poleHesla(hesloSmazani, setHesloSmazani, 'ucetHeslo')}
              <TextInput value={opsanyEmail} onChangeText={setOpsanyEmail} autoCapitalize="none"
                keyboardType="email-address" accessibilityLabel={t(jazyk, 'smazatUcetOpsatEmail')}
                placeholder={t(jazyk, 'smazatUcetOpsatEmail')}
                placeholderTextColor={props.tokeny.textZtlumeny} style={vstup} />
              {smazatFaze === 'organizace' ? (
                <>
                  <Text style={{ ...text, color: CERVENA }}>{t(jazyk, 'smazatUcetOrgVarovani')}</Text>
                  {destruktivniTlacitko(t(jazyk, 'smazatUcetOrgPotvrdit'),
                    pracuje || !hesloSmazani || !opsanyEmail.trim(),
                    () => void smazUcet(true))}
                </>
              ) : destruktivniTlacitko(t(jazyk, 'smazatUcetPotvrdit'),
                pracuje || !hesloSmazani || !opsanyEmail.trim(),
                () => void smazUcet(false))}
              <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'zrusit')}
                zakazano={pracuje}
                onPress={() => {
                  setSmazatFaze('skryta'); setHesloSmazani(''); setOpsanyEmail('');
                }} />
            </>
          )}
          <Tlacitko tokeny={props.tokeny} druh="vedlejsi" popisek={t(jazyk, 'ucetOdhlasit')}
            zakazano={pracuje}
            onPress={() => void obal(async () => {
              await klient.odhlas();
              poOdhlaseni(null);
            })} />
        </>
      )}
      {zprava ? (
        <Text style={{ fontSize: ROZMERY.textVedlejsi * meritko, color: props.tokeny.text }}>{zprava}</Text>
      ) : null}
    </Karta>
  );
}
