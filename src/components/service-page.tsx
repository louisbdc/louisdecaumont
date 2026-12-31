import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { buttonClass, PageHero, type HeroImage } from "@/components/page-hero"
import type { FAQ } from "@/lib/blog"

const SITE_URL = "https://louisdecaumont.fr"

export const linkClass =
  "font-medium text-foreground underline decoration-foreground/40 underline-offset-4 hover:decoration-foreground"

export interface ServiceInfo {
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

export function serviceMetadata({ path, title, description, image }: ServiceInfo): Metadata {
  const images = [`/rendus/${image}.webp`]
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: `${SITE_URL}${path}`, type: "website", locale: "fr_FR", images },
    twitter: { card: "summary_large_image", title, description, images },
  }
}

function JsonLd({ data }: { readonly data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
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
  children,
}: {
  readonly info: ServiceInfo
  readonly intro: ReactNode
  readonly secondaryLink: { readonly href: string; readonly label: string }
  readonly faq: readonly FAQ[]
  readonly prices?: readonly PriceRange[]
  readonly contactTitle: string
  readonly contactText: string
  readonly children: ReactNode
}) {
  return (
    <article>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: info.heading,
          serviceType: info.heading,
          description: info.description,
          url: `${SITE_URL}${info.path}`,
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
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
          })),
        }}
      />

      <PageHero image={info.visual ? undefined : info.image} visual={info.visual} title={info.heading} spacious={Boolean(info.visual)} breadcrumb={[{ label: info.heading }]}>
        <p>{intro}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
          <Link href="/contact" className={buttonClass}>
            Demander un devis gratuit
          </Link>
          <Link href={secondaryLink.href} className={`inline-flex min-h-11 items-center text-lg ${linkClass}`}>
            {secondaryLink.label}
          </Link>
        </div>
      </PageHero>

      {children}

      <div className="mx-auto max-w-7xl space-y-28 px-6 pb-24 sm:space-y-40 sm:pb-32">
        <ServiceSection title="Vos questions">
          <div className="max-w-4xl space-y-3">
            {faq.map((item) => (
              <details key={item.question} className="group rounded-xl bg-card [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-6 p-6 text-xl font-semibold">
                  {item.question.replace(" ?", "\u00a0?")}
                  <span
                    aria-hidden="true"
                    className="text-2xl font-normal text-muted-foreground transition-transform duration-200 group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="max-w-3xl px-6 pb-7 text-lg leading-relaxed text-foreground/80">{item.answer}</p>
              </details>
            ))}
          </div>
        </ServiceSection>

        <section>
          <h2 className="titre-section max-w-4xl">{contactTitle}</h2>
          <p className="mt-7 mb-9 max-w-2xl text-xl leading-relaxed text-foreground/80">{contactText}</p>
          <Link href="/contact" className={buttonClass}>
            Demander un devis gratuit
          </Link>
        </section>
      </div>
    </article>
  )
}
