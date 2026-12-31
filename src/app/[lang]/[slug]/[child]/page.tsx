import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PostPage } from "@/components/pages/post-page"
import { ProjectArticle } from "@/components/project-article"
import { FOREIGN_LOCALES, isForeignLocale, type Locale } from "@/i18n/config"
import { pageMetadata } from "@/i18n/metadata"
import { getPaths } from "@/i18n/paths"
import { getPostByKey } from "@/lib/blog"
import { metaTitle } from "@/lib/meta-title"
import { getAllProjects } from "@/lib/projects"
import { keyForPath } from "@/lib/service-content"

interface PageProps {
  readonly params: Promise<{ lang: string; slug: string; child: string }>
}

export const dynamicParams = false

export function generateStaticParams() {
  return FOREIGN_LOCALES.flatMap((lang) =>
    [...getPaths(lang).values()]
      .map((pathname) => pathname.split("/").slice(2))
      .filter((parts) => parts.length === 2)
      .map(([slug, child]) => ({ lang, slug, child })),
  )
}

async function resolve({ params }: PageProps): Promise<{ locale: Locale; folder: string; name: string }> {
  const { lang, slug, child } = await params
  if (!isForeignLocale(lang)) notFound()
  const key = keyForPath(lang, `/${lang}/${slug}/${child}`)
  if (!key) notFound()
  const [folder, name] = key.split("/")
  return { locale: lang, folder, name }
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { locale, folder, name } = await resolve(props)
  const key = `${folder}/${name}`
  if (folder === "blog") {
    const post = getPostByKey(name, locale)
    if (!post) return {}
    const title = metaTitle(post.seoTitle ?? post.title)
    return pageMetadata({ locale, key, title, description: post.description, image: post.cover, type: "article" })
  }
  const project = getAllProjects(locale).find(({ slug }) => slug === name)
  if (!project) return {}
  const title = metaTitle(`${project.title}: ${project.kind}`)
  return pageMetadata({ locale, key, title, description: project.description, image: project.image, type: "article" })
}

export default async function LocalizedArticle(props: PageProps) {
  const { locale, folder, name } = await resolve(props)
  if (folder === "blog") {
    const post = getPostByKey(name, locale)
    if (!post) notFound()
    return <PostPage post={post} locale={locale} />
  }
  const projects = getAllProjects(locale)
  const index = projects.findIndex(({ slug }) => slug === name)
  if (index === -1) notFound()
  return (
    <ProjectArticle project={projects[index]} next={projects[index - 1]} previous={projects[index + 1]} locale={locale} />
  )
}
