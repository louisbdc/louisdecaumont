import type { Locale } from "@/i18n/config"
import { requirePath } from "@/i18n/paths"
import { getUi } from "@/i18n/ui"

export interface MenuLink {
  readonly href: string
  readonly label: string
}

/** Services dans l'ordre d'affichage ; la clé sert aussi dans le dictionnaire. */
export const SERVICE_KEYS = [
  "creation-site-internet-lyon",
  "services/refonte-site-internet",
  "services/developpeur-shopify",
  "services/application-web-sur-mesure",
  "services/application-mobile",
  "modelisation-3d",
  "services/site-web-3d",
  "configurateur-3d",
  "modelisation-3d-maison",
  "visite-virtuelle-immobilier",
  "site-internet-architecte",
] as const

export function serviceLinks(locale: Locale): readonly MenuLink[] {
  const { services } = getUi(locale)
  return SERVICE_KEYS.map((key) => ({ href: requirePath(locale, key), label: services[key] }))
}

export function headerProps(locale: Locale) {
  const { nav } = getUi(locale)
  const links: readonly MenuLink[] = [
    { href: requirePath(locale, "projets"), label: nav.projects },
    { href: requirePath(locale, "methode"), label: nav.method },
    { href: requirePath(locale, "a-propos"), label: nav.about },
    { href: requirePath(locale, "creation-site-internet-lyon"), label: nav.website },
    { href: requirePath(locale, "modelisation-3d"), label: nav.modelling },
    { href: requirePath(locale, "blog"), label: nav.blog },
    { href: requirePath(locale, "contact"), label: nav.contact },
  ]
  return { home: requirePath(locale, ""), links, text: nav }
}
