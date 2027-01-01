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
    text: "Deux outils comptent les visites. PostHog fonctionne dès votre arrivée, avec un cookie ph_ : pages vues, clics, lenteurs et erreurs. Il ne sert qu'à améliorer ce site, ne vous suit pas sur d'autres sites et garde les données dans l'Union européenne, sans votre adresse IP. Votre visite n'est pas filmée et ce que vous écrivez dans le formulaire ne lui est pas envoyé. Pour le couper, ouvrez « Gérer les cookies » en bas de page, puis « Couper aussi PostHog ». Google Analytics 4, lui, ne dépose ses cookies _ga que si vous acceptez. Si vous refusez, Google peut recevoir un signal technique sans cookie. Aucun cookie publicitaire n'est utilisé.",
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
      updated="1er janvier 2027"
      title="Politique de confidentialité"
      intro="Je collecte le moins de données possible, et je n'en vends aucune."
      sections={sections}
    />
  )
}
