import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import type { Locale } from "@/i18n/config"
import { requirePath } from "@/i18n/paths"
import { getUi } from "@/i18n/ui"

export function BlogAuthorBio({ locale }: { readonly locale: Locale }) {
  const { post: text, identity } = getUi(locale)
  return (
    <aside
      aria-label={text.authorLabel}
      className="my-16 flex flex-col gap-6 rounded-2xl bg-card p-6 sm:flex-row sm:items-center sm:gap-8 sm:p-8"
    >
      <Image
        src="/louis-de-caumont-2026.webp"
        alt={text.authorAlt}
        width={96}
        height={112}
        className="h-24 w-24 shrink-0 rounded-xl object-cover sm:h-28 sm:w-28"
      />
      <div className="flex-1">
        <p className="text-base font-semibold text-foreground">
          Louis de Caumont
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {identity}
        </p>
        <Link
          href={requirePath(locale, "a-propos")}
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-foreground hover:underline"
        >
          {text.authorLink}
          <ArrowRight size={14} />
        </Link>
      </div>
    </aside>
  )
}
