import Link from "next/link"
import { FaqSection } from "@/components/faq-section"
import type { FAQ } from "@/lib/blog"
import { buttonClass } from "@/components/page-hero"
import { ImageCompare } from "@/components/image-compare"
import { Portrait } from "@/components/portrait"
import { Breadcrumb } from "@/components/breadcrumb"
import { IDENTITY } from "@/lib/identity"
import { getAllProjects } from "@/lib/projects"

const timeline = [
  {
    period: "Depuis 2025",
    title: "Le Carnet en Ligne",
    description:
      "Reconstruction de la plateforme, site et serveur, en Next.js et Node.js. Puis ses applications natives pour iPhone et Android.",
  },
  {
    period: "Depuis 2024",
    title: "Développeur freelance",
    description: "Des sites, des boutiques en ligne et des applications mobiles, du premier échange à la mise en ligne.",
  },
  {
    period: "2023 à 2024",
    title: "Développeur mobile Flutter",
    description: "Deux applications construites depuis zéro et mises en production.",
  },
  {
    period: "2022",
    title: "Stage chez Visiativ",
    description: "Ma première expérience en entreprise, sur la gestion du cycle de vie des produits.",
  },
  {
    period: "2020 à 2025",
    title: "Epitech Lyon, bac +5",
    description: "Expert en ingénierie logicielle (RNCP niveau 7). Projets en C, C++ et Python, puis web, mobile et IA.",
  },
] as const

const tools = [
  { label: "Sites et boutiques", value: "Next.js, Astro, React, Tailwind CSS, Shopify" },
  { label: "Applications", value: "Swift, Kotlin, Flutter" },
  { label: "Serveur et données", value: "Node.js, Go, PostgreSQL, MySQL, Redis" },
  { label: "Mise en ligne", value: "Vercel, Cloudflare, Docker" },
] as const

const proofs = [
  { label: "Mes applications", links: [
    { href: "https://apps.apple.com/fr/app/le-carnet-en-ligne-famille/id6479218747", text: "Le Carnet en Ligne" },
    { href: "https://apps.apple.com/fr/app/caveos-gestion-de-cave/id6783906869", text: "Caveos" },
    { href: "https://apps.apple.com/fr/app/recettes-de-maman/id6794125446", text: "Recettes de Maman" },
  ] },
  { label: "Mon code et mon parcours", links: [
    { href: "https://github.com/louisbdc", text: "GitHub" },
    { href: "https://linkedin.com/in/louis-de-caumont", text: "LinkedIn" },
  ] },
  { label: "Mes règles", links: [
    { href: "/conditions", text: "Prix, paiement et garantie" },
    { href: "/mentions-legales", text: "SIRET et mentions légales" },
  ] },
] as const

const linkClass =
  "font-medium text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"

const questions: readonly FAQ[] = [
  {
    question: "Travaillez-vous seulement avec des clients de Lyon ?",
    answer:
      "Non. Je travaille à distance partout en France, avec un point chaque semaine en visio. J'ai aussi travaillé pour des clients à Paris, en Belgique et en Suisse. Dans la région lyonnaise, on peut se rencontrer.",
  },
  {
    question: "Travaillez-vous au tarif journalier ou au forfait ?",
    answer:
      "Au forfait. Vous connaissez le prix avant de commencer, et il ne change pas si je mets plus de temps que prévu. Les fourchettes de prix sont sur la page création de site internet à Lyon.",
  },
  {
    question: "Que se passe-t-il si vous n'êtes plus disponible ?",
    answer:
      "Le code vous appartient et ne dépend d'aucun outil à moi. J'utilise des technologies répandues : un autre développeur peut reprendre le projet.",
  },
  {
    question: "Comment vérifier vos compétences ?",
    answer:
      "Ouvrez les sites que j'ai mis en ligne : chaque page de projet dit pourquoi il existe et ce que j'ai fait. Mon code public est sur GitHub.",
  },
  {
    question: "Comment se passe un projet avec vous ?",
    answer:
      "On commence par un échange sur votre activité, puis un devis gratuit à prix fixe. Vous validez le design avant le développement, avec un point chaque semaine jusqu'à la mise en ligne.",
  },
]

