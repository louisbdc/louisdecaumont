import type { Metadata } from "next"
import Link from "next/link"
import "./globals.css"
import { buttonClass } from "@/components/button-class"
import { SiteDocument } from "@/components/site-document"
import { getUi } from "@/i18n/ui"

const { notFound: text } = getUi("fr")

export const metadata: Metadata = { title: `${text.title} | Louis de Caumont`, robots: { index: false } }

export default function GlobalNotFound() {
  return (
    <SiteDocument locale="fr">
      <div className="mx-auto max-w-7xl px-6 pt-44 pb-32">
        <h1 className="titre-page">{text.title}</h1>
        <p className="mt-6 text-xl text-foreground/80">{text.text}</p>
        <Link href="/" className={`mt-10 ${buttonClass}`}>
          {text.home}
        </Link>
      </div>
    </SiteDocument>
  )
}
