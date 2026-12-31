import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { BlogPage } from "@/components/pages/blog-page"
import { ContactScreen } from "@/components/pages/contact-screen"
import { ContentPage } from "@/components/pages/content-page"
import { ProjectsPage } from "@/components/pages/projects-page"
import { ServicesPage } from "@/components/pages/services-page"
import { FOREIGN_LOCALES, isForeignLocale, type Locale } from "@/i18n/config"
import { pageMetadata } from "@/i18n/metadata"
import { getPaths, type PageKey } from "@/i18n/paths"
import { getUi } from "@/i18n/ui"
import { getServiceContent, keyForPath } from "@/lib/service-content"

interface PageProps {
  readonly params: Promise<{ lang: string; slug: string }>
}

export const dynamicParams = false

export function generateStaticParams() {
  return FOREIGN_LOCALES.flatMap((lang) =>
    [...getPaths(lang).values()]
      .map((pathname) => pathname.split("/").slice(2))
      .filter((parts) => parts.length === 1)
      .map(([slug]) => ({ lang, slug })),
  )
}

async function resolve({ params }: PageProps): Promise<{ locale: Locale; key: PageKey }> {
  const { lang, slug } = await params
  if (!isForeignLocale(lang)) notFound()
  const key = keyForPath(lang, `/${lang}/${slug}`)
  if (key === undefined) notFound()
  return { locale: lang, key }
}

/** Pages dont les textes viennent du dictionnaire. */
const LISTS = { projets: "projectsPage", blog: "blogPage", contact: "contactPage", services: "servicesPage" } as const
const isList = (key: PageKey): key is keyof typeof LISTS => key in LISTS

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { locale, key } = await resolve(props)
  if (isList(key)) {
    const { metaTitle, metaDescription } = getUi(locale)[LISTS[key]]
    return pageMetadata({ locale, key, title: metaTitle, description: metaDescription })
  }
  const page = getServiceContent(locale, key)
  if (!page) return {}
  return pageMetadata({ locale, key, title: page.title, description: page.description, image: `/rendus/${page.image}.webp` })
}

export default async function LocalizedPage(props: PageProps) {
  const { locale, key } = await resolve(props)
  if (key === "projets") return <ProjectsPage locale={locale} />
  if (key === "blog") return <BlogPage locale={locale} />
  if (key === "services") return <ServicesPage locale={locale} />
  if (key === "contact") return <ContactScreen locale={locale} />
  const page = getServiceContent(locale, key)
  if (!page) notFound()
  return <ContentPage page={page} locale={locale} />
}
