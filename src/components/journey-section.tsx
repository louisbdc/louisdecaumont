import Image from "next/image"
import Link from "next/link"
import type { Locale } from "@/i18n/config"
import { requirePath } from "@/i18n/paths"
import { fill, getUi } from "@/i18n/ui"
import { getProjectYears } from "@/lib/projects"

const COVERS_PER_YEAR = 4

export function JourneySection({ locale }: { readonly locale: Locale }) {
  const { home: text, project: projectText } = getUi(locale)
  const years = [...getProjectYears(locale)].reverse()

  return (
    <section className="mx-auto max-w-7xl px-6 py-28 sm:py-40">
      <h2 className="titre-section max-w-3xl">{text.journeyTitle}</h2>
      <ol className="mt-16 space-y-24 sm:mt-24 sm:space-y-32">
        {years.map(({ year, summary, projects }) => (
          <li key={year} className="grid gap-x-12 gap-y-6 lg:grid-cols-[5fr_7fr]">
            <p className="annee">{year}</p>
            <div className="lg:pt-4">
              <p className="max-w-2xl text-xl leading-relaxed text-foreground/85">{summary}</p>
              <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {projects.slice(0, COVERS_PER_YEAR).map((project) => (
                  <li key={project.slug}>
                    <Link href={project.path} className="group block text-muted-foreground hover:text-foreground">
                      <Image
                        src={project.image}
                        alt={fill(projectText.alt, { name: project.title })}
                        width={1280}
                        height={800}
                        sizes="(max-width: 640px) 50vw, 200px"
                        className="aspect-[16/10] w-full rounded-md object-cover object-top opacity-75 transition-opacity group-hover:opacity-100"
                      />
                      <span className="mt-2 block text-sm">{project.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href={`${requirePath(locale, "projets")}#annee-${year}`}
                className="mt-4 inline-flex min-h-11 items-center font-medium text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
              >
                {fill(text.projectsOf, { year })}
              </Link>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
