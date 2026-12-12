export const locales = ["tg", "ru", "en"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "tg";
export const localeCookie = "kino_locale";

export function isLocale(value: string | undefined): value is Locale {
  return value === "tg" || value === "ru" || value === "en";
}

export function t(locale: Locale, tg: string, ru: string, en: string) {
  return locale === "ru" ? ru : locale === "en" ? en : tg;
}
