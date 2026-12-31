import type { ReactNode } from "react"
import "../globals.css"
import { SiteDocument } from "@/components/site-document"
import { rootMetadata } from "@/i18n/metadata"

export const metadata = rootMetadata("fr")

export default function FrenchLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <SiteDocument locale="fr">{children}</SiteDocument>
}
