import Image from "next/image"
import Link from "next/link"
import type { Locale } from "@/i18n/config"
import type { BlogPostMeta } from "@/lib/blog"

function formatDate(date: string, locale: Locale): string {
  return new Date(date).toLocaleDateString(locale, { year: "numeric", month: "long", day: "numeric" })
}

export function PostRow({
  post,
  heading: Heading = "h2",
  locale = "fr",
}: {
  readonly post: BlogPostMeta
  readonly heading?: "h2" | "h3"
  readonly locale?: Locale
}) {
  return (
    <Link href={post.path} className="group grid items-center gap-x-12 gap-y-5 md:grid-cols-[1fr_300px]">
      <div>
        <Heading className="max-w-3xl text-2xl font-semibold leading-tight tracking-tight text-foreground underline-offset-4 group-hover:underline sm:text-3xl">
          {post.title}
        </Heading>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted-foreground">{post.description}</p>
        <p className="mt-3 text-muted-foreground">
          {formatDate(post.date, locale)}, {post.readingTime}
        </p>
      </div>
      {post.cover && (
        <Image
          src={post.cover}
          alt={post.coverAlt ?? post.title}
          width={1080}
          height={720}
          sizes="(max-width: 768px) 100vw, 300px"
          className="order-first aspect-[3/2] w-full rounded-xl object-cover grayscale transition-[filter] duration-500 group-hover:grayscale-0 md:order-none"
        />
      )}
    </Link>
  )
}
