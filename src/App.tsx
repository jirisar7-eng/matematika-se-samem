import React, { useEffect, useState, type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { ROZMERY, TOKENY } from './design/tokeny.ts';
import { novyZaznam, zaznamenejPokus } from './jadro/dovednosti.ts';
import { pridejOdmenu } from './jadro/odmeny.ts';
import { vytvorPinZaznam } from './jadro/pin.ts';
import { doporucenaMise, type MiseDefinice } from './mise/index.ts';
import { aktivniProfil, pridejProfil, vytvorProfil } from './jadro/profily.ts';
import { nactiStav, ulozStav } from './jadro/uloziste.ts';
import { platformniUloziste } from './jadro/ulozisteAdapter.ts';
import type { StavAplikace } from './jadro/typy.ts';
import { vychoziNastaveni, vychoziStav } from './jadro/vychoziStav.ts';
import { VYCHOZI_STAV_LICENCE } from './licence/typy.ts';
import { t } from './lokalizace/index.ts';
import { SpodniNavigace, type Zalozka } from './komponenty/SpodniNavigace.tsx';
import { Domu } from './obrazovky/Domu.tsx';
import { MapaSveta } from './obrazovky/MapaSveta.tsx';
import { MiseObal } from './obrazovky/MiseObal.tsx';
import { Nastaveni } from './obrazovky/Nastaveni.tsx';
import { PrvniSpusteni } from './obrazovky/PrvniSpusteni.tsx';
import { Rodice } from './obrazovky/Rodice.tsx';
import { Sbirka } from './obrazovky/Sbirka.tsx';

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
        setStav(ulozeny);
        setNacteno(true);
      }
    });
    return () => { zruseno = true; };
  }, []);
  const [zalozka, setZalozka] = useState<Zalozka>('domu');
  const [otevrenySvet, setOtevrenySvet] = useState<string | null>(null);
  const [pocatecniMiseId, setPocatecniMiseId] = useState<string | null>(null);
  const [nastaveniOtevreno, setNastaveniOtevreno] = useState(false);
  const [rodiceOdemceno, setRodiceOdemceno] = useState(false);
  const tokeny = TOKENY[stav.nastaveni.vzhled];
  const jazyk = stav.nastaveni.jazyk;

  const zmenStav = (novy: StavAplikace) => {
    setStav(novy);
    void ulozStav(uloziste, novy);
  };

  if (!nacteno) {
    return (
      <View style={{ flex: 1, backgroundColor: tokeny.pozadi, alignItems: 'center', justifyContent: 'center', padding: ROZMERY.mezeraVelka }}>
        <Text style={{ fontSize: ROZMERY.textDite, color: tokeny.text }}>Sam se probouzí…</Text>
      </View>
    );
  }

  if (!stav.prvniSpusteniHotovo) {
    return (
      <View style={{ flex: 1, backgroundColor: tokeny.pozadi, alignItems: 'center' }}>
        <View style={{ flex: 1, width: '100%', maxWidth: 720 }}>
        <PrvniSpusteni tokeny={tokeny} onHotovo={(v) => {
          const profil = vytvorProfil(v.jmeno, v.rocnik);
          const zaklad: StavAplikace = {
            ...stav,
            prvniSpusteniHotovo: true,
            nastaveni: vychoziNastaveni(v.jazyk),
            pin: vytvorPinZaznam(v.pin),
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
    const dosavadni = zaznamyDovednosti[dovednostId] ?? novyZaznam(dovednostId);
    zmenStav({
      ...stav,
      dovednosti: {
        ...stav.dovednosti,
        [profil.id]: {
          ...zaznamyDovednosti,
          [dovednostId]: zaznamenejPokus(dosavadni, uspesny),
        },
      },
    });
  };
  const dokonciMisi = (mise: MiseDefinice) => {
    if (!profil) return;
    zmenStav(pridejOdmenu(stav, profil.id, {
      id: mise.odmenaId, druh: 'nalepka', ziskano: new Date().toISOString(),
    }));
  };

  let obsah: ReactNode;
  if (otevrenySvet) {
    obsah = <MiseObal tokeny={tokeny} jazyk={jazyk} svetId={otevrenySvet}
      zaznamyDovednosti={zaznamyDovednosti}
      pocatecniMiseId={pocatecniMiseId}
      onPokus={zaznamenPokus} onDokonceni={dokonciMisi}
      onUkoncit={() => { setOtevrenySvet(null); setPocatecniMiseId(null); }} />;
  } else if (nastaveniOtevreno) {
    obsah = <Nastaveni tokeny={tokeny} nastaveni={stav.nastaveni}
      onZmena={(nastaveni) => zmenStav({ ...stav, nastaveni })}
      onZpet={() => setNastaveniOtevreno(false)} />;
  } else if (zalozka === 'mapa') {
    obsah = <MapaSveta tokeny={tokeny} jazyk={jazyk} licence={licence} onVyberSveta={setOtevrenySvet} />;
  } else if (zalozka === 'sbirka') {
    obsah = <Sbirka tokeny={tokeny} jazyk={jazyk}
      odmeny={stav.sbirka[profil?.id ?? ''] ?? []} />;
  } else if (zalozka === 'rodice') {
    obsah = <Rodice tokeny={tokeny} stav={stav} licence={licence}
      odemceno={rodiceOdemceno} onOdemceni={() => setRodiceOdemceno(true)}
      onNastaveni={() => setNastaveniOtevreno(true)} />;
  } else {
    obsah = <Domu tokeny={tokeny} jazyk={jazyk} profil={profil}
      onPokracovat={() => {
        // Pokracovani vede rovnou do doporucene mise Samova lesa
        // (prototyp 1. tridy); ostatni rocniky zatim na mapu.
        const doporucena = profil?.rocnik === 1
          ? doporucenaMise('samuv-les', zaznamyDovednosti)
          : undefined;
        if (doporucena) {
          setPocatecniMiseId(doporucena.id);
          setOtevrenySvet('samuv-les');
        } else setZalozka('mapa');
      }}
      onMapa={() => setZalozka('mapa')} />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: tokeny.pozadi, alignItems: 'center' }}>
      <View style={{ flex: 1, width: '100%', maxWidth: 720 }}>{obsah}</View>
      {!otevrenySvet ? (
        <SpodniNavigace tokeny={tokeny} aktivni={zalozka}
          polozky={[
            { id: 'domu', popisek: t(jazyk, 'domu') },
            { id: 'mapa', popisek: t(jazyk, 'mapa') },
            { id: 'sbirka', popisek: t(jazyk, 'sbirka') },
            { id: 'rodice', popisek: t(jazyk, 'rodice') },
          ]}
          onVyber={(z) => { setZalozka(z); setNastaveniOtevreno(false); if (z !== 'rodice') setRodiceOdemceno(false); }} />
      ) : null}
    </View>
  );
}
