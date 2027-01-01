"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { LOCALE_COOKIE } from "@/i18n/visitor-locale"

const ONE_YEAR = 31_536_000

interface Language {
  readonly code: string
  readonly name: string
  readonly home: string
}

/** Mène à la même page dans une autre langue : l'adresse vient des balises hreflang, sinon c'est l'accueil. */
export function LanguageLinks({
  label,
  current,
  languages,
}: {
  readonly label: string
  readonly current: string
  readonly languages: readonly Language[]
}) {
  const pathname = usePathname()
  const [versions, setVersions] = useState<Readonly<Record<string, string>>>({})

  useEffect(() => {
    const links = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang]'))
    setVersions(Object.fromEntries(links.map((link) => [link.hreflang, new URL(link.href).pathname])))
  }, [pathname])

  return (
    <nav aria-label={label} className="pb-4 text-sm">
      <ul className="flex flex-wrap gap-x-6">
        {languages.map(({ code, name, home }) => (
          <li key={code}>
            <a
              href={versions[code] ?? home}
              onClick={() => {
                document.cookie = `${LOCALE_COOKIE}=${code}; path=/; max-age=${ONE_YEAR}; samesite=lax; secure`
              }}
              hrefLang={code}
              lang={code}
              aria-current={code === current ? "true" : undefined}
              className="inline-block py-2 text-muted-foreground transition-colors hover:text-foreground aria-[current]:text-foreground"
            >
              {name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
