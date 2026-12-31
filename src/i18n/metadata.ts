import type { Metadata } from "next"
import { OG_LOCALES, SITE_URL, type Locale } from "@/i18n/config"
import { alternatesFor, requirePath, type PageKey } from "@/i18n/paths"
import { getUi } from "@/i18n/ui"

const SHARE_IMAGE = { url: "/og-image.png", width: 1200, height: 630, alt: "Louis de Caumont" }

/** Titre, description, partage et versions traduites d'une page. */
export function pageMetadata({
  locale,
  key,
  title,
  description,
  image,
  type = "website",
}: {
  readonly locale: Locale
  readonly key: PageKey
  readonly title: string
  readonly description: string
  readonly image?: string
  readonly type?: "website" | "article"
}): Metadata {
  const images = [image ?? SHARE_IMAGE]
  return {
    title,
    description,
    alternates: alternatesFor(locale, key),
    openGraph: { title, description, type, locale: OG_LOCALES[locale], url: requirePath(locale, key), images },
    twitter: { card: "summary_large_image", title, description, images },
  }
}

/** Réglages communs d'une langue, posés par la disposition racine. */
export function rootMetadata(locale: Locale): Metadata {
  const { home } = getUi(locale)
  return {
    metadataBase: new URL(SITE_URL),
    ...pageMetadata({ locale, key: "", title: home.metaTitle, description: home.metaDescription }),
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "96x96", type: "image/x-icon" },
        { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
        { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
        { url: "/favicon-192.png", sizes: "192x192", type: "image/png" },
      ],
      shortcut: "/favicon.ico",
      apple: "/apple-touch-icon.png",
    },
  }
}
