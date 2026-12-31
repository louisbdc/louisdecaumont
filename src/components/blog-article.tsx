import Image from "next/image"
import Link from "next/link"
import { MDXRemote } from "next-mdx-remote/rsc"
import remarkGfm from "remark-gfm"
import { BlogArticleHeader } from "@/components/blog-article-header"
import { BlogArticleCTA } from "@/components/blog-article-cta"
import { BlogAuthorBio } from "@/components/blog-author-bio"
import { BlogFAQ } from "@/components/blog-faq"
import { Breadcrumb } from "@/components/breadcrumb"
import { mdxComponents } from "@/components/mdx-components"
import { getPostBySlug, type BlogPost } from "@/lib/blog"

export function BlogArticle({ post }: Readonly<{ post: BlogPost }>) {
  const related = post.related.map(getPostBySlug).filter((item) => item !== null)

  return (
    <article className="mx-auto max-w-3xl px-6 pt-32 pb-20">
      <Breadcrumb
        items={[
          { label: "Blog", href: "/blog" },
          { label: post.title },
        ]}
      />
      <BlogArticleHeader post={post} />

      {post.cover && (
        <figure className="mb-10">
          <div className="overflow-hidden rounded-xl">
            <Image
              src={post.cover}
              alt={post.coverAlt ?? post.title}
              width={1080}
              height={720}
              className="h-auto w-full object-cover"
              priority
              sizes="(max-width: 768px) 100vw, 768px"
            />
          </div>
          {post.coverCredit && (
            <figcaption className="mt-2 text-xs text-muted-foreground">
              Photo de{" "}
              <a
                href={post.coverCredit.photographerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-muted-foreground/40 underline-offset-2 hover:text-foreground"
              >
                {post.coverCredit.photographer}
              </a>{" "}
              sur{" "}
              <a
                href={post.coverCredit.photoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-muted-foreground/40 underline-offset-2 hover:text-foreground"
              >
                {post.coverCredit.source}
              </a>
            </figcaption>
          )}
        </figure>
      )}

      <div className="prose-custom">
        <MDXRemote
          source={post.content}
          components={mdxComponents}
          options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
        />
      </div>

      <BlogAuthorBio />
      <BlogFAQ faqs={post.faq} />
      {related.length > 0 && (
        <nav aria-labelledby="a-lire" className="mt-16">
          <h2 id="a-lire" className="text-2xl font-semibold tracking-tight">
            À lire ensuite
          </h2>
          <ul className="mt-4">
            {related.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/blog/${item.slug}`}
                  className="block py-3 text-lg leading-snug text-foreground/80 underline decoration-foreground/30 underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <BlogArticleCTA />
    </article>
  )
}
