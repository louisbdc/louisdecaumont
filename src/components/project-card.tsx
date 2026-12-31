import Image from "next/image"
import Link from "next/link"
import type { Locale } from "@/i18n/config"
import { fill, getUi } from "@/i18n/ui"
import type { Project } from "@/lib/projects"

export function ProjectCard({
  project,
  large = false,
  locale = "fr",
}: {
  readonly project: Project
  readonly large?: boolean
  readonly locale?: Locale
}) {
  return (
    <Link href={project.path} className="group block">
      <div className="overflow-hidden rounded-xl bg-muted">
        <Image
          src={project.image}
          alt={fill(getUi(locale).project.alt, { name: project.title })}
          width={1280}
          height={800}
          sizes={large ? "(max-width: 1280px) 100vw, 960px" : "(max-width: 640px) 100vw, 480px"}
          className="aspect-[16/10] w-full object-cover object-top transition-[scale,opacity] duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
        />
      </div>
      <h3 className={`mt-5 font-semibold tracking-tight text-foreground underline-offset-4 group-hover:underline ${large ? "text-3xl sm:text-4xl" : "text-2xl"}`}>
        {project.title}
      </h3>
      <p className={`mt-2 max-w-xl leading-relaxed text-foreground/80 ${large ? "text-xl" : "text-lg"}`}>{project.reason}</p>
      <p className="mt-2 text-muted-foreground">{project.kind}</p>
    </Link>
  )
}
