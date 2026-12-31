import type { ReactNode } from "react"
import Link from "next/link"
import { CookieSettingsButton } from "@/components/cookie-settings-button"
import { LanguageLinks } from "@/components/language-links"
import { LANGUAGE_NAMES, LOCALES, type Locale } from "@/i18n/config"
import { headerProps, serviceLinks } from "@/i18n/menus"
import { pathFor, requirePath } from "@/i18n/paths"
import { getUi } from "@/i18n/ui"
import { getAllPosts } from "@/lib/blog"

const profiles = [
  { href: "https://github.com/louisbdc", label: "GitHub" },
  { href: "https://linkedin.com/in/louis-de-caumont", label: "LinkedIn" },
] as const

const RECENT_POSTS = 4
const linkClass = "inline-block py-2 text-muted-foreground transition-colors hover:text-foreground"

function Column({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return (
    <div>
      <h2 className="mb-3 font-semibold text-foreground">{title}</h2>
      <ul>{children}</ul>
    </div>
  )
}

function LinkItems({ links }: { readonly links: readonly { readonly href: string; readonly label: string }[] }) {
  return links.map(({ href, label }) => (
    <li key={href}>
      <Link href={href} className={linkClass}>
        {label}
      </Link>
    </li>
  ))
}

export function Footer({ locale }: { readonly locale: Locale }) {
  const { footer: text, home } = getUi(locale)
  const services = serviceLinks(locale)
  const allServices = pathFor(locale, "services")
  const pages = headerProps(locale).links.filter(({ href }) => services.every((service) => service.href !== href))
  const posts = getAllPosts(locale)
    .slice(0, RECENT_POSTS)
    .map((post) => ({ href: post.path, label: post.seoTitle ?? post.title }))
  const legalLinks = (["mentions-legales", "confidentialite", "conditions"] as const).flatMap((key) => {
    // Les mentions légales n'existent qu'en français : elles restent accessibles partout.
    const href = pathFor(locale, key) ?? (key === "mentions-legales" ? requirePath("fr", key) : undefined)
    const label = { "mentions-legales": text.legal, confidentialite: text.privacy, conditions: text.terms }[key]
    return href ? [{ href, label }] : []
  })

  return (
    <footer className="relative z-10 bg-card">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-x-12 gap-y-12 py-16 sm:grid-cols-2 sm:py-20 lg:grid-cols-[1.5fr_0.8fr_1.1fr_1.4fr]">
          <div>
            <p className="text-xl font-semibold tracking-tight text-foreground">Louis de Caumont</p>
            <p className="mt-3 max-w-64 leading-relaxed text-muted-foreground">
              {text.tagline}
            </p>
            <a
              href="tel:+33769836782"
              className="mt-4 block w-fit py-2 text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
            >
              {locale === "fr" ? "07 69 83 67 82" : "+33 7 69 83 67 82"}
            </a>
            <a
              href="mailto:l2caumont@gmail.com"
              className="block w-fit py-2 text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
            >
              l2caumont@gmail.com
            </a>
            <ul className="mt-1 flex gap-6">
              {profiles.map(({ href, label }) => (
                <li key={href}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <Column title={text.site}>
            <LinkItems links={pages} />
          </Column>
          <Column title={text.services}>
            <LinkItems links={allServices ? [...services, { href: allServices, label: home.allServices }] : services} />
          </Column>
          <Column title={text.posts}>
            <LinkItems links={posts} />
          </Column>
        </div>
        <LanguageLinks
          label={text.languages}
          current={locale}
          languages={LOCALES.map((code) => ({ code, name: LANGUAGE_NAMES[code], home: requirePath(code, "") }))}
        />
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 pb-8 text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Louis de Caumont</p>
          <div className="flex flex-wrap items-center gap-x-6">
            {legalLinks.map(({ href, label }) => (
              <Link key={href} href={href} className={linkClass}>
                {label}
              </Link>
            ))}
            <CookieSettingsButton label={text.cookies} />
          </div>
        </div>
      </div>
    </footer>
  )
}
