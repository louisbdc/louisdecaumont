import type { Metadata } from "next"
import { ContactPage } from "@/components/pages/contact-page"

export const metadata: Metadata = {
  title: "Contact : développeur web freelance à Lyon | Louis de Caumont",
  description:
    "Contactez Louis de Caumont pour discuter de votre projet web. Développeur freelance spécialisé Next.js et React. Réponse sous 48h, devis gratuit.",
  alternates: {
    canonical: "/contact",
  },
}

export default function Contact() {
  return (
    <ContactPage />
  )
}
