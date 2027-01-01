import fs from "fs"
import path from "path"
import matter from "gray-matter"
import type { HeroImage } from "@/components/page-hero"
import type { Locale } from "@/i18n/config"
import { getPaths, type PageKey } from "@/i18n/paths"
import type { FAQ } from "@/lib/blog"

const CONTENT = path.join(process.cwd(), "src/content")
const REQUIRED_FIELDS = ["title", "heading", "description", "intro", "image", "contactTitle", "contactText"] as const

/** Une page écrite en MDX : service, présentation ou information. */
export interface ServiceContent {
  readonly key: PageKey
  readonly title: string
  readonly heading: string
  readonly description: string
  readonly intro: string
  /** Date de dernière modification, pour le plan du site. */
  readonly updated?: string
  readonly image: HeroImage
  /** Objet 3D affiché à la place de l'image. */
  readonly vignette?: "exploded" | "team"
  readonly prices?: "sites" | "apps"
  readonly related: readonly PageKey[]
  readonly faq: readonly FAQ[]
  readonly contactTitle: string
  readonly contactText: string
  readonly content: string
}

function fileFor(locale: Locale, key: PageKey) {
  return path.join(CONTENT, locale === "fr" ? "" : `i18n/${locale}`, `${key}.mdx`)
}

export function getServiceContent(locale: Locale, key: PageKey): ServiceContent | null {
  const file = fileFor(locale, key)
  if (!fs.existsSync(file)) return null
  const { data, content } = matter(fs.readFileSync(file, "utf-8"))
  const missing = REQUIRED_FIELDS.filter((field) => !data[field])
  if (missing.length > 0) throw new Error(`Page ${locale}/${key} : champs manquants (${missing.join(", ")})`)
  const fields = data as Omit<ServiceContent, "key" | "content">
  return { ...fields, related: fields.related ?? [], faq: fields.faq ?? [], key, content }
}

/** Retrouve la clé d'une page à partir de son adresse publique. */
export function keyForPath(locale: Locale, pathname: string): PageKey | undefined {
  return [...getPaths(locale)].find(([, found]) => found === pathname)?.[0]
}
