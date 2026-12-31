import type { ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { MDXRemote } from "next-mdx-remote/rsc"
import remarkGfm from "remark-gfm"
import { Breadcrumb } from "@/components/breadcrumb"
import { mdxComponents } from "@/components/mdx-components"
import type { Project } from "@/lib/projects"

const SCREENSHOT = { width: 1280, height: 800 } as const

function Mockups({ children }: { readonly children: ReactNode }) {
  return <div className="my-6 grid gap-x-6 gap-y-10 sm:grid-cols-2">{children}</div>
}

function Mockup({
  name,
  href,
  image,
  children,
}: {
  readonly name: string
  readonly href?: string
  readonly image: string
  readonly children: ReactNode
}) {
  const content = (
    <>
      <Image
        src={image}
        alt={`Aperçu : ${name}`}
        {...SCREENSHOT}
        sizes="(max-width: 640px) 100vw, 360px"
        className="aspect-[16/10] w-full rounded-lg object-cover object-top"
      />
      <span className="mt-3 block font-semibold text-foreground underline-offset-4 group-hover:underline">
        {name}
      </span>
      <span className="mt-1 block leading-relaxed text-muted-foreground">{children}</span>
    </>
  )

  if (!href) return <div>{content}</div>

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="group block">
      {content}
    </a>
  )
}

const components = { ...mdxComponents, Mockups, Mockup }

export function ProjectArticle({
  project,
  previous,
  next,
}: {
  readonly project: Project
  readonly previous?: Project
  readonly next?: Project
}) {
  return (
    <article className="pt-32 pb-24">
      <div className="mx-auto max-w-7xl px-6">
      <Breadcrumb items={[{ label: "Projets", href: "/projets" }, { label: project.title }]} />

      <header className="mt-10 mb-14 grid gap-x-16 gap-y-8 lg:grid-cols-[7fr_5fr] lg:items-end">
        <h1 className="titre-page">
          {project.title}
        </h1>
        <div>
        <p className="text-xl leading-relaxed text-foreground/85">{project.reason}</p>
        <p className="mt-5 text-muted-foreground">
          {project.kind}, {project.period.charAt(0).toLowerCase() + project.period.slice(1)}.
          <br />
          {project.stack.join(", ")}
        </p>
        {project.url && (
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex min-h-12 items-center rounded-lg bg-primary px-6 font-medium text-primary-foreground transition-colors hover:bg-primary/85"
          >
            {project.urlLabel ?? "Voir le site"}
          </a>
        )}
        </div>
      </header>

      <figure className="mb-20">
        <Image
          src={project.image}
          alt={`Aperçu : ${project.title}`}
          {...SCREENSHOT}
          preload
          sizes="(max-width: 1280px) 100vw, 1232px"
          className="h-auto w-full rounded-xl"
        />
        {project.imageNote && (
          <figcaption className="mt-3 text-muted-foreground">{project.imageNote}</figcaption>
        )}
      </figure>
      </div>

      <div className="mx-auto max-w-3xl px-6">
      <div className="text-lg">
        <MDXRemote
          source={project.content}
          components={components}
          options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
        />
      </div>

      {project.imageBefore && (
        <figure className="mt-12">
          <Image
            src={project.imageBefore}
            alt={`Version précédente du site ${project.title}`}
            width={960}
            height={600}
            sizes="(max-width: 768px) 100vw, 768px"
            className="h-auto w-full rounded-lg"
          />
          <figcaption className="mt-3 text-muted-foreground">Le site avant la dernière refonte.</figcaption>
        </figure>
      )}

      <nav aria-label="Autres projets" className="mt-20 grid gap-4 sm:grid-cols-2">
        {next && <NeighbourLink label="Projet plus récent" project={next} />}
        {previous && <NeighbourLink label="Projet précédent" project={previous} />}
      </nav>
      </div>
    </article>
  )
}

function NeighbourLink({ label, project }: { readonly label: string; readonly project: Project }) {
  return (
    <Link href={`/projets/${project.slug}`} className="rounded-lg bg-muted p-5 transition-colors hover:bg-border">
      <span className="block text-sm text-muted-foreground">{label}</span>
      <span className="mt-1 block font-semibold text-foreground">{project.title}</span>
    </Link>
  )
}