export function AboutPage() {
  const projects = getAllProjects()
  return (
    <>
      <div className="clair bg-background">
      <header className="mx-auto grid max-w-7xl items-end gap-10 px-6 pt-32 md:grid-cols-[1fr_minmax(0,340px)] md:gap-16">
        <div className="pb-4 md:pb-20">
          <Breadcrumb items={[{ label: "À propos" }]} />
          <h1 className="titre-page">
            Je m&apos;appelle Louis, développeur à Lyon
          </h1>
          <div className="mt-6 max-w-2xl space-y-4 text-lg leading-relaxed text-foreground/80">
            <p>
              J&apos;ai étudié à Epitech, et j&apos;ai commencé à travailler sur de vraies applications avant
              d&apos;avoir fini. Depuis 2024, j&apos;ai mené {projects.length} projets, pour des clients et pour moi.
            </p>
            <p>
              Un site doit charger vite, se trouver sur Google et dire clairement ce que vous faites. Avant de
              proposer quoi que ce soit, je prends le temps de comprendre votre métier. Je fais aussi de la{" "}
              <Link href="/modelisation-3d" className={linkClass}>
                modélisation 3D pour le web
              </Link>
              .
            </p>
            <p>
              Le plus simple pour vous faire une idée est de lire{" "}
              <Link href="/projets" className={linkClass}>
                ce que j&apos;ai fait, année par année
              </Link>

              , ou{" "}
              <Link href="/methode" className={linkClass}>
                comment je travaille
              </Link>
              .
            </p>
          </div>
        </div>
        <Portrait className="mb-10 w-56 md:mb-14 md:w-full" />
      </header>
      </div>
      <div className="mx-auto max-w-7xl px-6 pb-28">

      <section className="mt-28">
        <h2 className="titre-section">Parcours</h2>
        <ol className="mt-12 space-y-12">
          {timeline.map((item) => (
            <li key={item.title} className="grid gap-1 text-lg md:grid-cols-[5fr_7fr] md:gap-12">
              <p className="text-muted-foreground">{item.period}</p>
              <div>
                <h3 className="text-2xl font-semibold tracking-tight text-foreground">{item.title}</h3>
                <p className="mt-1 max-w-2xl leading-relaxed text-foreground/80">{item.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-28">
        <h2 className="titre-section">Ce que j&apos;utilise</h2>
        <dl className="mt-8 space-y-4">
          {tools.map((tool) => (
            <div key={tool.label} className="grid gap-1 text-lg md:grid-cols-[5fr_7fr] md:gap-12">
              <dt className="text-muted-foreground">{tool.label}</dt>
              <dd className="text-foreground">{tool.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-28">
        <h2 className="titre-section">Un site avant et après sa refonte</h2>
        <p className="mt-6 mb-10 max-w-2xl text-lg leading-relaxed text-foreground/80">
          Delphine de Lapeyrière est biographe familiale. La première version avait trop de couleurs et trop
          d&apos;effets pour un métier fondé sur l&apos;écoute.{" "}
          <Link href="/projets/delphine-de-lapeyriere" className={linkClass}>
            Lire l&apos;histoire du projet
          </Link>
        </p>
        <ImageCompare
          label="Comparer le site de Delphine de Lapeyrière avant et après la refonte"
          before={{
            src: "/screenshots/biographe-delphine.webp",
            alt: "Première version du site de Delphine de Lapeyrière, biographe",
            label: "Avant",
          }}
          after={{
            src: "/screenshots/delphine-2026.webp",
            alt: "Site de Delphine de Lapeyrière après la refonte de décembre 2026",
            label: "Après",
          }}
        />
      </section>

      <section className="mt-28">
        <h2 className="titre-section">Vérifiez par vous-même</h2>
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-foreground/80">{IDENTITY}</p>
        <dl className="mt-8 space-y-4">
          {proofs.map(({ label, links }) => (
            <div key={label} className="grid gap-1 text-lg md:grid-cols-[5fr_7fr] md:gap-12">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="flex flex-wrap gap-x-6 gap-y-2">
                {links.map(({ href, text }) => (
                  <a key={href} href={href} className={linkClass}>
                    {text}
                  </a>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <FaqSection items={questions} className="mt-28" />

      <section className="mt-28">
        <h2 className="titre-section">Travailler ensemble</h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-foreground/80">
          Vous parlez directement à la personne qui code. Quand un projet demande un autre métier, comme
          l&apos;identité visuelle, je m&apos;appuie sur des partenaires et je reste votre interlocuteur.
        </p>
        <Link
          href="/contact"
          className={`mt-8 ${buttonClass}`}
        >
          Me décrire votre projet
        </Link>
      </section>
      </div>
    </>
  )
}
