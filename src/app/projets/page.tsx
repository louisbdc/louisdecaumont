import type { Metadata } from "next"
import { PageHero } from "@/components/page-hero"
import { ProjectCard } from "@/components/project-card"
import { getProjectYears } from "@/lib/projects"

const DESCRIPTION =
  "Tous mes projets depuis 2024, année par année : pourquoi chacun existe, ce que j'y ai fait et ce qui a été difficile."

export const metadata: Metadata = {
  title: "Projets et parcours | Louis de Caumont",
  description: DESCRIPTION,
  alternates: { canonical: "/projets" },
  openGraph: {
    title: "Projets et parcours | Louis de Caumont",
    description: DESCRIPTION,
    type: "website",
    locale: "fr_FR",
    images: ["/og-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Projets et parcours | Louis de Caumont",
    description: DESCRIPTION,
    images: ["/og-image.png"],
  },
}

export default function ProjectsPage() {
  const years = getProjectYears()

  return (
    <>
      <PageHero compact image="projets" title="Mes projets, année par année" breadcrumb={[{ label: "Projets" }]}>
        <p>
          Des sites pour des clients, des boutiques, des applications et des outils que j&apos;ai faits pour
          moi. Chaque page raconte pourquoi le projet existe et ce que j&apos;y ai fait.
        </p>
        <nav aria-label="Aller à une année" className="mt-8 flex gap-3">
          {years.map(({ year }) => (
            <a
              key={year}
              href={`#annee-${year}`}
              className="inline-flex min-h-12 items-center rounded-lg bg-secondary px-6 font-medium text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              {year}
            </a>
          ))}
        </nav>
      </PageHero>

      {years.map(({ year, summary, projects }) => (
        <section
          key={year}
          id={`annee-${year}`}
          aria-labelledby={`titre-${year}`}
          className="mx-auto max-w-7xl scroll-mt-12 px-6 py-20 sm:py-28"
        >
          <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[5fr_7fr] lg:items-end">
            <h2 id={`titre-${year}`} className="annee">
              {year}
            </h2>
            <p className="max-w-2xl text-xl leading-relaxed text-foreground/85">{summary}</p>
          </div>
          <ul className="mt-14 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, index) => (
              <li key={project.slug} className={index === 0 ? "sm:col-span-2" : undefined}>
                <ProjectCard project={project} large={index === 0} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
