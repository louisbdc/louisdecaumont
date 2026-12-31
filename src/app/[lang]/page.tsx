import { notFound } from "next/navigation"
import { HomePage } from "@/components/pages/home-page"
import { isForeignLocale } from "@/i18n/config"

export default async function Home({ params }: { readonly params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!isForeignLocale(lang)) notFound()
  return <HomePage locale={lang} />
}
