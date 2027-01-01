import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import type { Locale } from "@/i18n/config"
import { arrivalLocale, LOCALE_COOKIE } from "@/i18n/visitor-locale"

/** Adresse française vers ses traductions, calculée à la construction du site dans next.config.ts. */
const TRANSLATIONS: Readonly<Record<string, Partial<Record<Locale, string>>>> = JSON.parse(
  process.env.TRANSLATED_PATHS ?? "{}",
)

export function proxy(request: NextRequest) {
  const host = request.headers.get("host") || ""

  if (host.startsWith("www.")) {
    const url = request.nextUrl.clone()
    url.host = host.replace("www.", "")
    return NextResponse.redirect(url, 301)
  }

  // Le relais vers PostHog n'a pas à transmettre les autres cookies du site.
  if (request.nextUrl.pathname.startsWith("/relais/")) {
    const headers = new Headers(request.headers)
    headers.delete("cookie")
    return NextResponse.next({ request: { headers } })
  }

  // Seules les adresses françaises, sans langue écrite, suivent le navigateur : un lien vers /de reste en allemand.
  const versions = TRANSLATIONS[request.nextUrl.pathname]
  const locale = versions && arrivalLocale(request.headers, request.cookies.get(LOCALE_COOKIE)?.value)
  const translated = locale && versions[locale]
  if (translated) {
    const url = request.nextUrl.clone()
    url.pathname = translated
    // Temporaire et jamais gardée en cache : la réponse dépend de la personne.
    return NextResponse.redirect(url, {
      status: 307,
      headers: { "Cache-Control": "private, no-store", Vary: "Accept-Language, Cookie, Sec-Fetch-Dest, Sec-Fetch-Site" },
    })
  }

  return NextResponse.next()
}
