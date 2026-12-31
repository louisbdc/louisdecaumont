import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { buttonClass, PageHero, type HeroImage } from "@/components/page-hero"
import { FaqSection } from "@/components/faq-section"
import { JsonLd } from "@/components/json-ld"
import { SITE_URL, type Locale } from "@/i18n/config"
import { pageMetadata } from "@/i18n/metadata"
import { requirePath } from "@/i18n/paths"
import { getUi } from "@/i18n/ui"
import type { FAQ } from "@/lib/blog"

export const linkClass =
  "font-medium text-foreground underline decoration-foreground/40 underline-offset-4 hover:decoration-foreground"

export interface ServiceInfo {
  /** Adresse française, commune à toutes les langues : c'est la clé de la page. */
  readonly path: string
  /** Balise title. */
  readonly title: string
  readonly heading: string
  readonly description: string
  readonly image: HeroImage
  /** Objet 3D qui remplace l'image en tête ; l'image sert encore au partage. */
  readonly visual?: ReactNode
}

export interface PriceRange {
  readonly name: string
  readonly description: string
  readonly minPrice: number
  readonly maxPrice: number
}

export function serviceMetadata({ path, title, description, image }: ServiceInfo, locale: Locale = "fr"): Metadata {
  return pageMetadata({ locale, key: path.slice(1), title, description, image: `/rendus/${image}.webp` })
}

export function ServiceSection({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return (
    <section>
      <h2 className="titre-section max-w-4xl">{title}</h2>
      <div className="mt-10">{children}</div>
    </section>
  )
}

/** Texte courant d'une section, à une largeur confortable. */
export function Prose({ children }: { readonly children: ReactNode }) {
  return <div className="max-w-2xl space-y-5 text-lg leading-relaxed text-foreground/80">{children}</div>
}

/** Page de service : tête, contenu, questions, contact, et les données structurées qui vont avec. */
export function ServicePage({
  info,
  intro,
  secondaryLink,
  faq,
  prices = [],
  contactTitle,
  contactText,
  locale = "fr",
  children,
}: {
  readonly info: ServiceInfo
  readonly intro: ReactNode
  readonly secondaryLink?: { readonly href: string; readonly label: string }
  readonly faq: readonly FAQ[]
  readonly prices?: readonly PriceRange[]
  readonly contactTitle: string
  readonly contactText: string
  readonly locale?: Locale
  readonly children: ReactNode
}) {
  const { service: text } = getUi(locale)
  const contact = requirePath(locale, "contact")
  return (
    <article>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: info.heading,
          serviceType: info.heading,
          description: info.description,
          url: `${SITE_URL}${requirePath(locale, info.path.slice(1))}`,
          image: `${SITE_URL}/rendus/${info.image}.webp`,
          provider: { "@id": `${SITE_URL}/#service` },
          areaServed: [
            { "@type": "City", name: "Lyon" },
            { "@type": "Country", name: "France" },
          ],
          ...(prices.length > 0 && {
            offers: prices.map(({ name, description, minPrice, maxPrice }) => ({
              "@type": "Offer",
              name,
              description,
              priceSpecification: { "@type": "PriceSpecification", priceCurrency: "EUR", minPrice, maxPrice },
            })),
          }),
        }}
      />
      <PageHero image={info.visual ? undefined : info.image} visual={info.visual} title={info.heading} spacious={Boolean(info.visual)} breadcrumb={[{ label: info.heading }]} locale={locale}>
        <p>{intro}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
          <Link href={contact} className={buttonClass}>
            {text.quote}
          </Link>
          {secondaryLink && (
            <Link href={secondaryLink.href} className={`inline-flex min-h-11 items-center text-lg ${linkClass}`}>
              {secondaryLink.label}
            </Link>
          )}
        </div>
      </PageHero>

      {children}

      <div className="mx-auto max-w-7xl space-y-28 px-6 pb-24 sm:space-y-40 sm:pb-32">
        {faq.length > 0 && <FaqSection items={faq} title={text.faqTitle} />}

        <section>
          <h2 className="titre-section max-w-4xl">{contactTitle}</h2>
          <p className="mt-7 mb-9 max-w-2xl text-xl leading-relaxed text-foreground/80">{contactText}</p>
          <Link href={contact} className={buttonClass}>
            {text.quote}
          </Link>
        </section>
      </div>
    </article>
  )
}
