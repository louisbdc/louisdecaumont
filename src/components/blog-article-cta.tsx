import Link from "next/link"
import { buttonClass } from "@/components/button-class"
import type { Locale } from "@/i18n/config"
import { requirePath } from "@/i18n/paths"
import { getUi } from "@/i18n/ui"

export function BlogArticleCTA({ locale }: { readonly locale: Locale }) {
  const { post: text } = getUi(locale)
  return (
    <div
      className="mt-16 rounded-2xl bg-card p-8"
    >
      <h2 className="text-xl font-bold text-foreground sm:text-2xl">
        {text.ctaTitle}
      </h2>
      <p className="mt-2 text-muted-foreground">
        {text.ctaText}
      </p>
      <Link
        href={requirePath(locale, "contact")}
        className={`mt-7 ${buttonClass}`}
      >
        {text.ctaButton}
      </Link>
    </div>
  )
}
