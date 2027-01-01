import type { ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { MDXRemote } from "next-mdx-remote/rsc"
import remarkGfm from "remark-gfm"
import { BriefBuilder } from "@/components/brief-builder"
import { ImageCompare } from "@/components/image-compare"
import { ImagePicker } from "@/components/image-picker"
import { articleComponents } from "@/components/mdx-components"
import { ProjectCard } from "@/components/project-card"
import { linkClass, ServicePage, type PriceRange } from "@/components/service-page"
import { ReleaseVignette, Vignette } from "@/components/vignette"
import type { Locale } from "@/i18n/config"
import { pathFor, type PageKey } from "@/i18n/paths"
import { fill, getUi } from "@/i18n/ui"
import { getPostByKey } from "@/lib/blog"
import { getAllProjects } from "@/lib/projects"
import { getServiceContent, type ServiceContent } from "@/lib/service-content"

const SITE_PRICES = [
  { min: 3000, max: 8000 },
  { min: 8000, max: 25000 },
  { min: 4000, max: 12000 },
  { min: 10000, max: 40000 },
] as const

const APP_PRICES = [
  { min: 5000, max: 12000 },
  { min: 12000, max: 30000 },
  { min: 30000, max: 60000 },
] as const

const FLOORS = [
  { key: "tile", src: "/screenshots/3d-terrasse-carrelage.webp" },
  { key: "concrete", src: "/screenshots/3d-terrasse-beton.webp" },
  { key: "gravel", src: "/screenshots/3d-terrasse-gravillons.webp" },
] as const

const textClass = "max-w-2xl text-lg leading-relaxed text-foreground/80"

interface Offer extends PriceRange {
  readonly delay: string
}

function getOffers(locale: Locale, kind: ServiceContent["prices"]): readonly Offer[] {
  const { offers, appOffers } = getUi(locale)
  if (kind === "sites") {
    return SITE_PRICES.map(({ min, max }, index) => {
      const { title, description, delay } = offers[index]
      return { name: title, description, delay, minPrice: min, maxPrice: max }
    })
  }
  return APP_PRICES.map(({ min, max }, index) => {
    const { title, description } = appOffers[index]
    return { name: title, description, delay: "", minPrice: min, maxPrice: max }
  })
}

interface CompareProps {
  readonly label: string
  readonly before: string
  readonly after: string
  readonly beforelabel?: string
  readonly afterlabel?: string
}

function PriceList({ locale, offers }: { readonly locale: Locale; readonly offers: readonly Offer[] }) {
  const { service } = getUi(locale)
  const amount = (value: number) => value.toLocaleString(locale, { useGrouping: "always" })
  return (
    <div className="mt-10 space-y-14">
      {offers.map((offer) => (
        <div key={offer.name} className="grid gap-x-14 gap-y-4 md:grid-cols-[1.35fr_1fr]">
          <div>
            <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">{offer.name}</h3>
            <p className="mt-3 max-w-xl text-lg leading-relaxed text-foreground/80">{offer.description}</p>
          </div>
          <div className="md:text-right">
            <p className="text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
              {fill(service.priceRange, { min: amount(offer.minPrice), max: amount(offer.maxPrice) })}
            </p>
            {offer.delay && <p className="mt-2 text-lg text-muted-foreground">{offer.delay}</p>}
          </div>
        </div>
      ))}
    </div>
  )
}

/** Balises utilisables dans les fichiers MDX des pages de service. */
function contentComponents(locale: Locale, offers: readonly Offer[]) {
  const { brief, floors, objects, service } = getUi(locale)
  return {
    ...articleComponents(locale),
    h2: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
      <h2 className="titre-section mt-28 mb-10 max-w-4xl first:mt-0 sm:mt-40" {...props} />
    ),
    h3: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
      <h3 className="mt-10 mb-3 text-2xl font-semibold tracking-tight first:mt-0" {...props} />
    ),
    p: (props: React.HTMLAttributes<HTMLParagraphElement>) => <p className={`mb-5 ${textClass}`} {...props} />,
    ul: (props: React.HTMLAttributes<HTMLUListElement>) => (
      <ul className={`mb-6 list-disc space-y-3 pl-5 marker:text-muted-foreground ${textClass}`} {...props} />
    ),
    ol: (props: React.HTMLAttributes<HTMLOListElement>) => (
      <ol className={`mb-6 list-decimal space-y-3 pl-6 marker:text-muted-foreground ${textClass}`} {...props} />
    ),
    Columns: ({ children }: { readonly children: ReactNode }) => (
      <div className="grid gap-x-14 gap-y-12 md:grid-cols-2">{children}</div>
    ),
    Column: ({ title, children }: { readonly title: string; readonly children: ReactNode }) => (
      <div>
        <h3 className="mb-3 text-2xl font-semibold tracking-tight">{title}</h3>
        {children}
      </div>
    ),
    BriefBuilder: () => <BriefBuilder text={brief} />,
    Prices: () => <PriceList locale={locale} offers={offers} />,
    Projects: ({ names }: { readonly names: string }) => {
      const wanted = names.split(",").map((name) => name.trim())
      const projects = getAllProjects(locale).filter(({ slug }) => wanted.includes(slug))
      return (
        <ul className="mb-12 grid gap-x-12 gap-y-14 last:mb-0 sm:grid-cols-2">
          {projects.map((project) => (
            <li key={project.slug}>
              <ProjectCard project={project} locale={locale} />
            </li>
          ))}
        </ul>
      )
    },
    Picture: ({ src, alt }: { readonly src: string; readonly alt: string }) => (
      <Image
        src={src}
        alt={alt}
        width={1280}
        height={800}
        sizes="(max-width: 1280px) 100vw, 1232px"
        className="my-10 aspect-[16/10] w-full rounded-xl object-cover object-top"
      />
    ),
    Floors: () => (
      <div className="mb-10">
        <ImagePicker
          legend={floors.legend}
          options={FLOORS.map(({ key, src }) => ({
            src,
            label: floors[key],
            alt: fill(floors.alt, { name: floors[key].toLocaleLowerCase(locale) }),
          }))}
        />
      </div>
    ),
    Objects: () => (
      <ul className="grid gap-x-12 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
        <li>
          <Vignette name="padlock" className="aspect-square" />
          <h3 className="mt-4 text-2xl font-semibold tracking-tight">{objects.padlock}</h3>
        </li>
        <li>
          <ReleaseVignette label={objects.press} className="aspect-square" />
          <h3 className="mt-4 text-2xl font-semibold tracking-tight">{objects.release}</h3>
        </li>
        <li>
          <Vignette name="critic" className="aspect-square mask-b-from-70%" />
          <h3 className="mt-4 text-2xl font-semibold tracking-tight">{objects.critic}</h3>
        </li>
      </ul>
    ),
    Compare: ({ label, before, after, beforelabel = service.before, afterlabel = service.after }: CompareProps) => (
      <div className="mb-10">
        <ImageCompare
          label={label}
          before={{ src: before, alt: beforelabel, label: beforelabel }}
          after={{ src: after, alt: afterlabel, label: afterlabel }}
        />
      </div>
    ),
    /** options : « Nom|/image.webp; Nom|/image.webp » (MDX ne transmet ici que du texte). */
    Picker: ({ legend, options, alt }: { readonly legend: string; readonly options: string; readonly alt: string }) => (
      <div className="mb-10">
        <ImagePicker
          legend={legend}
          options={options.split(";").map((option) => {
            const [label, src] = option.trim().split("|")
            return { label, src, alt: `${alt} ${label.toLocaleLowerCase(locale)}` }
          })}
        />
      </div>
    ),
  }
}

