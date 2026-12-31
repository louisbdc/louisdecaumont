import Link from "next/link"
import { PostRow } from "@/components/post-row"
import type { Locale } from "@/i18n/config"
import { requirePath } from "@/i18n/paths"
import { getUi } from "@/i18n/ui"
import { getAllPosts } from "@/lib/blog"

export function BlogSection({ locale }: { readonly locale: Locale }) {
  const { home: text } = getUi(locale)
  const posts = getAllPosts(locale).slice(0, 3)
  if (posts.length === 0) return null

  return (
    <section id="blog" className="mx-auto max-w-7xl px-6 py-28 sm:py-40">
      <h2 className="titre-section">{text.blogTitle}</h2>
      <ul className="mt-14 space-y-14">
        {posts.map((post) => (
          <li key={post.slug}>
            <PostRow post={post} heading="h3" locale={locale} />
          </li>
        ))}
      </ul>
      <Link
        href={requirePath(locale, "blog")}
        className="mt-12 inline-flex min-h-12 items-center text-lg font-medium text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
      >
        {text.allPosts}
      </Link>
    </section>
  )
}
