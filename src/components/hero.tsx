import Link from "next/link"
import { buttonClass } from "@/components/button-class"
import { Portrait } from "@/components/portrait"
import type { Locale } from "@/i18n/config"
import { requirePath } from "@/i18n/paths"
import { getUi } from "@/i18n/ui"

export function Hero({ locale }: { readonly locale: Locale }) {
  const { home: text } = getUi(locale)
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-10 px-6 pt-32 pb-20 md:grid-cols-[1fr_320px] md:gap-16 md:pt-44 md:pb-28">
      <div>
        <h1 className="max-w-3xl text-4xl font-bold leading-[1.02] tracking-[-0.035em] text-foreground sm:text-6xl lg:text-7xl">
          {text.title}
        </h1>
        <p className="mt-6 max-w-xl text-xl leading-relaxed text-foreground/80">
          {text.text}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link
            href={requirePath(locale, "projets")}
            className={buttonClass}
          >
            {text.seeProjects}
          </Link>
          <Link
            href={requirePath(locale, "contact")}
            className="inline-flex min-h-11 items-center text-lg font-medium text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
          >
            {text.contactMe}
          </Link>
        </div>
      </div>
      <Portrait alt={text.portraitAlt} className="w-56 md:w-full" />
    </section>
  )
}
