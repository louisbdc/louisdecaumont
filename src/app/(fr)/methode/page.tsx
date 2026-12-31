import type { Metadata } from "next"
import { alternatesFor } from "@/i18n/paths"
import { MethodPage } from "@/components/pages/method-page"

const TITLE = "Développer avec des agents IA : ma méthode | Louis de Caumont"
const DESCRIPTION =
  "Comment je développe des sites et des applications avec des agents IA : six étapes, trois relecteurs, des tests pour casser le code et une décision humaine."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: alternatesFor("fr", "methode"),
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    locale: "fr_FR",
    images: ["/og-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og-image.png"],
  },
}

export default function Methode() {
  return <MethodPage />
}
