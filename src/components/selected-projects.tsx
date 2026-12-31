import Image from "next/image"
import Link from "next/link"
import { ProjectShowcase } from "@/components/project-showcase"
import { getHomeProjects } from "@/lib/projects"

export function SelectedProjects() {
  const projects = getHomeProjects()
  return (
    <section id="projets" className="scroll-mt-20 overflow-x-clip py-28 sm:py-36">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="titre-section max-w-3xl">
          Quelques projets à lire en premier
        </h2>
        <ProjectShowcase images={projects.map((project) => project.image)}>
          <ul className="mt-12 grid gap-x-10 gap-y-14 md:grid-cols-2">
            {projects.map((project) => (
              <li key={project.slug}>
                <Link href={`/projets/${project.slug}`} className="group block">
                  <Image
                    src={project.image}
                    alt={`Aperçu du projet ${project.title}`}
                    width={1280}
                    height={800}
                    sizes="(max-width: 768px) 100vw, 480px"
                    className="aspect-[16/10] w-full rounded-xl object-cover object-top"
                  />
                  <h3 className="showcase-title mt-5 text-3xl font-semibold tracking-tight text-foreground underline-offset-4 group-hover:underline">
                    {project.title}
                  </h3>
                  <p className="mt-3 text-xl leading-relaxed text-foreground/80">{project.reason}</p>
                  <p className="mt-2 text-muted-foreground">
                    {project.kind}, {project.start.slice(0, 4)}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </ProjectShowcase>
        <Link
          href="/projets"
          className="mt-14 inline-flex min-h-12 items-center text-lg font-medium text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
        >
          Voir tous les projets, année par année
        </Link>
      </div>
    </section>
  )
}
