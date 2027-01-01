import Image from "next/image"
import Link from "next/link"
import { ImageCompare } from "@/components/image-compare"
import {
  linkClass,
  Prose,
  serviceMetadata,
  ServicePage,
  ServiceSection,
  type PriceRange,
  type ServiceInfo,
} from "@/components/service-page"

const info: ServiceInfo = {
  path: "/site-internet-architecte",
  title: "Site internet pour architecte : portfolio et maquettes 3D",
  heading: "Site internet pour architecte",
  description:
    "Création de site internet pour architectes et architectes d'intérieur : projets en grand format, maquettes 3D interactives, référencement local. Dès 3 000 €.",
  image: "architecte",
}

export const metadata = serviceMetadata(info)

const prices: readonly PriceRange[] = [
  { name: "Site vitrine d'architecte", description: "De 5 à 15 pages, sur mesure.", minPrice: 3000, maxPrice: 8000 },
  {
    name: "Refonte d'un site d'architecte",
    description: "Reconstruction d'un site existant, avec redirections.",
    minPrice: 4000,
    maxPrice: 12000,
  },
]

const pages = [
  {
    title: "Une page par projet",
    text: "Le lieu, le programme, la surface, les photos en grand et ce qui a été difficile. C'est elle que l'on partage, et c'est elle que Google classe.",
  },
  {
    title: "Une page par type de mission",
    text: "Extension, rénovation, maison neuve, intérieur : les clients cherchent leur besoin, rarement le mot « architecte » seul.",
  },
  {
    title: "Votre façon de travailler",
    text: "Les étapes, les honoraires, ce qui est compris. Les particuliers n'ont souvent jamais fait appel à un architecte et n'osent pas demander.",
  },
  {
    title: "Une prise de contact courte",
    text: "La commune, le type de projet, l'échéance. De quoi rappeler en sachant de quoi l'on parle.",
  },
]

const faq = [
  {
    question: "Combien coûte un site internet d'architecte ?",
    answer:
      "Entre 3 000 et 8 000 € pour un site vitrine sur mesure de 5 à 15 pages, et entre 4 000 et 12 000 € pour la refonte d'un site existant. Une maquette 3D interactive est chiffrée à part. Le devis est gratuit et son prix est fixe.",
  },
  {
    question: "Pourrai-je ajouter mes projets moi-même ?",
    answer:
      "Oui. On choisit ensemble la façon de gérer vos contenus, et une heure de formation en visio est comprise dans le prix.",
  },
  {
    question: "Comment apparaître sur Google quand on est architecte ?",
    answer:
      "Trois choses comptent surtout : une fiche Google Business à jour, une page par type de mission et par projet, et des textes qui nomment les communes où vous avez vraiment construit. Un portfolio fait seulement d'images, sans texte, est presque invisible pour Google.",
  },
  {
    question: "Peut-on intégrer une maquette 3D dans le site ?",
    answer:
      "Oui, à partir de vos plans. Elle s'ouvre dans la page, sans logiciel. Si le téléphone du visiteur est trop faible, une image la remplace et le reste du site fonctionne normalement.",
  },
  {
    question: "Reprenez-vous un modèle SketchUp, Revit ou ArchiCAD ?",
    answer:
      "Un export dans un format d'échange courant peut servir de base. Il faut presque toujours l'alléger pour le web, car un modèle de chantier contient bien plus de détails qu'un navigateur ne peut en afficher vite. Envoyez-moi un fichier et je vous dirai ce qui est réutilisable.",
  },
  {
    question: "Combien de temps faut-il pour créer un site d'architecte ?",
    answer:
      "3 à 6 semaines pour un site vitrine sur mesure, du premier échange à la mise en ligne. Les photos de vos projets et les textes sont souvent ce qui prend le plus de temps : mieux vaut les réunir avant.",
  },
  {
    question: "Wix, Squarespace ou site sur mesure ?",
    answer:
      "Wix et Squarespace conviennent pour un portfolio simple, à petit budget, que vous montez vous-même. Le sur-mesure se justifie si vous voulez être trouvé sur Google par type de mission, montrer des maquettes 3D ou avoir un site qui ne ressemble pas à un modèle.",
  },
  {
    question: "Faut-il afficher ses honoraires sur son site ?",
    answer:
      "Rien ne vous y oblige pour un premier contact. Expliquer comment ils se calculent, et ce que comprend chaque mission, répond déjà à la question que se posent la plupart des visiteurs.",
  },
]

