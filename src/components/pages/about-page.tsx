import Image from "next/image"
import Link from "next/link"
import { FaqSection } from "@/components/faq-section"
import type { FAQ } from "@/lib/blog"
import { buttonClass } from "@/components/page-hero"
import { Breadcrumb } from "@/components/breadcrumb"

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
  return (
    <>
      <div className="clair bg-background">
      <header className="mx-auto grid max-w-7xl items-end gap-10 px-6 pt-32 md:grid-cols-[1fr_minmax(0,400px)] md:gap-16">
        <div className="pb-4 md:pb-20">
          <Breadcrumb items={[{ label: "À propos" }]} />
          <h1 className="titre-page">
            Je suis Louis, développeur à Lyon
          </h1>
          <div className="mt-6 max-w-2xl space-y-4 text-lg leading-relaxed text-foreground/80">
            <p>
              J&apos;ai étudié à Epitech, et j&apos;ai commencé à travailler sur de vraies applications avant
              d&apos;avoir fini. Depuis, je fais des sites pour des clients et je construis mes propres projets.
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
        <Image
          src="/louis-de-caumont-2026.webp"
          alt="Louis de Caumont"
          width={800}
          height={934}
          preload
          sizes="(max-width: 768px) 60vw, 400px"
          className="w-60 md:w-full"
        />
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
