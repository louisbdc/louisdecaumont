import type { Metadata } from "next"
import { MethodPage } from "@/components/pages/method-page"

const TITLE = "Comment je travaille | Louis de Caumont"
const DESCRIPTION =
  "Ma façon de développer avec des agents IA : des règles écrites, une branche par tâche, trois relectures selon le risque et des tests faits pour casser."

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/methode" },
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
