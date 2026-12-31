import { HeaderPreview } from "@/components/header"
import { Hero } from "@/components/hero"
import { DeviceIntro } from "@/components/device-intro"
import { SelectedProjects } from "@/components/selected-projects"
import { ServicesSection } from "@/components/services-section"
import { JourneySection } from "@/components/journey-section"
import { MethodSection } from "@/components/method-section"
import { BlogSection } from "@/components/blog-section"
import { ContactSection } from "@/components/contact-section"
import { FaqSection } from "@/components/faq-section"
import type { FAQ } from "@/lib/blog"

const questions: readonly FAQ[] = [
  {
    question: "Combien coûte un développeur web freelance à Lyon ?",
    answer:
      "Chez moi, un site vitrine sur mesure coûte entre 3 000 et 8 000 €, une boutique en ligne entre 8 000 et 25 000 € et une application web entre 10 000 et 40 000 €. Le devis est gratuit et son prix est fixe.",
  },
  {
    question: "Combien coûte une application mobile ?",
    answer:
      "De 5 000 à 12 000 € pour une application simple, de 12 000 à 30 000 € avec des comptes et des données partagées, et jusqu'à 60 000 € avec paiement et administration.",
  },
  {
    question: "Combien de temps faut-il pour créer un site internet ?",
    answer:
      "3 à 6 semaines pour un site vitrine, 4 à 8 semaines pour une boutique en ligne, 3 à 6 mois pour une application web.",
  },
  {
    question: "Freelance ou agence web à Lyon ?",
    answer:
      "Une agence convient à un gros projet qui demande plusieurs métiers en même temps. Avec un freelance, vous parlez à la personne qui code, et votre budget va dans le site.",
  },
  {
    question: "Site sur mesure ou WordPress ?",
    answer:
      "WordPress convient à beaucoup de sites et se prend en main vite. Le sur-mesure s'ouvre plus vite, demande moins de mises à jour et s'adapte à des besoins particuliers. Si WordPress est le meilleur choix pour vous, je vous le dirai.",
  },
  {
    question: "Comment trouver un bon développeur web à Lyon ?",
    answer:
      "Regardez des sites qu'il a mis en ligne, ouvrez-les sur votre téléphone et demandez ce qu'il a fait lui-même. Vérifiez que le devis dit à qui appartient le code et ce qui se passe après la livraison.",
  },
  {
    question: "Que se passe-t-il après la mise en ligne ?",
    answer:
      "Une heure de formation et 30 jours de garantie corrective sont compris. Ensuite, un forfait de maintenance mensuel existe, il est facultatif.",
  },
]

export default function Home() {
  return (
    <>
      <DeviceIntro>
        <HeaderPreview />
        <Hero />
      </DeviceIntro>
      <SelectedProjects />
      <ServicesSection />
      <JourneySection />
      <MethodSection />
      <BlogSection />
      <FaqSection items={questions} className="mx-auto max-w-7xl px-6 py-24 sm:py-32" />
      <ContactSection />
    </>
  )
}
