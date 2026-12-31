import type { Metadata } from "next"
import { alternatesFor } from "@/i18n/paths"
import { metaTitle } from "@/lib/meta-title"
import { notFound } from "next/navigation"
import { ProjectArticle } from "@/components/project-article"
import { getAllProjects, getArticleProjects } from "@/lib/projects"

interface PageProps {
  params: Promise<{ slug: string }>
}

export const dynamicParams = false

export function generateStaticParams() {
  return getArticleProjects().map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const project = getArticleProjects().find((item) => item.slug === slug)
  if (!project) return {}

  return {
    title: metaTitle(`${project.title} : ${project.kind.charAt(0).toLowerCase()}${project.kind.slice(1)}`),
    description: project.description,
    alternates: alternatesFor("fr", `projets/${slug}`),
    openGraph: {
      title: project.title,
      description: project.description,
      type: "article",
      locale: "fr_FR",
      images: [project.image ?? "/og-image.png"],
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.description,
      images: [project.image ?? "/og-image.png"],
    },
  }
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params
  const projects = getAllProjects()
  const index = projects.findIndex((item) => item.slug === slug)
  if (index === -1) notFound()

  return <ProjectArticle project={projects[index]} next={projects[index - 1]} previous={projects[index + 1]} />
}
