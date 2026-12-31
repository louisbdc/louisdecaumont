import type { Metadata } from "next"
import { alternatesFor } from "@/i18n/paths"
import { AboutPage } from "@/components/pages/about-page"

export const metadata: Metadata = {
  title: "À propos de Louis de Caumont, développeur web freelance à Lyon",
  description:
    "Développeur web freelance à Lyon, je conçois des sites web performants et sur mesure. Next.js, React, TypeScript. Du site vitrine à la plateforme SaaS.",
  alternates: alternatesFor("fr", "a-propos"),
}

export default function APropos() {
  return (
    <AboutPage />
  )
}
