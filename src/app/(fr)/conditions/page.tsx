import type { Metadata } from "next"
import { alternatesFor } from "@/i18n/paths"
import { TextPage } from "@/components/text-page"

export const metadata: Metadata = {
  title: "Conditions : prix, paiement et garantie | Louis de Caumont",
  description: "Devis gratuit à prix fixe, paiement en trois fois, 30 jours de garantie, code qui vous appartient : les règles d'un projet avec Louis de Caumont.",
  alternates: alternatesFor("fr", "conditions"),
}

const sections = [
  {
    title: "Le devis",
    text: "Il est gratuit et son prix est fixe. Il ne bouge que si vous demandez autre chose que ce qui est écrit, et vous validez alors le nouveau montant avant que je commence.",
  },
  {
    title: "Le paiement",
    text: "30 % à la signature du devis, 30 % à la validation du design et 40 % à la mise en ligne. Pour une application web, le paiement suit des étapes de deux semaines.",
  },
  {
    title: "Les délais",
    text: "Le devis fixe une date. Si le retard vient de moi, le travail supplémentaire est offert. S'il vient d'un changement de demande ou d'une validation tardive, on fixe ensemble une nouvelle date.",
  },
  {
    title: "Ce qui est compris",
    text: "Le design, le développement, l'affichage sur téléphone, le SEO technique, la mise en ligne et une heure de formation en visio.",
  },
  {
    title: "La garantie",
    text: "Pendant 30 jours après la mise en ligne, je corrige gratuitement ce qui ne fonctionne pas comme prévu.",
  },
  {
    title: "La propriété du code",
    text: "Le code vous appartient. Vous pouvez le confier à quelqu'un d'autre quand vous voulez.",
  },
  {
    title: "La maintenance",
    text: "Un forfait mensuel existe. Il est facultatif.",
  },
] as const

export default function Conditions() {
  return (
    <TextPage
      updated="31 décembre 2026"
      title="Conditions"
      intro="Les règles sont les mêmes pour tous les projets. Le devis signé précise celles de votre projet et fait foi."
      sections={sections}
    />
  )
}
