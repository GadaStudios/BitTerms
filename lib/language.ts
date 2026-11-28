import { DE, ES, FR, TZ, US } from "country-flag-icons/react/3x2";
import type { ElementType } from "react";

type FlagComponent = ElementType;

/** Only the flags we actually ship, so the bundle stays small. */
const FLAGS: Record<string, FlagComponent> = {
  US,
  ES,
  FR,
  DE,
  TZ,
} as Record<string, FlagComponent>;

const fallbackMap: Record<string, string> = {
  en: "US",
  es: "ES",
  fr: "FR",
  de: "DE",
  sw: "TZ",
};

export const getFlag = (locale: string): FlagComponent | null => {
  const parts = locale.split("-");
  const countryCode = parts[1]?.toUpperCase() || fallbackMap[locale];

  return countryCode ? (FLAGS[countryCode] ?? null) : null;
};

export const getLanguageName = (locale: string, displayLocale = "en") => {
  const display = new Intl.DisplayNames([displayLocale], {
    type: "language",
  });

  return display.of(locale);
};
