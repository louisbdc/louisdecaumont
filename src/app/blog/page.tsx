import type { Metadata } from "next"
import Link from "next/link"
import { getAllPosts } from "@/lib/blog"
import { PageHero } from "@/components/page-hero"
import { PostRow } from "@/components/post-row"

export const metadata: Metadata = {
  title: "Blog : développement web, Next.js et SEO | Louis de Caumont",
  description:
    "Articles sur le développement web, Next.js, React, SEO et la création de sites performants. Guides pratiques pour entrepreneurs et décideurs.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Blog : développement web, Next.js et SEO | Louis de Caumont",
    description:
      "Articles sur le développement web, Next.js, React, SEO et la création de sites performants.",
    type: "website",
    locale: "fr_FR",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Blog Louis de Caumont" }],
  },
}

export default function BlogPage() {
  const posts = getAllPosts()

  return (
    <>
      <PageHero compact image="blog" title="Blog : développement web, Next.js et SEO" breadcrumb={[{ label: "Blog" }]}>
        <p>
          Guides pratiques sur le développement web, le SEO et la performance. Pour entrepreneurs et décideurs
          qui veulent faire les bons choix techniques.
        </p>
      </PageHero>

      <section className="mx-auto max-w-7xl px-6 py-20 sm:py-28">
        {posts.length === 0 ? (
          <p className="text-muted-foreground">Aucun article pour le moment.</p>
        ) : (
          <ul className="space-y-16">
            {posts.map((post) => (
              <li key={post.slug}>
                <PostRow post={post} />
              </li>
            ))}
          </ul>
        )}
        <div className="mt-28 max-w-3xl">
        <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
          Vous trouverez ici des articles concrets sur la création de sites web
          performants avec Next.js et React, l&apos;optimisation du
          référencement naturel (SEO), et les meilleures pratiques pour
          améliorer la vitesse de chargement et les Core Web Vitals de votre
          site. Chaque article est écrit pour être actionnable : des
          explications claires, des exemples de code et des conseils que vous
          pouvez appliquer immédiatement à votre projet.
        </p>
        <p className="mt-3 text-lg text-muted-foreground leading-relaxed">
          Que vous soyez entrepreneur cherchant à comprendre les enjeux
          techniques de votre site, décideur souhaitant évaluer les options
          technologiques pour votre entreprise, ou développeur en quête de
          retours d&apos;expérience sur des stacks modernes comme TypeScript,
          Tailwind CSS ou les architectures serverless, ce blog est fait pour
          vous. Je partage également des études de cas tirées de projets réels
          et des analyses des tendances du développement web en France.
        </p>
        <p className="mt-3 text-lg text-muted-foreground leading-relaxed">
          Tous les articles sont rédigés par Louis de Caumont, développeur
          freelance basé à Lyon, à partir de{" "}
          <Link href="/projets" className="underline underline-offset-4 hover:text-foreground">
            projets réels
          </Link>
          .
        </p>
      </div>

      </section>
    </>
  )
}
