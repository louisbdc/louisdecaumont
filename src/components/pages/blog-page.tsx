import { PageHero } from "@/components/page-hero"
import { PostRow } from "@/components/post-row"
import type { Locale } from "@/i18n/config"
import { getUi } from "@/i18n/ui"
import { getAllPosts } from "@/lib/blog"

export function BlogPage({ locale }: { readonly locale: Locale }) {
  const { blogPage: text, nav } = getUi(locale)
  const posts = getAllPosts(locale)

  return (
    <>
      <PageHero compact image="blog" title={text.title} breadcrumb={[{ label: nav.blog }]} locale={locale}>
        <p>
          {text.text}
        </p>
      </PageHero>

      <section className="mx-auto max-w-7xl px-6 py-20 sm:py-28">
        <ul className="space-y-16">
          {posts.map((post) => (
            <li key={post.slug}>
              <PostRow post={post} locale={locale} />
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
