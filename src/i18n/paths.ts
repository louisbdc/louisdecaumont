import fs from "fs"
import path from "path"
import matter from "gray-matter"
import type { Metadata } from "next"
// Chemins relatifs : next.config.ts charge aussi ce fichier, et n'y comprend pas « @/ ».
import { LOCALES, SITE_URL, type Locale } from "./config"
import { getUi } from "./ui"

const CONTENT = path.join(process.cwd(), "src/content")

/**
 * Une page a la même clé dans toutes les langues : son adresse française sans la barre de début.
 * Exemples : "" (accueil), "configurateur-3d", "blog/refonte-site-web", "projets/vauvel".
 */
export type PageKey = string

const FRENCH_PAGES: readonly PageKey[] = [
  "",
  "a-propos",
  "blog",
  "conditions",
  "confidentialite",
  "configurateur-3d",
  "contact",
  "creation-site-internet-lyon",
  "mentions-legales",
  "methode",
  "modelisation-3d",
  "modelisation-3d-maison",
  "projets",
  "services",
  "site-internet-architecte",
  "visite-virtuelle-immobilier",
]

function listFiles(folder: string): readonly string[] {
  const directory = path.join(CONTENT, folder)
  if (!fs.existsSync(directory)) return []
  return fs
    .readdirSync(directory)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => file.replace(".mdx", ""))
}

function frenchPaths(): ReadonlyMap<PageKey, string> {
  const keys = [
    ...FRENCH_PAGES,
    ...listFiles("services").map((slug) => `services/${slug}`),
    ...listFiles("blog").map((slug) => `blog/${slug}`),
    ...listFiles("projets").map((slug) => `projets/${slug}`),
  ]
  return new Map(keys.map((key) => [key, `/${key}`]))
}

function foreignPaths(locale: Locale): ReadonlyMap<PageKey, string> {
  const { slugs } = getUi(locale)
  const slugOf = (key: PageKey) => {
    const file = path.join(CONTENT, "i18n", locale, `${key}.mdx`)
    return (matter(fs.readFileSync(file, "utf-8")).data.slug as string | undefined) ?? key.split("/").at(-1)
  }
  const inFolder = (folder: string, prefix: string) =>
    listFiles(`i18n/${locale}/${folder}`).map((name): [PageKey, string] => {
      const key = folder ? `${folder}/${name}` : name
      return [key, `${prefix}/${slugOf(key)}`]
    })
  const entries: readonly [PageKey, string][] = [
    ["", `/${locale}`],
    ["contact", `/${locale}/${slugs.contact}`],
    ["projets", `/${locale}/${slugs.projects}`],
    ["blog", `/${locale}/blog`],
    ["services", `/${locale}/${slugs.services}`],
    ...inFolder("", `/${locale}`),
    ...inFolder("services", `/${locale}`),
    ...inFolder("blog", `/${locale}/blog`),
    ...inFolder("projets", `/${locale}/${slugs.projects}`),
  ]
  const paths = new Map(entries)
  if (new Set(paths.values()).size !== paths.size) throw new Error(`Deux pages ont la même adresse en « ${locale} »`)
  return paths
}

const cache = new Map<Locale, ReadonlyMap<PageKey, string>>()

export function getPaths(locale: Locale): ReadonlyMap<PageKey, string> {
  const known = process.env.NODE_ENV === "production" ? cache.get(locale) : undefined
  if (known) return known
  const paths = locale === "fr" ? frenchPaths() : foreignPaths(locale)
  cache.set(locale, paths)
  return paths
}

/** Adresse d'une page dans une langue, ou rien si elle n'y est pas traduite. */
export const pathFor = (locale: Locale, key: PageKey) => getPaths(locale).get(key)

/** Pour les liens de menus : une page prévue qui manque doit arrêter la construction du site. */
export function requirePath(locale: Locale, key: PageKey): string {
  const found = pathFor(locale, key)
  if (!found) throw new Error(`Page « ${key} » absente en « ${locale} »`)
  return found
}

/** Traduit un lien écrit avec l'adresse française ; l'ancre est gardée. */
export function localizeHref(locale: Locale, href: string): string | undefined {
  if (locale === "fr" || !href.startsWith("/") || href.startsWith("/downloads/")) return href
  const [pathname, hash] = href.split("#")
  const found = pathFor(locale, pathname.slice(1))
  return found && (hash ? `${found}#${hash}` : found)
}

/** Balises hreflang : chaque version cite toutes les autres et elle-même. */
export function languagesFor(key: PageKey): Record<string, string> | undefined {
  const versions = LOCALES.flatMap((locale) => {
    const found = pathFor(locale, key)
    return found ? [[locale, `${SITE_URL}${found}`] as const] : []
  })
  if (versions.length < 2) return undefined
  const languages = Object.fromEntries(versions)
  return { ...languages, "x-default": languages.en ?? versions[0][1] }
}

export function alternatesFor(locale: Locale, key: PageKey): NonNullable<Metadata["alternates"]> {
  return { canonical: requirePath(locale, key), languages: languagesFor(key) }
}
