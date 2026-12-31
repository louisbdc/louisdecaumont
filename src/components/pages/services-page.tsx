import Link from "next/link"
import { PageHero } from "@/components/page-hero"
import type { Locale } from "@/i18n/config"
import { SERVICE_KEYS } from "@/i18n/menus"
import { getPaths, requirePath, type PageKey } from "@/i18n/paths"
import { getUi } from "@/i18n/ui"
import { getServiceContent } from "@/lib/service-content"

const mainKeys: readonly PageKey[] = SERVICE_KEYS

/** Les pages plus ciblées : un métier ou un besoin précis. */
function getOtherPages(locale: Locale) {
  return [...getPaths(locale).keys()].flatMap((key) => {
    const page = key.startsWith("services/") && !mainKeys.includes(key) ? getServiceContent(locale, key) : null
    return page ? [page] : []
  })
}

export function ServicesPage({ locale }: { readonly locale: Locale }) {
  const { footer, services, servicesPage: text } = getUi(locale)
  return (
    <>
      <PageHero compact image="projets" title={text.title} breadcrumb={[{ label: footer.services }]} locale={locale}>
        <p>{text.text}</p>
      </PageHero>
      <ul className="mx-auto grid max-w-7xl gap-x-14 gap-y-12 px-6 py-24 sm:py-32 md:grid-cols-2">
        {SERVICE_KEYS.map((key) => (
          <li key={key}>
            <h2 className="text-3xl font-semibold tracking-tight">
              <Link href={requirePath(locale, key)} className="underline-offset-8 hover:underline">
                {services[key]}
              </Link>
            </h2>
            <p className="mt-3 max-w-xl text-lg leading-relaxed text-foreground/80">{text.summaries[key]}</p>
          </li>
        ))}
      </ul>
      <section aria-labelledby="needs" className="mx-auto max-w-7xl px-6 pb-24 sm:pb-32">
        <h2 id="needs" className="titre-section mb-10">{text.needs}</h2>
        <ul className="grid gap-x-14 gap-y-3 sm:grid-cols-2">
          {getOtherPages(locale).map(({ key, heading }) => (
            <li key={key}>
              <Link href={requirePath(locale, key)} className="inline-flex min-h-11 items-center text-xl underline-offset-8 hover:underline">
                {heading}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
