import Link from "next/link"
import { ArrowLeft, Calendar, Clock } from "lucide-react"
import type { Locale } from "@/i18n/config"
import { requirePath } from "@/i18n/paths"
import { getUi } from "@/i18n/ui"
import type { BlogPostMeta } from "@/lib/blog"

function formatDate(dateString: string, locale: Locale): string {
  return new Date(dateString).toLocaleDateString(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

export function BlogArticleHeader({
  post,
  locale,
}: Readonly<{ post: BlogPostMeta; locale: Locale }>) {
  const { post: text } = getUi(locale)
  return (
    <>
      <div
      >
        <Link
          href={requirePath(locale, "blog")}
          className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors duration-200 hover:text-foreground"
        >
          <ArrowLeft size={14} />
          {text.back}
        </Link>
      </div>

      <header
        className="mb-12"
      >
        <div className="mb-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <address className="not-italic">
            {text.by}{" "}
            <a rel="author" href={requirePath(locale, "a-propos")} className="font-medium text-foreground hover:underline">
              Louis de Caumont
            </a>
          </address>
          <span className="text-muted-foreground/30">|</span>
          <time dateTime={post.date} className="flex items-center gap-1.5">
            <Calendar size={14} />
            {formatDate(post.date, locale)}
          </time>
          <span className="flex items-center gap-1.5">
            <Clock size={14} />
            {post.readingTime}
          </span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          {post.title}
        </h1>

        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          {post.description}
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {post.keywords.map((keyword) => (
            <span
              key={keyword}
              className="rounded-lg bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground"
            >
              {keyword}
            </span>
          ))}
        </div>
      </header>
    </>
  )
}
