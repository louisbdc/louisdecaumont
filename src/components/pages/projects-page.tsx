import { PageHero } from "@/components/page-hero"
import { ProjectCard } from "@/components/project-card"
import type { Locale } from "@/i18n/config"
import { getUi } from "@/i18n/ui"
import { getProjectYears } from "@/lib/projects"

export function ProjectsPage({ locale }: { readonly locale: Locale }) {
  const { projectsPage: text, nav } = getUi(locale)
  const years = getProjectYears(locale)

  return (
    <>
      <PageHero compact image="projets" title={text.title} breadcrumb={[{ label: nav.projects }]} locale={locale}>
        <p>
          {text.text}
        </p>
        <nav aria-label={text.jump} className="mt-8 flex gap-3">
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
                <ProjectCard project={project} large={index === 0} locale={locale} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
