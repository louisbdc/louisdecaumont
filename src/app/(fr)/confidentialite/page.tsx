import type { Metadata } from "next"
import { alternatesFor } from "@/i18n/paths"
import { TextPage } from "@/components/text-page"

export const metadata: Metadata = {
  title: "Politique de confidentialité | Louis de Caumont",
  description: "Quelles données louisdecaumont.fr collecte, pourquoi, qui les reçoit, et comment les consulter ou les faire supprimer.",
  alternates: alternatesFor("fr", "confidentialite"),
}

const sections = [
  {
    title: "Qui est responsable",
    text: "Louis de Caumont, développeur web freelance à Lyon, SIRET 92985203600011. Pour toute demande : l2caumont@gmail.com.",
  },
  {
    title: "Le formulaire de contact",
    text: "Il transmet votre nom, votre e-mail, le sujet et votre message. Je m'en sers uniquement pour vous répondre et préparer un devis. L'envoi passe par le service EmailJS, puis le message arrive dans ma boîte e-mail.",
  },
  {
    title: "La mesure d'audience",
    text: "Le site utilise Google Analytics 4 pour compter les visites. Les cookies _ga ne sont déposés que si vous acceptez. Si vous refusez, Google peut recevoir un signal technique sans cookie. Aucun cookie publicitaire n'est utilisé.",
  },
  {
    title: "La langue du site",
    text: "À votre arrivée, le site lit la langue de votre navigateur pour afficher la bonne version. Si vous changez de langue en bas de page, un cookie nommé « langue » retient ce choix pendant un an. Il ne sert à rien d'autre.",
  },
  {
    title: "L'hébergement",
    text: "Le site est hébergé par Vercel, aux États-Unis. Comme tout hébergeur, Vercel traite des données techniques, dont l'adresse IP, pour afficher les pages et les protéger.",
  },
  {
    title: "Combien de temps",
    text: "Je garde nos échanges le temps d'y répondre et de suivre le projet. Vous pouvez demander leur suppression à tout moment.",
  },
  {
    title: "Vos droits",
    text: "Vous pouvez consulter, corriger ou faire supprimer vos données, ou vous opposer à leur usage, par simple e-mail. Si ma réponse ne vous convient pas, vous pouvez saisir la CNIL sur cnil.fr.",
  },
  {
    title: "Changer d'avis sur les cookies",
    text: "Le lien « Gérer les cookies », en bas de chaque page, rouvre le choix.",
  },
] as const

export default function Confidentialite() {
  return (
    <TextPage
      title="Politique de confidentialité"
      intro="Je collecte le moins de données possible, et je n'en vends aucune."
      sections={sections}
    />
  )
}
