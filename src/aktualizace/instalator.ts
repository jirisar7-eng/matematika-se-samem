// Sestaveni Android intentu pro systemovy instalator APK.
// Data a MIME typ musi byt primo v intentu (ne v extras), jinak Android
// APK nepozna a nabidne libovolne aplikace misto instalatoru
// (vada 0.9.8, screenshot Jiriho 25. 12. 2026).

export const AKCE_INSTALATORU = 'android.intent.action.VIEW';
export const TYP_APK = 'application/vnd.android.package-archive';
// Intent.FLAG_GRANT_READ_URI_PERMISSION
export const FLAG_GRANT_READ_URI_PERMISSION = 1;

export interface IntentInstalatoru {
  action: string;
  params: { data: string; type: string; flags: number };
}

export function intentInstalatoru(contentUri: string): IntentInstalatoru {
  return {
    action: AKCE_INSTALATORU,
    params: {
      data: contentUri,
      type: TYP_APK,
      flags: FLAG_GRANT_READ_URI_PERMISSION,
    },
  };
}