export default function SiteArchitectePage() {
  return (
    <ServicePage
      info={info}
      intro="Vos clients choisissent un architecte en regardant ce qu'il a construit. Je fais des sites où vos projets prennent toute la place, et où l'on peut entrer dans le prochain avant qu'il existe."
      secondaryLink={{ href: "/projets", label: "Voir mes réalisations" }}
      faq={faq}
      prices={prices}
      contactTitle="Parlons de vos projets"
      contactText="Envoyez-moi l'adresse de votre site actuel, ou trois projets que vous aimez montrer. Je réponds sous 48 heures."
    >
      <div className="mx-auto max-w-7xl space-y-28 px-6 py-24 sm:space-y-40 sm:py-32">
        <ServiceSection title="Un plan se lit mal quand ce n'est pas son métier">
          <ImageCompare
            label="Comparer la terrasse existante et le projet"
            before={{
              src: "/screenshots/3d-terrasse-carrelage.webp",
              alt: "Maquette 3D d'une maison, terrasse existante en carrelage",
              label: "Existant",
            }}
            after={{
              src: "/screenshots/3d-terrasse-beton.webp",
              alt: "La même maison avec une terrasse en béton coulé",
              label: "Projet",
            }}
          />
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-foreground/80">
            Faites glisser l&apos;image. À partir de vos plans, je construis une{" "}
            <Link href="/modelisation-3d-maison" className={linkClass}>
              maquette que votre client explore lui-même
            </Link>
            , sur votre site ou en rendez-vous. Vous restez l&apos;auteur du projet, je le rends visible. Je fais aussi des{" "}
            <Link href="/services/perspective-3d-architecture" className={linkClass}>
              perspectives 3D
            </Link>{" "}
            et des{" "}
            <Link href="/services/insertion-paysagere" className={linkClass}>
              insertions paysagères
            </Link>
            .
          </p>
        </ServiceSection>

        <ServiceSection title="Ce que doit contenir un site d'architecte">
          <div className="grid gap-x-14 gap-y-12 md:grid-cols-2">
            {pages.map((page) => (
              <div key={page.title}>
                <h3 className="text-2xl font-semibold tracking-tight">{page.title}</h3>
                <p className="mt-3 text-lg leading-relaxed text-foreground/80">{page.text}</p>
              </div>
            ))}
          </div>
        </ServiceSection>

        <section className="grid items-center gap-x-14 gap-y-7 lg:grid-cols-[1.7fr_1fr]">
          <Image
            src="/screenshots/arthur-de-haut-de-sigy.webp"
            alt="Page d'accueil du portfolio d'Arthur de Haut de Sigy, menuisier"
            width={1280}
            height={800}
            sizes="(max-width: 1024px) 100vw, 800px"
            className="aspect-[16/10] w-full rounded-xl object-cover object-top"
          />
          <div>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Un portfolio pour un métier du bâtiment</h2>
            <p className="mt-4 text-lg leading-relaxed text-foreground/80">
              Arthur est menuisier chez les Compagnons du Devoir. Son site range ses ouvrages par savoir-faire, avec
              plusieurs photos pour chacun, en français et en anglais. Je n&apos;ai pas encore de site d&apos;architecte à
              vous montrer : celui-ci est le plus proche.
            </p>
            <Link
              href="/projets/arthur-de-haut-de-sigy"
              className={`mt-5 inline-flex min-h-11 items-center text-lg ${linkClass}`}
            >
              Lire le projet
            </Link>
          </div>
        </section>

        <ServiceSection title="Le prix">
          <Prose>
            <p>
              Un site sur mesure coûte entre 3 000 et 8 000 €, une refonte entre 4 000 et 12 000 €. Le design, la mise en
              ligne et le SEO technique sont compris. La maquette 3D est chiffrée à part, selon le projet à montrer.
            </p>
            <p>
              Tout ce qui est inclus est détaillé sur la page{" "}
              <Link href="/creation-site-internet-lyon" className={linkClass}>
                création de site internet à Lyon
              </Link>
              .
            </p>
          </Prose>
        </ServiceSection>
      </div>
    </ServicePage>
  )
}
