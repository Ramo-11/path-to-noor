export interface LocaleText {
  en: string;
  ar: string;
  es: string;
}

export interface SundayClassInfo {
  startTime: string;
  durationMinutes: number;
  timeZone: string;
  joinUrl: string;
  place: string;
  note: LocaleText;
}

export interface KitInfo {
  open: boolean;
  note: LocaleText;
}

export interface LaunchInfo {
  sundayClass: SundayClassInfo;
  kit: KitInfo;
}

const EMPTY_TEXT: LocaleText = { en: "", ar: "", es: "" };

export const DEFAULT_LAUNCH_INFO: LaunchInfo = {
  sundayClass: {
    startTime: "",
    durationMinutes: 60,
    timeZone: "America/Indiana/Indianapolis",
    joinUrl: "",
    place: "",
    note: EMPTY_TEXT,
  },
  kit: { open: true, note: EMPTY_TEXT },
};

export function textFor(value: LocaleText, locale: string): string {
  const own = locale === "ar" ? value.ar : locale === "es" ? value.es : value.en;
  return own || value.en;
}
