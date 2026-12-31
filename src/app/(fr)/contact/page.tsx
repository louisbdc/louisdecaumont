import type { Metadata } from "next"
import { alternatesFor } from "@/i18n/paths"
import { ContactScreen } from "@/components/pages/contact-screen"

export const metadata: Metadata = {
  title: "Contact : développeur web freelance à Lyon | Louis de Caumont",
  description:
    "Contactez Louis de Caumont pour discuter de votre projet web. Développeur freelance spécialisé Next.js et React. Réponse sous 48h, devis gratuit.",
  alternates: alternatesFor("fr", "contact"),
}

export default function Contact() {
  return (
    <ContactScreen locale="fr" />
  )
}
