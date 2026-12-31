import Link from "next/link"
import type { Locale } from "@/i18n/config"
import { serviceLinks } from "@/i18n/menus"
import { pathFor } from "@/i18n/paths"
import { getUi } from "@/i18n/ui"

export function ServicesSection({ locale }: { readonly locale: Locale }) {
  const all = pathFor(locale, "services")
  return (
    <section className="mx-auto max-w-7xl px-6 py-28 sm:py-36">
      <h2 className="titre-section max-w-4xl">{getUi(locale).home.servicesTitle}</h2>
      <ul className="mt-14 space-y-6">
        {serviceLinks(locale).map(({ href, label }) => (
          <li key={href}>
            <Link href={href} className="text-3xl font-semibold tracking-tight underline-offset-8 hover:underline sm:text-4xl">
              {label}
            </Link>
          </li>
        ))}
      </ul>
      {all && (
        <Link href={all} className="mt-12 inline-flex min-h-11 items-center text-lg underline underline-offset-8">
          {getUi(locale).home.allServices}
        </Link>
      )}
    </section>
  )
}
