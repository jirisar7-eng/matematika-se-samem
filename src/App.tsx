import React, { useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, Platform, StatusBar, Text, useWindowDimensions, View } from 'react-native';
import { ROZMERY } from './design/tokeny.ts';
import { tokenyPro } from './design/pristupnost.ts';
import { maxSirkaObsahu } from './design/rozlozeni.ts';
import { novyZaznam, zaznamenejPokus } from './jadro/dovednosti.ts';
import { odmenyZaMisi } from './jadro/odmeny.ts';
import { odemceniPoMisi } from './propojeni/odemceni.ts';
import { vytvorPinZaznam } from './jadro/pin.ts';
import { vytvorNahodnouSul } from './jadro/nahoda.ts';
import { doporucenaMise, miseKOpakovani, misePodleId, miseProSvet, type MiseDefinice } from './mise/index.ts';
import { jeRozpracovana, ulozPostupMise } from './jadro/rozpracovanaMise.ts';
import type { RozpracovanaMise } from './jadro/typy.ts';
import { aktivniProfil, pridejProfil, vytvorProfil } from './jadro/profily.ts';
import { jeSvetViditelny } from './jadro/svetyRocniku.ts';
import { nactiStav, ulozStav } from './jadro/uloziste.ts';
import { platformniUloziste } from './jadro/ulozisteAdapter.ts';
import type { StavAplikace } from './jadro/typy.ts';
import { vychoziNastaveni, vychoziStav } from './jadro/vychoziStav.ts';
import { VYCHOZI_STAV_LICENCE } from './licence/typy.ts';
import { jeSvetPovoleny } from './licence/stav.ts';
import { t } from './lokalizace/index.ts';
import { SpodniNavigace, type Zalozka } from './komponenty/SpodniNavigace.tsx';
import { Domu } from './obrazovky/Domu.tsx';
import { MapaSveta } from './obrazovky/MapaSveta.tsx';
import { MiseObal } from './obrazovky/MiseObal.tsx';
import { PrvniSpusteni } from './obrazovky/PrvniSpusteni.tsx';
import { Rodice } from './obrazovky/Rodice.tsx';
import { Sbirka } from './obrazovky/Sbirka.tsx';
import { textMise } from './svety/texty.ts';
import { SVETY, svetPodleId } from './svety/svety.ts';
import { Zvuk } from './zvuk/zvuk.ts';
import { platformniZvukovyAdapter } from './zvuk/adapter.ts';
import {
  automatickaKontrola, INTERVAL_KONTROLY_MS, jeCasKontroly, maSeNabidnout,
} from './aktualizace/automaticke.ts';
import type { MetadataAktualizace } from './aktualizace/metadata.ts';
import { NabidkaAktualizace } from './komponenty/NabidkaAktualizace.tsx';

// Stavovy radek: tmavsi sedy (#3F454A, app.json androidStatusBar + tema) se svetlymi ikonami a obsah
// odsazeny pod nej, jako v ostatnich aplikacich se Samem (16. 12. 2026).
// Na Androidu 15+ system barvu muze ignorovat (edge-to-edge), odsazeni
// obsahu o vysku radku plati vzdy.
const HORNI_ODSADENI = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0;
const StavovyRadek = () => (
  <StatusBar barStyle="light-content" />
);

// Perzistentni uloziste: AsyncStorage na Androidu, localStorage na webu.
const uloziste = platformniUloziste;
const licence = VYCHOZI_STAV_LICENCE;

