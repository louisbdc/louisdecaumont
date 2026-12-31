import Image from "next/image"
import Link from "next/link"
import { buttonClass } from "@/components/button-class"
import type { Locale } from "@/i18n/config"
import { requirePath } from "@/i18n/paths"
import { getUi } from "@/i18n/ui"

export function ContactSection({ locale }: { readonly locale: Locale }) {
  const { home: text } = getUi(locale)
  return (
    <section id="contact" className="relative isolate flex min-h-[90svh] items-end overflow-hidden md:items-center">
      <Image src="/rendus/contact.webp" alt="" fill sizes="100vw" className="-z-20 object-cover object-[70%_50%]" />
      <div className="voile absolute inset-0 -z-10" />
      <div className="mx-auto w-full max-w-7xl px-6 py-20">
        <h2 className="titre-page max-w-3xl">{text.contactTitle}</h2>
        <p className="mt-7 max-w-md text-xl leading-relaxed text-foreground/85">
          {text.contactText}
        </p>
        <Link href={requirePath(locale, "contact")} className={`mt-9 ${buttonClass}`}>
          {text.contactButton}
        </Link>
      </div>
    </section>
  )
}
