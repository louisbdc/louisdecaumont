import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ContentPage } from "@/components/pages/content-page"
import { pageMetadata } from "@/i18n/metadata"
import { getPaths } from "@/i18n/paths"
import { getServiceContent } from "@/lib/service-content"

interface PageProps {
  readonly params: Promise<{ slug: string }>
}

export const dynamicParams = false

export function generateStaticParams() {
  return [...getPaths("fr").keys()]
    .filter((key) => key.startsWith("services/"))
    .map((key) => ({ slug: key.replace("services/", "") }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const key = `services/${(await params).slug}`
  const page = getServiceContent("fr", key)
  if (!page) return {}
  return pageMetadata({ locale: "fr", key, title: page.title, description: page.description, image: `/rendus/${page.image}.webp` })
}

export default async function ServiceContentPage({ params }: PageProps) {
  const page = getServiceContent("fr", `services/${(await params).slug}`)
  if (!page) notFound()
  return <ContentPage page={page} locale="fr" />
}
