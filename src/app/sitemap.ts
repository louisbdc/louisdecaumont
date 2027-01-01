import type { MetadataRoute } from "next"
import { LOCALES, SITE_URL, type Locale } from "@/i18n/config"
import { getPaths, languagesFor, type PageKey } from "@/i18n/paths"
import { getAllPosts } from "@/lib/blog"
import { getServiceContent } from "@/lib/service-content"

const UPDATED = "2026-12-31"

/** Importance d'une page d'après sa place dans le site. */
function priorityOf(key: PageKey) {
  if (key === "") return 1
  if (["conditions", "confidentialite", "mentions-legales"].includes(key)) return 0.3
  if (key.startsWith("blog/")) return 0.8
  if (key.startsWith("projets/")) return 0.7
  return 0.9
}

export default function sitemap(): MetadataRoute.Sitemap {
  const postDates = new Map(getAllPosts().map((post) => [`blog/${post.key}`, post.updated ?? post.date]))
  const updatedOn = (locale: Locale, key: PageKey) => {
    if (key.startsWith("services/")) return getServiceContent(locale, key)?.updated
    return locale === "fr" ? postDates.get(key) : undefined
  }
  return LOCALES.flatMap((locale) =>
    [...getPaths(locale)].map(([key, pathname]) => ({
      url: pathname === "/" ? SITE_URL : `${SITE_URL}${pathname}`,
      lastModified: new Date(updatedOn(locale, key) ?? UPDATED),
      changeFrequency: "monthly" as const,
      priority: priorityOf(key),
      alternates: { languages: languagesFor(key) },
    })),
  )
}
