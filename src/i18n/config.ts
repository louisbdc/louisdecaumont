export const LOCALES = ["fr", "en", "es", "de", "it", "nl"] as const
export type Locale = (typeof LOCALES)[number]

/** Le français vit à la racine du site ; les autres langues sous /en, /es, etc. */
export const FOREIGN_LOCALES: readonly Locale[] = LOCALES.filter((locale) => locale !== "fr")

export const SITE_URL = "https://louisdecaumont.fr"

export const LANGUAGE_NAMES: Readonly<Record<Locale, string>> = {
  fr: "Français",
  en: "English",
  es: "Español",
  de: "Deutsch",
  it: "Italiano",
  nl: "Nederlands",
}

export const OG_LOCALES: Readonly<Record<Locale, string>> = {
  fr: "fr_FR",
  en: "en_GB",
  es: "es_ES",
  de: "de_DE",
  it: "it_IT",
  nl: "nl_NL",
}

export function isForeignLocale(value: string): value is Locale {
  return (FOREIGN_LOCALES as readonly string[]).includes(value)
}