export default function App() {
  const [stav, setStav] = useState<StavAplikace>(() => vychoziStav());
  const [nacteno, setNacteno] = useState(false);

  useEffect(() => {
    let zruseno = false;
    void nactiStav(uloziste).then((ulozeny) => {
      if (!zruseno) {
        stavRef.current = ulozeny;
        setStav(ulozeny);
        setNacteno(true);
      }
    });
    return () => { zruseno = true; };
  }, []);
  const [zalozka, setZalozka] = useState<Zalozka>('domu');
  const [otevrenySvet, setOtevrenySvet] = useState<string | null>(null);
  const [pocatecniMiseId, setPocatecniMiseId] = useState<string | null>(null);
  const [rodiceOdemceno, setRodiceOdemceno] = useState(false);
  const [nabidkaAktualizace, setNabidkaAktualizace] =
    useState<MetadataAktualizace | null>(null);
  const posledniKontrolaRef = useRef<number | null>(null);
  const odlozenaVerzeRef = useRef<number | null>(null);
  const { width: sirkaOkna } = useWindowDimensions();
  const tokeny = tokenyPro(
    stav.nastaveni.vzhled, stav.nastaveni.kontrast, stav.nastaveni.velikostTextu);
  const jazyk = stav.nastaveni.jazyk;
  // Zvuk a predcitani pres hlas zarizeni (expo-speech), bez site a klicu.
  // Prepinace z nastaveni skutecne ridi chovani vcetne klidneho rezimu.
  const zvuk = new Zvuk(platformniZvukovyAdapter, () => ({
    zvuk: stav.nastaveni.zvuk,
    predcitani: stav.nastaveni.predcitani,
    klidnyRezim: stav.nastaveni.klidnyRezim,
  }));

  // Ref drzi nejnovejsi stav, aby dve zmeny v jednom tiku (pokus +
  // ulozeni postupu mise) jedna druhou neprepsala.
  const stavRef = useRef(stav);
  const zmenStav = (novy: StavAplikace) => {
    stavRef.current = novy;
    setStav(novy);
    void ulozStav(uloziste, novy);
  };

  // Rodicovska cast se zamkne, jakmile aplikace odejde na pozadi
  // (blok 2, audit V1): odemceny PIN nesmi prezit prepnuti aplikace.
  useEffect(() => {
    const odber = AppState.addEventListener('change', (novyStav) => {
      if (novyStav !== 'active') setRodiceOdemceno(false);
    });
    return () => odber.remove();
  }, []);

  // Automaticke aktualizace: kontrola pri spusteni, pri navratu do
  // aplikace a pravidelne kazdych 6 hodin; nabidka bez PINu mimo misi,
  // na webu se stranka sama obnovi. Vypnute nastaveni = zadna sit.
  const automatickeZapnuto = stav.nastaveni.automatickeAktualizace;
  useEffect(() => {
    if (!nacteno || !stav.prvniSpusteniHotovo || !automatickeZapnuto) return;
    let zruseno = false;
    const klicObnoveni = 'matematika-web-obnoveno-pro-verzi';
    const zkontroluj = async (vynutit: boolean) => {
      const ted = Date.now();
      if (!vynutit && !jeCasKontroly(posledniKontrolaRef.current, ted)) return;
      posledniKontrolaRef.current = ted;
      const v = await automatickaKontrola(true, {
        jeWeb: Platform.OS === 'web',
        obnovWeb: () => {
          const w = globalThis as { location?: { reload: () => void } };
          w.location?.reload();
        },
        uzObnovenoProVerzi: (code) => {
          try {
            return globalThis.sessionStorage?.getItem(klicObnoveni) === String(code);
          } catch { return false; }
        },
        oznacObnoveno: (code) => {
          try { globalThis.sessionStorage?.setItem(klicObnoveni, String(code)); }
          catch { /* soukromy rezim */ }
        },
      });
      if (zruseno) return;
      if (v.druh === 'nabidka' && maSeNabidnout(v.metadata, odlozenaVerzeRef.current)) {
        setNabidkaAktualizace(v.metadata);
      }
    };
    void zkontroluj(true);
    const casovac = setInterval(() => { void zkontroluj(false); }, INTERVAL_KONTROLY_MS);
    const odber = AppState.addEventListener('change', (novyStav) => {
      if (novyStav === 'active') void zkontroluj(false);
    });
    return () => { zruseno = true; clearInterval(casovac); odber.remove(); };
  }, [nacteno, stav.prvniSpusteniHotovo, automatickeZapnuto]);

  // Jedina brana do sveta (blok 2): licencni prepinac sveta vynucuje
  // kazdy vstup (mapa, Pokracovat i opakovani na Domove), ne jen mapa.
  // Vypnuty svet dite neotevre; misto toho uvidi mapu.
  const otevriSvet = (svetId: string, miseId?: string) => {
    if (!jeSvetPovoleny(licence, svetId) || !jeSvetViditelny(aktivniProfil(stav), svetId)) {
      setPocatecniMiseId(null);
      setZalozka('mapa');
      return;
    }
    setPocatecniMiseId(miseId ?? null);
    setOtevrenySvet(svetId);
  };

  if (!nacteno) {
    return (
      <View style={{ flex: 1, backgroundColor: tokeny.pozadi, alignItems: 'center', justifyContent: 'center', padding: ROZMERY.mezeraVelka, paddingTop: HORNI_ODSADENI + ROZMERY.mezeraVelka }}>
        <StavovyRadek />
        <Text style={{ fontSize: ROZMERY.textDite * tokeny.meritkoTextu, color: tokeny.text }}>{t(stav.nastaveni.jazyk, 'samSeProbouzi')}</Text>
      </View>
    );
  }

  if (!stav.prvniSpusteniHotovo) {
    return (
      <View style={{ flex: 1, backgroundColor: tokeny.pozadi, alignItems: 'center', paddingTop: HORNI_ODSADENI }}>
        <StavovyRadek />
        <View style={{ flex: 1, width: '100%', maxWidth: maxSirkaObsahu(sirkaOkna) }}>
        <PrvniSpusteni tokeny={tokeny} onHotovo={(v) => {
          const profil = vytvorProfil(v.jmeno, v.rocnik);
          const zaklad: StavAplikace = {
            ...stav,
            prvniSpusteniHotovo: true,
            nastaveni: vychoziNastaveni(v.jazyk),
            pin: vytvorPinZaznam(v.pin, vytvorNahodnouSul()),
          };
          zmenStav(pridejProfil(zaklad, profil));
        }} />
        </View>
      </View>
    );
  }

  const profil = aktivniProfil(stav);
  const zaznamyDovednosti = profil ? (stav.dovednosti[profil.id] ?? {}) : {};

  // Prvni pokus u ulohy se zapise do dovednostniho modelu;
  // dokonceni mise prida nalepku do sbirky (zadna herni mena).
  const zaznamenPokus = (dovednostId: string, uspesny: boolean) => {
    if (!profil) return;
    const soucasny = stavRef.current;
    const zaznamy = soucasny.dovednosti[profil.id] ?? {};
    const dosavadni = zaznamy[dovednostId] ?? novyZaznam(dovednostId);
    zmenStav({
      ...soucasny,
      dovednosti: {
        ...soucasny.dovednosti,
        [profil.id]: {
          ...zaznamy,
          [dovednostId]: zaznamenejPokus(dosavadni, uspesny),
        },
      },
    });
  };
  // Ulozeni rozehrane mise (postup, uloha, odpovedi) jen na zarizeni.
  const ulozPostup = (postup: RozpracovanaMise | null) => {
    if (!profil) return;
    zmenStav(ulozPostupMise(stavRef.current, profil.id, postup));
  };
  const dokonciMisi = (mise: MiseDefinice) => {
    if (!profil) return;
    const sOdmenami = odmenyZaMisi(stavRef.current, profil.id, mise, miseProSvet(mise.svetId));
    const miseRocniku = SVETY
      .filter((s) => s.scenaId === (svetPodleId(mise.svetId)?.scenaId ?? mise.svetId))
      .flatMap((s) => miseProSvet(s.id));
    // Dokoncena mise: ulozeny postup se maze.
    zmenStav(ulozPostupMise(
      odemceniPoMisi(sOdmenami, profil.id, mise, miseRocniku), profil.id, null));
  };

  const ulozenyPostupProfilu = profil ? stav.rozpracovaneMise[profil.id] : undefined;
  const rozpracovanaMise = ulozenyPostupProfilu && jeRozpracovana(ulozenyPostupProfilu)
    ? misePodleId(ulozenyPostupProfilu.miseId)
    : undefined;
  const rozpracovanaNabidka = rozpracovanaMise && ulozenyPostupProfilu ? {
    miseNazev: textMise(jazyk, rozpracovanaMise.nazevKlic),
    onPokracovat: () => otevriSvet(ulozenyPostupProfilu.svetId, ulozenyPostupProfilu.miseId),
  } : null;

  let obsah: ReactNode;
  if (otevrenySvet) {
    obsah = <MiseObal tokeny={tokeny} jazyk={jazyk} svetId={otevrenySvet}
      zvuk={zvuk} predcitaniPovoleno={stav.nastaveni.predcitani} klidnyRezim={stav.nastaveni.klidnyRezim}
      zaznamyDovednosti={zaznamyDovednosti}
      odmeny={stav.sbirka[profil?.id ?? ''] ?? []}
      pocatecniMiseId={pocatecniMiseId}
      ulozenyPostup={profil ? (stav.rozpracovaneMise[profil.id] ?? null) : null}
      onPostup={ulozPostup}
      onPokus={zaznamenPokus} onDokonceni={dokonciMisi}
      onUkoncit={() => { setOtevrenySvet(null); setPocatecniMiseId(null); }} />;
  } else if (zalozka === 'mapa') {
    obsah = <MapaSveta tokeny={tokeny} jazyk={jazyk} licence={licence} profil={profil}
      rozpracovana={rozpracovanaNabidka}
      onVyberSveta={(svetId) => otevriSvet(svetId)} />;
  } else if (zalozka === 'sbirka') {
    obsah = <Sbirka tokeny={tokeny} jazyk={jazyk} profil={profil}
      odmeny={stav.sbirka[profil?.id ?? ''] ?? []}
      odemceni={stav.odemceni[profil?.id ?? ''] ?? []} />;
  } else if (zalozka === 'rodice') {
    obsah = <Rodice tokeny={tokeny} stav={stav} licence={licence}
      odemceno={rodiceOdemceno} onOdemceni={() => setRodiceOdemceno(true)}
      onZamknuti={() => setRodiceOdemceno(false)}
      onZmenaStavu={zmenStav} />;
  } else {
    const svetyRocnikuDomu = profil
      ? SVETY.filter((s) => s.rocnik === profil.rocnik) : [];
    const opakovaciSvet = svetyRocnikuDomu
      .find((s) => miseKOpakovani(s.id, zaznamyDovednosti));
    const svetRocnikuDomu = opakovaciSvet?.id;
    const opakovaciMise = svetRocnikuDomu
      ? miseKOpakovani(svetRocnikuDomu, zaznamyDovednosti)
      : null;
    obsah = <Domu tokeny={tokeny} jazyk={jazyk} profil={profil}
      rozpracovana={rozpracovanaNabidka}
      opakovani={opakovaciMise && svetRocnikuDomu ? {
        miseNazev: textMise(jazyk, opakovaciMise.nazevKlic),
        onZahrat: () => otevriSvet(svetRocnikuDomu, opakovaciMise.id),
      } : null}
      onPokracovat={() => {
        // Rozehrana mise ma prednost: zpet presne tam, kde dite skoncilo.
        if (rozpracovanaNabidka) { rozpracovanaNabidka.onPokracovat(); return; }
        // Pokracovani vede do prvniho sveta vlastniho rocniku, kde ma
        // dite nedokoncene dovednosti; jinak na mapu vsech svetu.
        const ziskane = new Set((stav.sbirka[profil?.id ?? ''] ?? []).map((o) => o.id));
        const cil = svetyRocnikuDomu
          .map((s) => ({ svet: s, mise: doporucenaMise(s.id, zaznamyDovednosti) }))
          .find((x) => x.mise && !ziskane.has(x.mise.odmenaId))
          ?? svetyRocnikuDomu
            .map((s) => ({ svet: s, mise: doporucenaMise(s.id, zaznamyDovednosti) }))
            .find((x) => x.mise);
        if (cil?.mise) otevriSvet(cil.svet.id, cil.mise.id);
        else setZalozka('mapa');
      }}
      vanoce={profil ? { onZahrat: () => otevriSvet(`vanoce-${profil.rocnik}`, `vanoce-${profil.rocnik}-1`) } : null}
      onMapa={() => setZalozka('mapa')} />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: tokeny.pozadi, alignItems: 'center', paddingTop: HORNI_ODSADENI }}>
      <StavovyRadek />
      <View style={{ flex: 1, width: '100%', maxWidth: maxSirkaObsahu(sirkaOkna) }}>{obsah}</View>
      {!otevrenySvet && nabidkaAktualizace ? (
        <View style={{
          width: '100%', maxWidth: maxSirkaObsahu(sirkaOkna),
          paddingHorizontal: ROZMERY.mezera,
        }}>
          <NabidkaAktualizace tokeny={tokeny} jazyk={jazyk}
            metadata={nabidkaAktualizace}
            onPozdeji={() => {
              odlozenaVerzeRef.current = nabidkaAktualizace.versionCode;
              setNabidkaAktualizace(null);
            }} />
        </View>
      ) : null}
      {!otevrenySvet ? (
        <SpodniNavigace tokeny={tokeny} aktivni={zalozka}
          polozky={[
            { id: 'domu', popisek: t(jazyk, 'domu') },
            { id: 'mapa', popisek: t(jazyk, 'mapa') },
            { id: 'sbirka', popisek: t(jazyk, 'sbirka') },
            { id: 'rodice', popisek: t(jazyk, 'rodice') },
          ]}
          onVyber={(z) => { setZalozka(z); if (z !== 'rodice') setRodiceOdemceno(false); }} />
      ) : null}
    </View>
  );
}
