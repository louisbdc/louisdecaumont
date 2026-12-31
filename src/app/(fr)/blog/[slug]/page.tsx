import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PostPage } from "@/components/pages/post-page"
import { pageMetadata } from "@/i18n/metadata"
import { getAllSlugs, getPostBySlug } from "@/lib/blog"
import { metaTitle } from "@/lib/meta-title"

interface PageProps {
  params: Promise<{ slug: string }>
}

export const dynamicParams = false

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const post = getPostBySlug(slug)
  if (!post) return {}
  return pageMetadata({
    locale: "fr",
    key: `blog/${post.key}`,
    title: metaTitle(post.seoTitle ?? post.title),
    description: post.description,
    image: post.cover,
    type: "article",
  })
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params
  const post = getPostBySlug(slug)
  if (!post) notFound()
  return <PostPage post={post} locale="fr" />
}