function RelatedPages({ locale, keys }: { readonly locale: Locale; readonly keys: readonly PageKey[] }) {
  const links = keys.flatMap((key) => {
    const href = pathFor(locale, key)
    const label = relatedLabel(locale, key)
    return href && label ? [{ href, label }] : []
  })
  if (links.length === 0) return null
  return (
    <nav aria-labelledby="related" className="mt-28 sm:mt-40">
      <h2 id="related" className="titre-section mb-10 max-w-4xl">
        {getUi(locale).service.related}
      </h2>
      <ul className="space-y-3">
        {links.map(({ href, label }) => (
          <li key={href}>
            <Link href={href} className={`inline-flex min-h-11 items-center text-xl ${linkClass}`}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function relatedLabel(locale: Locale, key: PageKey): string | undefined {
  if (key.startsWith("blog/")) return getPostByKey(key.slice("blog/".length), locale)?.title
  if (key.startsWith("projets/")) return getAllProjects(locale).find(({ slug }) => key === `projets/${slug}`)?.title
  const services: Readonly<Record<string, string>> = getUi(locale).services
  return services[key] ?? getServiceContent(locale, key)?.heading
}

/** Une page de service, de présentation ou d'information écrite en MDX. */
export function ContentPage({ page, locale }: { readonly page: ServiceContent; readonly locale: Locale }) {
  const offers = page.prices ? getOffers(locale, page.prices) : []
  return (
    <ServicePage
      locale={locale}
      info={{
        path: `/${page.key}`,
        title: page.title,
        heading: page.heading,
        description: page.description,
        image: page.image,
        visual: page.vignette && (
          <Vignette
            name={page.vignette}
            className="absolute top-14 right-0 -z-[5] h-[34%] md:top-14 md:h-[calc(100%-3.5rem)] md:w-[46%]!"
          />
        ),
      }}
      intro={page.intro}
      faq={page.faq}
      prices={offers}
      contactTitle={page.contactTitle}
      contactText={page.contactText}
    >
      <div className="mx-auto max-w-7xl px-6 py-24 sm:py-32">
        <MDXRemote
          source={page.content}
          components={contentComponents(locale, offers)}
          options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
        />
        <RelatedPages locale={locale} keys={page.related} />
      </div>
    </ServicePage>
  )
}
