import type { Metadata } from "next"
import type { ReactNode } from "react"
import { notFound } from "next/navigation"
import "../globals.css"
import { SiteDocument } from "@/components/site-document"
import { FOREIGN_LOCALES, isForeignLocale } from "@/i18n/config"
import { rootMetadata } from "@/i18n/metadata"

interface LayoutProps {
  readonly params: Promise<{ lang: string }>
  readonly children: ReactNode
}

export const dynamicParams = false

export function generateStaticParams() {
  return FOREIGN_LOCALES.map((lang) => ({ lang }))
}

export async function generateMetadata({ params }: Pick<LayoutProps, "params">): Promise<Metadata> {
  const { lang } = await params
  return isForeignLocale(lang) ? rootMetadata(lang) : {}
}

export default async function LocaleLayout({ params, children }: LayoutProps) {
  const { lang } = await params
  if (!isForeignLocale(lang)) notFound()
  return <SiteDocument locale={lang}>{children}</SiteDocument>
}
