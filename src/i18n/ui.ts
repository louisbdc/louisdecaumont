import de from "../content/i18n/de/ui.json"
import en from "../content/i18n/en/ui.json"
import es from "../content/i18n/es/ui.json"
import fr from "../content/i18n/fr/ui.json"
import it from "../content/i18n/it/ui.json"
import nl from "../content/i18n/nl/ui.json"
import type { Locale } from "./config"

export type Ui = typeof fr

// Une clé manquante dans une langue empêche le site de se construire.
const DICTIONARIES: Readonly<Record<Locale, Ui>> = { fr, en, es, de, it, nl }

export const getUi = (locale: Locale): Ui => DICTIONARIES[locale]

/** Remplace {nom} par sa valeur. */
export function fill(text: string, values: Readonly<Record<string, string | number>>) {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match))
}
